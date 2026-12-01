import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { Session } from '@/shared/types';
import { COACH_ROUTES } from '@/shared/config/routes';
import { toaster } from '@/shared/components/ui/toasterInstance';
import { sessionName } from '@/domain/session/name';
import { useSaveAsTemplate } from '@/features/template';
import { CopySessionToClient } from '@/features/coach/components/CopySessionToClient';
import { CopySessionToTemplate } from '@/features/coach/components/CopySessionToTemplate';
import { SaveAsTemplateSheet } from '@/features/coach/components/SaveAsTemplateSheet';
import { elide } from '@/domain/text/elision';

/**
 * Les feuilles que le programme d'un client ouvre : copier une séance vers
 * un autre client, copier une séance vers un modèle — un existant, ou un
 * nouveau qu'on nomme —, et enregistrer tout le programme comme modèle,
 * depuis le pied du rail.
 *
 * Tenues par la page et non par l'atelier de la séance ouverte : le clic
 * droit sur le rail vise une séance qu'on ne lit pas.
 *
 * Le modèle enregistré s'annonce par son nom, avec de quoi y aller :
 * enregistrer depuis le programme d'un client, c'est souvent pour le
 * retoucher aussitôt avant de le donner à un autre.
 */
export const useSessionSheets = ({
  sessions,
  clientId,
  clientFirstName,
}: {
  sessions: Session[];
  clientId: string;
  clientFirstName?: string;
}) => {
  const navigate = useNavigate();
  const save = useSaveAsTemplate();
  const [copyId, setCopyId] = useState<string | null>(null);
  const [toTemplateId, setToTemplateId] = useState<string | null>(null);
  const [saveId, setSaveId] = useState<string | null>(null);
  const [savingProgram, setSavingProgram] = useState(false);
  const copying = sessions.find((s) => s._id === copyId);
  const toTemplate = sessions.find((s) => s._id === toTemplateId);
  const saving = sessions.find((s) => s._id === saveId);

  /** Le modèle neuf s'annonce par son nom, avec de quoi y aller. */
  const saved = (template: { _id: string; name: string }) =>
    toaster.create({
      title: `Modèle « ${template.name} » enregistré`,
      type: 'success',
      action: {
        label: 'Voir le modèle',
        onClick: () => navigate(COACH_ROUTES.templateSession(template._id, 1)),
      },
    });

  const sheets = (
    <>
      {copying && (
        <CopySessionToClient
          sourceClientId={clientId}
          sourceSessionId={copying._id}
          sessionOrder={copying.order}
          isOpen
          onClose={() => setCopyId(null)}
        />
      )}
      {toTemplate && (
        <CopySessionToTemplate
          clientId={clientId}
          sessionId={toTemplate._id}
          sessionOrder={toTemplate.order}
          clientFirstName={clientFirstName}
          onClose={() => setToTemplateId(null)}
          // Un modèle neuf : la feuille qui demande son nom prend la place
          // de la liste.
          onNew={() => {
            setToTemplateId(null);
            setSaveId(toTemplate._id);
          }}
        />
      )}
      {saving && (
        <SaveAsTemplateSheet
          defaultName={sessionName(saving)}
          clientFirstName={clientFirstName}
          saving={save.isPending}
          onClose={() => setSaveId(null)}
          onSave={(name) =>
            save.mutate(
              { clientId, name, sessionIds: [saving._id] },
              {
                onSuccess: (template) => {
                  setSaveId(null);
                  saved(template);
                },
              }
            )
          }
        />
      )}
      {savingProgram && (
        <SaveAsTemplateSheet
          // Le nom d'un programme n'existe pas : celui du client le dit.
          defaultName={
            clientFirstName
              ? `Programme ${elide('de', clientFirstName)}`
              : 'Programme'
          }
          clientFirstName={clientFirstName}
          copied={
            sessions.length > 1
              ? `des ${sessions.length} séances du programme`
              : 'de la séance du programme'
          }
          saving={save.isPending}
          onClose={() => setSavingProgram(false)}
          // Sans liste : l'API copie tout le programme, dans son ordre.
          onSave={(name) =>
            save.mutate(
              { clientId, name },
              {
                onSuccess: (template) => {
                  setSavingProgram(false);
                  saved(template);
                },
              }
            )
          }
        />
      )}
    </>
  );

  return {
    openCopy: setCopyId,
    openCopyToTemplate: setToTemplateId,
    openSaveProgram: () => setSavingProgram(true),
    sheets,
  };
};
