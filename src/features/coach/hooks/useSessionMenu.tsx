import {
  LuArrowDown,
  LuArrowUp,
  LuCopy,
  LuLayoutGrid,
  LuPencil,
  LuTrash2,
  LuUsers,
} from 'react-icons/lu';
import type { Session } from '@/shared/types';
import type { SessionMenuAction } from '@/features/coach/components/SessionMenu';

interface Params {
  onRename: (sessionId: string) => void;
  onDuplicate: (sessionId: string) => void;
  onRemove: (sessionId: string) => void;
  /** Absents dans un modèle : ni copie vers un client, ni vers un autre
   * modèle. */
  onCopy?: (sessionId: string) => void;
  onCopyToTemplate?: (sessionId: string) => void;
  /** Les séances dans leur ordre, et le cran qui en déplace une : « Monter »
   * et « Descendre », absents au bout du programme. */
  sessions?: readonly Pick<Session, '_id'>[];
  onMove?: (sessionId: string, delta: -1 | 1) => void;
}

/**
 * Le menu d'une séance, construit une fois pour ses deux portes : le « ⋯ »
 * de l'en-tête, et le clic droit sur une séance du rail.
 *
 * Il ne sait rien des feuilles qu'ouvrent « Copier vers un client… » et
 * « Copier vers un modèle… » : la page du client les tient
 * (`useSessionSheets`), et celle d'un modèle n'en a pas. Les y mettre ici
 * aurait fait importer les modèles par le coach, et le coach par les
 * modèles.
 */
export const useSessionMenu = ({
  onRename,
  onDuplicate,
  onRemove,
  onCopy,
  onCopyToTemplate,
  sessions = [],
  onMove,
}: Params) => {
  const actionsFor = (
    session: Session,
    { rename = true }: { rename?: boolean } = {}
  ): SessionMenuAction[] => {
    // Les entrées absentes — renommer depuis l'en-tête qui le fait déjà,
    // copier et enregistrer dans un modèle, monter la première — valent
    // `false` et partent.
    const index = sessions.findIndex((s) => s._id === session._id);
    const all: (SessionMenuAction | false | undefined)[] = [
      rename && {
        value: 'rename',
        label: 'Renommer',
        icon: <LuPencil size={14} />,
        onSelect: () => onRename(session._id),
      },
      // Déplacer sans glisser : au clavier, c'est la seule voie, et la
      // consigne lue sur une séance du rail le dit.
      onMove &&
        index > 0 && {
          value: 'up',
          label: 'Monter',
          icon: <LuArrowUp size={14} />,
          onSelect: () => onMove(session._id, -1),
        },
      onMove &&
        index >= 0 &&
        index < sessions.length - 1 && {
          value: 'down',
          label: 'Descendre',
          icon: <LuArrowDown size={14} />,
          onSelect: () => onMove(session._id, 1),
        },
      {
        value: 'duplicate',
        label: 'Dupliquer',
        icon: <LuCopy size={14} />,
        onSelect: () => onDuplicate(session._id),
      },
      onCopy && {
        value: 'copy',
        label: 'Copier vers un client…',
        icon: <LuUsers size={14} />,
        onSelect: () => onCopy(session._id),
      },
      // « Copier » et non « Enregistrer comme modèle » : c'est une séance
      // qui part, et le programme entier s'enregistre au pied du rail. Le
      // libellé d'avant laissait croire qu'on enregistrait la séance
      // (retour de terrain).
      onCopyToTemplate && {
        value: 'template',
        label: 'Copier vers un modèle…',
        icon: <LuLayoutGrid size={14} />,
        onSelect: () => onCopyToTemplate(session._id),
      },
      {
        value: 'remove',
        label: `Supprimer la séance ${session.order}`,
        icon: <LuTrash2 size={14} />,
        danger: true,
        onSelect: () => onRemove(session._id),
      },
    ];
    return all.filter((action): action is SessionMenuAction => !!action);
  };

  return { actionsFor };
};
