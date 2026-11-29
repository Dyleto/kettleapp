import { chakra, HStack, Text, VisuallyHidden, VStack } from '@chakra-ui/react';
import type { DoneLine } from '@/domain/history/journalDetail';

/**
 * « Ce qui a été fait », ligne à ligne : le prévu sous le nom, le fait en
 * face, et une flèche quand la charge monte.
 *
 * Une seule écriture pour les ressentis et pour « À lire », que la maquette
 * dessine pareil. « À lire » avait la sienne, sans le prévu ni la flèche, et
 * chaque mouvement de l'échauffement y disait « rien de noté » (revue de la
 * maquette, 28 novembre).
 *
 * La valeur garde sa largeur jusqu'à la moitié de la ligne : c'est le nom,
 * qui prend la place libre (`flex={1}`), qui passe à la ligne. Face à
 * « Mobilité dynamique haut du corps », « 10 kg » passait sur deux lignes
 * (retour de terrain).
 */
export const DoneLineList = ({ lines }: { lines: readonly DoneLine[] }) => (
  <VStack
    align="stretch"
    gap={0}
    bg="bg.raised"
    borderRadius="14px"
    data-done-lines
  >
    {lines.map((line) => (
      <HStack
        key={line.key}
        justify="space-between"
        align="start"
        gap="12px"
        px="16px"
        py="12px"
        borderTopWidth="1px"
        borderColor="line"
        _first={{ borderTopWidth: 0 }}
        data-done-line
      >
        <VStack align="start" gap="2px" minW={0} flex={1}>
          <Text fontWeight="700">{line.name}</Text>
          {line.planned && (
            <Text fontSize="sm" color="fg.muted">
              {line.planned}
            </Text>
          )}
        </VStack>
        <Text
          maxW="55%"
          data-done-value
          fontWeight={line.noted ? '700' : '400'}
          textAlign="right"
          fontVariantNumeric="tabular-nums"
          color={line.up ? 'session.rest' : line.noted ? 'fg' : 'fg.muted'}
          data-up={line.up || undefined}
        >
          {line.done}
          {line.up && (
            <>
              {' '}
              <chakra.span aria-hidden>↗</chakra.span>
              <VisuallyHidden>, plus lourd que la fois d’avant</VisuallyHidden>
            </>
          )}
        </Text>
      </HStack>
    ))}
  </VStack>
);
