/**
 * Ce que décide le relâchement d'une feuille tirée par sa barre : partir, ou
 * revenir en place.
 *
 * La barre en haut d'une feuille promettait un geste qu'elle ne tenait pas :
 * « on s'attend à pouvoir faire glisser vers le bas le ressenti ouvert avec
 * la barre en haut, mais on ne peut pas » (retour du terrain). Écrit à part
 * de `Sheet` pour se vérifier sans écran : les seuils se trompent sur des cas
 * que le banc ne fabrique pas — un coup sec très court, une feuille basse.
 */

/** Au-delà, la feuille part même lentement : un tiers de sa hauteur, sans
 * dépasser ceci — une feuille haute ne doit pas demander tout l'écran. */
export const DISMISS_DISTANCE = 120;

/** Un coup sec part plus tôt : en pixels par milliseconde, comme le pouce
 * qui chasse la feuille sans la suivre. */
export const FLICK_SPEED = 0.6;

/** Le plus petit coup sec qui compte : en dessous, c'est un toucher qui a
 * tremblé, pas un geste. */
export const FLICK_MIN = 24;

/**
 * `true` si la feuille doit partir. Une feuille qui pose une question —
 * sans `onDismiss` — ne part jamais : la tirer ne doit pas la laisser sans
 * réponse, pas plus que toucher le fond.
 */
export const releaseDismisses = ({
  distance,
  elapsed,
  height,
  dismissible,
}: {
  /** Vers le bas, en pixels ; négatif vers le haut. */
  distance: number;
  /** Depuis le début du geste, en millisecondes. */
  elapsed: number;
  /** La hauteur de la feuille, en pixels. */
  height: number;
  dismissible: boolean;
}): boolean => {
  if (!dismissible || distance <= 0) return false;
  const far = distance >= Math.min(DISMISS_DISTANCE, height / 3);
  const flick =
    distance >= FLICK_MIN && distance / Math.max(elapsed, 1) >= FLICK_SPEED;
  return far || flick;
};

/**
 * Où suit la feuille pendant le geste. Vers le haut, elle ne monte pas : il
 * n'y a rien au-dessus. Sans `onDismiss`, elle résiste — elle suit un peu,
 * pour dire qu'elle a senti le geste, puis revient.
 */
export const dragOffset = (distance: number, dismissible: boolean): number => {
  if (distance <= 0) return 0;
  return dismissible ? distance : Math.min(Math.sqrt(distance) * 3, 48);
};
