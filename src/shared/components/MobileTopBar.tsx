import { Box, HStack, Text } from '@chakra-ui/react';
import { Mascot } from '@/kit';
import { Header } from './Header';
import type { Space } from '@/shared/config/routes';

/**
 * La barre du haut, en dessous de 768 px.
 *
 * Elle ne portait qu'un avatar, seul et collé à un bord : soixante-dix pixels
 * de hauteur pour une pastille accrochée à rien. La barre reprend maintenant
 * la structure du rail de bureau — le nom à gauche, le compte à droite — et
 * l'avatar cesse de flotter.
 */
export const MobileTopBar = ({
  waiting,
}: {
  /** Ce qui attend dans un autre espace, transmis au menu du compte. */
  waiting?: Partial<Record<Space, string>>;
}) => (
  <Box
    as="header"
    display={{ base: 'block', md: 'none' }}
    borderBottomWidth="1px"
    borderColor="whiteAlpha.100"
  >
    <HStack justify="space-between" align="center" px={4} py={2}>
      {/* Le personnage à côté du nom, comme au haut du rail de bureau :
          seul, « KETTLE » se lisait comme un titre de page, pas comme une
          marque. */}
      <HStack gap="8px" data-brand>
        <Mascot mood="hello" size={22} />
        <Text fontSize="sm" fontWeight="900" letterSpacing="wider">
          KETTLE
        </Text>
      </HStack>
      <Header waiting={waiting} />
    </HStack>
  </Box>
);
