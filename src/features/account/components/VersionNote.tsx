import { Text } from '@chakra-ui/react';
import { versionLine } from '@/domain/account/version';
import { BUILD_STAMP } from '@/shared/config/build';

/**
 * La version qui tourne sur l'appareil, en pied de « Mon compte ».
 *
 * Un seul nœud de texte, sans `<code>` pour l'identifiant : un lecteur
 * d'écran coupe la lecture d'un paragraphe à chaque élément en ligne, et le
 * nom accessible doit rester une seule chaîne. Hors de toute condition : la
 * ligne sert justement quand le résumé du compte ou le réseau manquent.
 */
export const VersionNote = () => (
  <Text
    data-account-version
    textAlign="center"
    fontSize="13px"
    lineHeight="1.4"
    color="fg.muted"
    px="8px"
    py="4px"
    fontVariantNumeric="tabular-nums"
  >
    {versionLine(BUILD_STAMP)}
  </Text>
);
