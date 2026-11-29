import { Box, chakra, HStack, Text, VStack } from '@chakra-ui/react';
import { ActionButton, Bubble, Chip, Eyebrow } from '@/kit';
import type { InboxItem } from '@/shared/types';
import { sessionName } from '@/domain/session/name';
import { clientLabel, tagsInOrder } from '@/domain/inbox/feed';
import { FEEDBACK_TAG_LABELS } from '@/domain/history/tags';
import { detailDate, doneLines } from '@/domain/history/journalDetail';
import { pulseHeadline, sessionPulse } from '@/domain/history/pulse';
import { EFFORT_ZONE_COLOR } from '@/domain/history/effort';
import { useClientHistory } from '@/features/coach/hooks/useClientHistory';
import { EffortDots } from '@/features/coach/components/EffortDots';
import { DoneLineList } from '../journal/DoneLineList';
import { ClientAvatar } from './InboxCard';
import { ReplyThread } from './ReplyThread';

/**
 * Une séance ouverte dans le panneau de « À lire », sur grand écran : ce
 * qui a été fait, puis la réponse, puis de quoi ajuster.
 *
 * Dans l'ordre de la maquette. Le panneau répétait la carte — son ressenti,
 * ses étiquettes, son mot —, plaçait la réponse avant ce qui avait été fait,
 * et listait l'échauffement en « rien de noté ». La carte, juste à gauche,
 * porte déjà le mot et les étiquettes : le panneau dit ce qu'elle ne dit
 * pas — où va la séance (« Devient trop dure »), et ce qui a été noté, avec
 * le prévu en face (revue de la maquette, 28 novembre).
 *
 * Sur téléphone, la même pièce s'ouvre en feuille, par-dessus la carte : le
 * mot et les étiquettes y restent (`besideCard` faux), sans quoi personne ne
 * les verrait plus.
 */
export const InboxDetail = ({
  item,
  coachId,
  onAdjust,
  besideCard,
}: {
  item: InboxItem;
  coachId: string | undefined;
  onAdjust: () => void;
  /** Grand écran : la carte est à gauche, et dit déjà le mot. */
  besideCard: boolean;
}) => {
  const { completed, client } = item;
  const history = useClientHistory(client._id).data;
  const pulse = history
    ? sessionPulse(history, completed.originalSessionId)
    : undefined;
  const headline = pulse && pulse.passages > 0 ? pulseHeadline(pulse) : null;
  // Ce qui a été noté, et le résultat d'un bloc à tours : l'échauffement
  // fait sans rien noter n'apprend rien au coach.
  const lines = doneLines(completed, item.previous).filter((l) => l.noted);
  const tags = tagsInOrder(completed.feedback?.tags);
  const said = completed.clientNotes?.trim();
  const title =
    completed.sessionName ||
    sessionName({ order: completed.sessionOrder, name: completed.sessionName });

  return (
    <VStack align="stretch" gap="16px" data-inbox-detail={completed._id}>
      <HStack gap="12px">
        <ClientAvatar client={client} />
        <Box minW={0}>
          <Text as="h2" fontWeight="800" fontSize="20px" truncate>
            {clientLabel(client)}
          </Text>
          <Text color="fg.muted" fontSize="sm">
            {title} · {detailDate(completed.completedAt).toLowerCase()}
          </Text>
        </Box>
      </HStack>

      {pulse && headline && (
        <HStack gap="10px" data-inbox-pulse>
          <EffortDots zones={pulse.zones} />
          <Text fontSize="sm">
            <chakra.b
              color={
                headline.tone ? EFFORT_ZONE_COLOR[headline.tone] : 'fg.muted'
              }
            >
              {headline.text}
            </chakra.b>
            {headline.since && (
              <chakra.span color="fg.muted"> {headline.since}</chakra.span>
            )}
          </Text>
        </HStack>
      )}

      {!besideCard && (tags.length > 0 || said) && (
        <VStack align="stretch" gap="8px" data-inbox-said>
          <Eyebrow>Son mot</Eyebrow>
          {tags.length > 0 && (
            <HStack gap="6px" wrap="wrap">
              {tags.map((tag) => (
                <Chip key={tag} tone={tag === 'pain' ? 'coral' : 'neutral'}>
                  {FEEDBACK_TAG_LABELS[tag]}
                </Chip>
              ))}
            </HStack>
          )}
          {said && <Bubble>{said}</Bubble>}
        </VStack>
      )}

      <VStack align="stretch" gap="8px">
        <Eyebrow>Ce qui a été fait</Eyebrow>
        {lines.length > 0 ? (
          <DoneLineList lines={lines} />
        ) : (
          <Text color="fg.muted" fontSize="sm">
            Rien de noté : la séance est faite, sans charge ni résultat.
          </Text>
        )}
      </VStack>

      <ReplyThread item={item} coachId={coachId} />

      <ActionButton tone="ghost" size="md" w="full" onClick={onAdjust}>
        Ajuster la séance
      </ActionButton>
    </VStack>
  );
};
