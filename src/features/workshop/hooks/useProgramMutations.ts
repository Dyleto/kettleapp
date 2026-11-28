import api from '@/shared/config/api';
import { queryKeys } from '@/shared/config/queryKeys';
import { Session } from '@/shared/types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toSessionInputs } from '@/domain/session/input';

/**
 * Envoie le programme entier au serveur.
 *
 * L'état complet et non une liste de modifications : ce qui n'y figure plus a
 * été supprimé. C'est ce qui rend l'envoi rejouable — deux envois identiques
 * donnent le même résultat — et c'est ce dont l'enregistrement automatique a
 * besoin, lui qui peut partir deux fois avant la première réponse.
 */
export const useUpdateProgramSessions = (clientId: string) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (sessions: Session[]) => {
      const formattedSessions = toSessionInputs(sessions);

      const { data } = await api.put<Session[]>(
        `/api/coach/clients/${clientId}/program/sessions`,
        { sessions: formattedSessions }
      );
      return data;
    },
    onSuccess: (saved) => {
      // L'atelier s'enregistre seul, à chaque modification : il adopte
      // lui-même la réponse, et aucun message ne l'annonce — c'est la règle
      // des enregistrements automatiques. Une option `silent` laissait
      // ouverte une autre branche, qui invalidait la fiche et disait
      // « Programme sauvegardé » ; aucun écran ne s'en servait plus.
      //
      // Ne pas invalider ne dispense pas de tenir le cache à jour, et
      // c'est ce qui manquait : il gardait le programme tel qu'il était au
      // chargement de la page, pendant que l'atelier et le serveur
      // avançaient sans lui.
      //
      // Retour du terrain : « quand ça me marque "enregistré", que je
      // quitte la page — par exemple pour aller dans la bibliothèque — et
      // que je reviens, tout ce que j'ai écrit dans les 5 min a disparu ».
      // Les 5 minutes sont le `staleTime` : en deçà, React Query ne relit
      // pas au montage, donc l'atelier se réinitialisait sur le cache
      // périmé. L'écran revenait en arrière, et comme l'envoi remplace le
      // programme entier, la modification suivante écrasait sur le serveur
      // ce que le coach croyait enregistré.
      //
      // `setQueryData` et non `invalidateQueries` : il met le cache au
      // niveau sans déclencher de requête, qui réécrirait l'atelier
      // par-dessus la frappe en cours. La réponse du serveur fait foi —
      // c'est elle qui porte les rangs et les identifiants définitifs.
      queryClient.setQueryData(
        queryKeys.coach.clients.detail(clientId),
        (previous: { program?: { sessions: Session[] } } | undefined) =>
          previous
            ? {
                ...previous,
                program: { ...previous.program, sessions: saved },
              }
            : previous
      );

      // Le programme tel que le client le voit, en revanche, a bien changé.
      queryClient.invalidateQueries({
        queryKey: queryKeys.client.program.get(),
      });
    },
  });
};
