import { useCallback, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { CompletedSession, Session } from '@/shared/types';
import {
  clientService,
  type CompleteSessionPayload,
} from '@/features/client/common/client.service';
import type { CoachVoice } from '@/features/client/common/coach';
import {
  forgetProgress,
  pendingSessionIds,
  readProgress,
  writeProgress,
  type PendingFeeling,
} from '@/features/client/guided/sessionProgress';
import { sessionName } from '@/domain/session/name';
import { queryKeys } from '@/shared/config/queryKeys';
import { toaster } from '@/shared/components/ui/toasterInstance';
import { isFinalRefusal, isNetworkCut } from '@/shared/utils/queryState';
import { completionPayload } from './sending';

/**
 * Un bilan qui n'a pas pu partir, et qui part quand le réseau revient.
 *
 * Sans réseau, l'envoi du ressenti attendait en mémoire : React Query met
 * une requête en pause hors connexion. Le bouton tournait sans rien dire,
 * et quitter l'écran la perdait — ou pire, elle repartait plus tard sans
 * que personne n'efface l'enregistrement, qui aurait été renvoyé.
 *
 * Le ressenti est maintenant gardé sur l'appareil, dans l'enregistrement de
 * la séance, et il part seul : au retour du réseau, ou à la prochaine
 * ouverture de l'application.
 *
 * Deux gardes contre le doublon, qui ne se remplacent pas. Ici, deux envois
 * qui se croisent partagent la même requête. Mais une réponse perdue en
 * route — le serveur a enregistré, l'appareil ne l'a pas su — ne se voit
 * que du serveur : chaque essai porte la même clé d'envoi (`sendKeyFor`), et
 * il reconnaît ce qu'il a déjà.
 */

/**
 * Les envois en cours, par séance, avec ce qu'ils portent.
 *
 * Deux chemins envoient le même bilan : l'écran du ressenti, et le retour du
 * réseau. S'ils se croisent — on touche « Envoyer maintenant » à l'instant
 * où le réseau revient — ils partagent la même requête. Une séance comptée
 * deux fois fausserait la semaine.
 */
const inFlight = new Map<
  string,
  { body: string; request: Promise<CompletedSession> }
>();

/**
 * Envoie le bilan d'une séance, une seule fois à la fois.
 *
 * Le partage ne vaut que pour le même bilan. Il se faisait sur la seule
 * séance : redire « Trop dure » pendant que partait le « Juste » gardé
 * hors connexion rendait la requête du « Juste », et la réponse la plus
 * récente se perdait sans un mot (revue de develop). Une autre réponse
 * attend la première : arrivée, celle-ci est un bilan, et la seconde en
 * devient la correction — renvoyée comme bilan, sous la même clé d'envoi,
 * le serveur rendrait le premier ; refusée ou coupée, la seconde part comme
 * bilan.
 */
export const sendCompletion = (
  sessionId: string,
  payload: CompleteSessionPayload
): Promise<CompletedSession> => {
  const body = JSON.stringify(payload);
  const running = inFlight.get(sessionId);
  if (running?.body === body) return running.request;
  const send = () => clientService.completeSession(sessionId, payload);
  const request = (
    running
      ? running.request.then(
          (first) =>
            clientService.updateCompletedSession(first._id, {
              feedback: payload.feedback,
              clientNotes: payload.clientNotes,
              completedAt: payload.completedAt,
              performed: payload.performed,
              roundsDone: payload.roundsDone,
            }),
          send
        )
      : send()
  ).finally(() => {
    if (inFlight.get(sessionId)?.request === request)
      inFlight.delete(sessionId);
  });
  inFlight.set(sessionId, { body, request });
  return request;
};

/**
 * Garde le ressenti pour le retour du réseau.
 *
 * La date est figée maintenant : partie le lendemain, la séance ne doit pas
 * changer de jour. Une date déjà choisie — « Ce n'était pas aujourd'hui » —
 * reste la sienne.
 */
export const queueFeeling = (
  sessionId: string,
  feeling: Omit<PendingFeeling, 'completedAt'> & { completedAt?: string },
  now: Date = new Date()
) =>
  writeProgress(sessionId, {
    pending: {
      ...feeling,
      completedAt: feeling.completedAt ?? now.toISOString(),
    },
  });

/** Ce qu'un envoi en attente a donné. */
export interface FlushOutcome {
  sessionId: string;
  /** Absente quand la séance n'est plus au programme. */
  session?: Session;
  /** Parti ; sinon, refusé par le serveur. */
  sent: boolean;
}

/**
 * Une tournée d'envois : ce qui est parti ou a été refusé, et ce qui l'a
 * arrêtée. « Toujours pas de réseau » se disait aussi quand le serveur
 * répondait 500 : le réseau était là, et c'est lui qu'on accusait.
 */
export interface FlushResult {
  outcomes: FlushOutcome[];
  stopped?: 'network' | 'server';
}

/**
 * Envoie les ressentis en attente, une séance après l'autre.
 *
 * Parti, l'enregistrement s'efface : c'est le seul moment où il le fait.
 * Refusé — la séance n'existe plus, une valeur hors bornes —, réessayer ne
 * changera rien : le ressenti en attente est retiré, la séance redevient
 * « à valider », et on peut le redire. Une coupure, ou un serveur en panne,
 * laisse tout en place et arrête la tournée : les suivantes n'auraient pas
 * plus de chance.
 *
 * Après le programme, ce qui n'y est plus : une séance retirée par le coach
 * pendant que son bilan attendait. Le serveur la refuse, et rien ne la
 * rendra « à valider » de nouveau : son enregistrement s'efface, et le
 * client le lit, plutôt que de le garder pour rien sur son téléphone.
 */
export const flushPending = async (
  sessions: readonly Session[]
): Promise<FlushResult> => {
  const known = new Map(sessions.map((s) => [s._id, s]));
  const ids = [
    ...sessions.map((s) => s._id),
    ...pendingSessionIds().filter((id) => !known.has(id)),
  ];
  const outcomes: FlushOutcome[] = [];
  for (const sessionId of ids) {
    const saved = readProgress(sessionId);
    if (!saved?.pending) continue;
    const session = known.get(sessionId);
    try {
      await sendCompletion(
        sessionId,
        completionPayload(saved, saved.pending, saved.performed)
      );
      forgetProgress(sessionId);
      outcomes.push({ sessionId, session, sent: true });
    } catch (error) {
      // Un refus du moment — 401, 408, 429 — garde tout, comme une coupure :
      // voir `isFinalRefusal`.
      if (!isFinalRefusal(error))
        return {
          outcomes,
          stopped: isNetworkCut(error) ? 'network' : 'server',
        };
      if (session) writeProgress(sessionId, { pending: undefined });
      else forgetProgress(sessionId);
      outcomes.push({ sessionId, session, sent: false });
    }
  }
  return { outcomes };
};

/**
 * Les ressentis en attente partent seuls : à l'ouverture, et à chaque
 * retour du réseau. Rend de quoi les envoyer tout de suite — « Envoyer
 * maintenant » sur l'accueil et sur la fiche.
 *
 * Monté une fois, dans `useClientSessions`, que seule la frontière de
 * l'espace client appelle : deux écouteurs du retour du réseau enverraient
 * deux fois, n'était le partage des requêtes en cours.
 */
export const usePendingSends = (
  sessions: readonly Session[],
  coach: CoachVoice
) => {
  const queryClient = useQueryClient();

  const flush = useCallback(async () => {
    // Le navigateur se sait hors connexion : une requête n'apprendrait
    // rien de plus, et chaque tentative coûte une coupure de plus à lire.
    if (!navigator.onLine)
      return { outcomes: [], stopped: 'network' } as FlushResult;
    const result = await flushPending(sessions);
    if (result.outcomes.length === 0) return result;
    void queryClient.invalidateQueries({
      queryKey: queryKeys.client.history.all(),
    });
    result.outcomes.forEach(({ session, sent }) =>
      toaster.create(
        sent
          ? {
              title: 'Séance envoyée',
              description: session
                ? `${coach.opening} a reçu ton bilan de « ${sessionName(session)} ».`
                : `${coach.opening} a reçu ton bilan.`,
              type: 'success',
            }
          : {
              title: 'Ton bilan n’est pas parti',
              description: session
                ? `« ${sessionName(session)} » reste sur ce téléphone : redis comment c’était depuis l’accueil.`
                : 'Sa séance a été retirée de ton programme entre-temps : il n’a plus où aller.',
              type: 'error',
            }
      )
    );
    return result;
  }, [sessions, coach, queryClient]);

  useEffect(() => {
    if (sessions.length === 0) return;
    if (navigator.onLine) void flush();
    const onOnline = () => void flush();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [flush, sessions.length]);

  // Un geste demande une réponse : toucher « Envoyer maintenant » toujours
  // sans réseau ne laissait rien paraître, et l'on retouchait.
  // Le serveur qui répond mal n'est pas le réseau : le dire « absent »
  // faisait chercher le Wi-Fi à qui l'avait.
  return useCallback(async () => {
    const { outcomes, stopped } = await flush();
    if (outcomes.length > 0 || !stopped) return;
    toaster.create(
      stopped === 'network'
        ? {
            title: 'Toujours pas de réseau',
            description:
              'Ton ressenti est gardé : il partira seul dès qu’il revient.',
            type: 'info',
          }
        : {
            title: 'Le serveur ne répond pas',
            description:
              'Ton ressenti est gardé sur ce téléphone : réessaie dans un moment.',
            type: 'error',
          }
    );
  }, [flush]);
};
