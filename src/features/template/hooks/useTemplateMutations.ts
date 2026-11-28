import { useMutation, useQueryClient } from '@tanstack/react-query';
import { templateService } from '@/features/template/template.service';
import { toaster } from '@/shared/components/ui/toasterInstance';
import { queryKeys } from '@/shared/config/queryKeys';
import type { Session, Template } from '@/shared/types';
import { toSessionInputs } from '@/domain/session/input';

/** Créer un modèle : un nom, et rien d'autre. Les séances viennent après. */
export const useCreateTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => templateService.create(name),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.templates.all(),
      });
    },
    onError: () => {
      toaster.create({
        title: 'Erreur',
        description: 'Impossible de créer le modèle',
        type: 'error',
      });
    },
  });
};

/**
 * Renommer un modèle.
 *
 * Toute la branche est invalidée et pas seulement la liste : la fiche ouverte
 * porte le même nom en titre, et ne rafraîchir que la liste la laissait
 * afficher l'ancien.
 */
export const useRenameTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) =>
      templateService.rename(id, name),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.templates.all(),
      });
    },
    onError: () => {
      toaster.create({
        title: 'Erreur',
        description: 'Impossible de renommer le modèle',
        type: 'error',
      });
    },
  });
};

/**
 * Dupliquer un modèle, depuis le menu de sa carte.
 *
 * La liste se recharge : la copie y entre en tête, la plus récemment
 * modifiée, et c'est l'API qui a choisi son nom (« … (copie) », raccourci
 * s'il le faut pour tenir).
 */
export const useDuplicateTemplate = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (templateId: string) => templateService.duplicate(templateId),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.templates.all(),
      }),
  });
};

/**
 * Supprimer un modèle.
 *
 * Sans filet d'annulation, et c'est le seul endroit de l'atelier où je n'en
 * pose pas : le filet remet un état local que l'enregistrement automatique
 * renvoie ensuite, or un modèle supprimé n'existe plus côté serveur et le
 * remettre demanderait de le recréer avec un autre identifiant — ce ne serait
 * plus « annuler », ce serait « refaire ». La confirmation est donc demandée
 * avant, par l'écran.
 */
export const useDeleteTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (templateId: string) => templateService.remove(templateId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.templates.all(),
      });
      toaster.create({ title: 'Modèle supprimé', type: 'success' });
    },
    onError: () => {
      toaster.create({
        title: 'Erreur',
        description: 'Impossible de supprimer le modèle',
        type: 'error',
      });
    },
  });
};

/**
 * Enregistrer les séances d'un modèle.
 *
 * Silencieux comme son équivalent côté client : l'atelier s'enregistre
 * lui-même à chaque frappe et n'a que faire d'un message de confirmation.
 *
 * `setQueryData` et non `invalidateQueries`, pour la même raison qui avait
 * coûté une perte de travail côté client : invalider déclencherait une
 * relecture qui réécrirait l'atelier par-dessus la frappe en cours, et ne
 * rien faire laisserait le cache en retard — au retour sur la page, l'éditeur
 * repartirait de la version d'avant.
 */
export const useUpdateTemplateSessions = (templateId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    // La forme de l'API, comme le programme d'un client : voir
    // `toSessionInputs`.
    mutationFn: (sessions: Session[]) =>
      templateService.saveSessions(templateId, toSessionInputs(sessions)),
    onSuccess: (saved: Template) => {
      queryClient.setQueryData(
        queryKeys.coach.templates.detail(templateId),
        saved
      );
      // La liste porte le nombre de séances : il vient de changer.
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.templates.lists(),
      });
    },
  });
};

/**
 * Écrire un modèle dans le programme d'un client.
 *
 * Le client se nomme à l'appel, et non à la création du hook : l'atelier
 * importe chez celui qu'il montre, l'écran des modèles chez celui qu'on
 * choisit dans sa feuille.
 *
 * Invalide la fiche du client et son programme : les deux portent les séances
 * qui viennent d'être remplacées, et le client les lit de son côté. Le
 * message est à l'écran qui importe : lui seul connaît le prénom du client
 * et le nom du modèle — « Erreur · Impossible d'importer le modèle » ne
 * disait ni lequel, ni ce qui restait.
 */
export const useImportTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      clientId,
      templateId,
    }: {
      clientId: string;
      templateId: string;
    }) => templateService.importInto(clientId, templateId),
    onSuccess: (_sessions, { clientId }) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.clients.detail(clientId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.client.program.get(),
      });
      // La liste des clients dit combien de séances porte chaque programme,
      // et celle des modèles leur usage : les deux viennent de changer.
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.clients.lists(),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.templates.lists(),
      });
    },
  });
};

/**
 * Enregistrer des séances d'un client comme modèle.
 *
 * Le toast dit le nom du modèle créé et mène à lui : enregistrer depuis le
 * programme d'un client, c'est souvent pour aller le retoucher aussitôt
 * avant de le donner à un autre.
 */
/**
 * « Copier vers un modèle » : une séance d'un client, à la fin d'un modèle
 * qui existe.
 *
 * Le modèle revient entier : son détail est remplacé par la réponse, pour
 * qu'« Voir le modèle » l'ouvre avec la séance copiée, sans relecture. La
 * liste est relue : son nombre de séances vient de changer.
 */
export const useCopyToTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      templateId,
      clientId,
      sessionIds,
    }: {
      templateId: string;
      clientId: string;
      sessionIds: string[];
    }) => templateService.appendFromProgram(templateId, clientId, sessionIds),
    onSuccess: (template: Template) => {
      queryClient.setQueryData(
        queryKeys.coach.templates.detail(template._id),
        template
      );
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.templates.lists(),
      });
    },
    onError: () => {
      toaster.create({
        title: 'La séance n’a pas été copiée',
        description:
          'Le modèle et le programme du client n’ont pas bougé. Réessaie.',
        type: 'error',
      });
    },
  });
};

export const useSaveAsTemplate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      clientId,
      name,
      sessionIds,
    }: {
      clientId: string;
      name: string;
      sessionIds?: string[];
    }) => templateService.fromProgram(clientId, name, sessionIds),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.coach.templates.all(),
      });
    },
    onError: () => {
      toaster.create({
        title: 'Le modèle n’a pas été enregistré',
        description: 'Le programme du client n’a pas bougé. Réessaie.',
        type: 'error',
      });
    },
  });
};
