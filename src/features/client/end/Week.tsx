import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Box, HStack, Text, VStack } from '@chakra-ui/react';
import { LuFlame } from 'react-icons/lu';
import { ActionButton, Bubble, Ring } from '@/kit';
import {
  formatDayLabel,
  mondayIndex,
  startOfWeek,
  WEEKDAY_LETTERS,
} from '@/domain/week/dates';
import { WeekBubbles } from '@/features/client/home/WeekBubbles';
import { rememberRing } from '@/features/client/home/ringMemory';
import { countWord } from '@/domain/week/ring';
import { useCoachVoice } from '@/features/client/common/coach';

interface WeekProps {
  /** Les séances que la semaine attend ; zéro quand rien n'est conseillé. */
  target: number;
  /** Faites cette semaine, avant celle qu'on vient d'envoyer. */
  before: number;
  /** Faites cette semaine, elle comprise. */
  after: number;
  /** Les semaines tenues à la suite, celle-ci comprise si elle l'est. */
  streak: number;
  /** Lundi = 0. */
  doneDays: Set<number>;
  plannedDays: Set<number>;
  /** Le jour que la séance vient de faire : sa coche se dessine. */
  freshDay?: number;
  /** Le jour de la séance, quand il tombe dans une autre semaine. */
  elsewhere?: string;
  onFinish: () => void;
}

const capitalized = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

/**
 * La semaine qui avance : le dernier écran de la fin de séance.
 *
 * Après l'envoi, on revenait sur l'accueil avec un toast. Ici l'anneau part
 * de sa valeur d'avant et monte — c'est la séance qu'on vient de faire qui
 * le remplit, et il faut le voir se remplir. Les mots disent ce qu'il
 * reste : « Encore une et ta semaine est pleine. » Sans jour conseillé, pas
 * d'anneau : la semaine n'a pas d'objectif, on dit seulement le compte.
 */
export const Week = ({
  target,
  before,
  after,
  streak,
  doneDays,
  plannedDays,
  freshDay,
  elsewhere,
  onFinish,
}: WeekProps) => {
  const coach = useCoachVoice();
  // L'accueil, juste derrière, ne remplira pas l'anneau une seconde fois.
  useEffect(() => {
    if (target > 0) rememberRing(Math.min(1, after / target));
  }, [after, target]);

  // La semaine qu'on affiche est celle d'aujourd'hui, même quand la séance
  // envoyée est datée d'un autre jour de la semaine.
  const now = new Date();
  const monday = startOfWeek(now);
  const todayIndex = mondayIndex(now);
  const full = target > 0 && after >= target;
  // Une séance datée d'une autre semaine ne fait pas avancer celle-ci :
  // compter cette semaine-ci annonçait « Zéro séance sur trois » à qui
  // venait d'en noter une (retour de terrain). L'écran dit où elle est
  // comptée ; l'anneau garde la semaine en cours, qu'elle ne change pas.
  const title = elsewhere
    ? `Séance notée au ${formatDayLabel(elsewhere)}`
    : target === 0 || after > target
      ? `${after} séance${after > 1 ? 's' : ''} cette semaine`
      : `${capitalized(countWord(after))} séance${after > 1 ? 's' : ''} sur ${countWord(target)}`;
  const line = elsewhere
    ? 'Elle compte dans la semaine où tu l’as faite.'
    : target === 0
      ? null
      : full
        ? 'Semaine pleine.'
        : `Encore ${countWord(target - after)} et ta semaine est pleine.`;

  return createPortal(
    <Box
      role="dialog"
      aria-modal="true"
      aria-label="Ta semaine"
      position="fixed"
      inset={0}
      zIndex={50}
      bg="bg.canvas"
      display="flex"
      flexDirection="column"
    >
      <VStack
        flex={1}
        minH={0}
        overflowY="auto"
        align="stretch"
        justify="center"
        gap={5}
        px={5}
        py={6}
      >
        <HStack gap={4}>
          {target > 0 && (
            <Box
              role="img"
              aria-label={`${after} séance${after > 1 ? 's' : ''} sur ${target}`}
              data-week-ring="end"
            >
              <Ring
                // L'anneau part de la semaine d'avant la séance, et monte.
                // Il passait par un état et une image d'attente, pour qu'une
                // transition ait de quoi partir : elle manquait parfois son
                // départ (voir `Ring`).
                part={after / target}
                from={before !== after ? before / target : undefined}
                size={112}
                stroke={13}
                color="var(--chakra-colors-session-rest)"
              >
                <Text
                  fontFamily="heading"
                  fontSize="34px"
                  fontWeight="800"
                  fontVariantNumeric="tabular-nums"
                  aria-hidden
                >
                  {after}/{target}
                </Text>
              </Ring>
            </Box>
          )}
          <VStack align="start" gap={1.5}>
            <Text as="h1" fontSize="24px" fontWeight="800" lineHeight="1.15">
              {title}
            </Text>
            {line && <Text color="fg.muted">{line}</Text>}
          </VStack>
        </HStack>

        <Box bg="bg.surface" borderRadius="20px" px={4} py="14px" aria-hidden>
          <WeekBubbles
            days={WEEKDAY_LETTERS.map((_, day) => ({
              date: new Date(
                monday.getFullYear(),
                monday.getMonth(),
                monday.getDate() + day
              ),
              state: doneDays.has(day)
                ? 'done'
                : plannedDays.has(day)
                  ? 'planned'
                  : 'free',
              today: day === todayIndex,
              fresh: day === freshDay,
            }))}
          />
        </Box>

        {streak >= 2 && (
          <HStack
            alignSelf="flex-start"
            gap={1.5}
            px={3.5}
            py={2}
            borderRadius="full"
            bg="app.primary.bg"
            color="app.primary.fg"
            fontWeight="bold"
          >
            <LuFlame size={16} />
            <Text>{streak} semaines d’affilée</Text>
          </HStack>
        )}

        <Bubble>
          {coach.opening} verra ton ressenti, et pourra te répondre d’un mot.
        </Bubble>
      </VStack>

      <Box px={4} pt={2} pb="calc(env(safe-area-inset-bottom, 0px) + 12px)">
        <ActionButton size="xl" w="full" onClick={onFinish}>
          Terminer
        </ActionButton>
      </Box>
    </Box>,
    document.body
  );
};
