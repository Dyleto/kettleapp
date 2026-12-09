import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Box } from '@chakra-ui/react';
import { dragOffset, releaseDismisses } from './sheetDrag';

interface SheetProps {
  /** Le nom de la feuille pour un lecteur d'écran : ce qu'elle demande. */
  label: string;
  children: ReactNode;
  /**
   * Toucher le fond ou tirer la barre vers le bas ferme la feuille. Absent
   * quand elle pose une question qui doit recevoir une réponse — fermer par
   * mégarde la laisserait sans.
   */
  onDismiss?: () => void;
}

/** Le temps de la sortie, et du retour en place : celui de la montée, plus
 * court, parce qu'on suit déjà le doigt. */
const SETTLE_MS = 220;

const reducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Tirer la feuille par sa barre : elle suit le doigt, et part si on l'a
 * tirée assez loin ou d'un coup sec (`releaseDismisses`).
 *
 * Par la barre seulement, et non par tout le corps de la feuille : le corps
 * défile, porte des champs, des réglages, des listes qu'on fait glisser — un
 * geste vers le bas y veut dire autre chose. La barre ne sert qu'à cela, et
 * elle reste en haut quand le contenu défile (`position: sticky`).
 *
 * Par les événements de pointeur, avec `touch-action: none` sur la barre :
 * le navigateur n'y entame ni défilement ni rebond, qui annuleraient le geste
 * au milieu. Le pointeur est capturé : un doigt qui sort de la barre en
 * descendant — il en sort tout de suite — continue de la tirer.
 */
const useSheetDrag = (onDismiss?: () => void) => {
  const panel = useRef<HTMLDivElement>(null);
  const start = useRef<{ y: number; at: number } | null>(null);
  const leaving = useRef<number | null>(null);
  const [offset, setOffset] = useState(0);
  const [height, setHeight] = useState(0);
  const [dragging, setDragging] = useState(false);

  // Démontée pendant sa sortie — fermée autrement entre-temps —, la feuille
  // n'appelle pas `onDismiss` une seconde fois.
  useEffect(
    () => () => {
      if (leaving.current !== null) window.clearTimeout(leaving.current);
    },
    []
  );

  const reset = () => {
    start.current = null;
    setDragging(false);
    setOffset(0);
  };

  const handle = {
    onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => {
      if (event.button !== 0 || leaving.current !== null) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      start.current = { y: event.clientY, at: performance.now() };
      setHeight(panel.current?.offsetHeight ?? 0);
      setDragging(true);
    },
    onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => {
      if (!start.current) return;
      setOffset(dragOffset(event.clientY - start.current.y, !!onDismiss));
    },
    onPointerUp: (event: ReactPointerEvent<HTMLDivElement>) => {
      const from = start.current;
      if (!from) return;
      const dismiss = releaseDismisses({
        distance: event.clientY - from.y,
        elapsed: performance.now() - from.at,
        height: panel.current?.offsetHeight ?? 0,
        dismissible: !!onDismiss,
      });
      if (!dismiss || !onDismiss) return reset();
      start.current = null;
      setDragging(false);
      if (reducedMotion()) return onDismiss();
      // Elle finit de descendre, puis se ferme : disparaître à mi-course
      // lâcherait le geste dans le vide.
      setOffset((panel.current?.offsetHeight ?? 0) + 40);
      leaving.current = window.setTimeout(() => {
        leaving.current = null;
        onDismiss();
      }, SETTLE_MS);
    },
    onPointerCancel: reset,
  };

  return {
    panel,
    handle,
    offset,
    dragging,
    // Le fond s'éclaircit à mesure que la feuille descend : ce qu'elle
    // recouvre revient avec elle.
    scrimOpacity: height > 0 ? Math.max(0, 1 - offset / height) : 1,
  };
};

/**
 * Une feuille basse : ce qui monte du bas de l'écran pour une question ou
 * un réglage, sans quitter l'écran d'où l'on vient.
 *
 * Elle remplace les pleins écrans de confirmation. « Quitter le mode
 * guidé ? » prenait tout l'écran et faisait disparaître la séance derrière
 * lui : on ne savait plus ce qu'on s'apprêtait à quitter. Une feuille laisse
 * voir, assombri, ce qu'elle recouvre — et sous le pouce, parce que c'est là
 * que tombe la main sur un téléphone.
 *
 * Sa barre se tire vers le bas pour la fermer, comme partout ailleurs sur un
 * téléphone (`useSheetDrag`).
 *
 * Le mouvement se coupe quand l'appareil en demande moins.
 */
export const Sheet = ({ label, children, onDismiss }: SheetProps) => {
  // Déstructurée : le résultat porte une ref, et la règle `react-hooks/refs`
  // tiendrait tout l'objet pour elle.
  const { panel, handle, offset, dragging, scrimOpacity } =
    useSheetDrag(onDismiss);
  const motion = reducedMotion()
    ? 'none'
    : `transform ${SETTLE_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${SETTLE_MS}ms ease-out`;
  return (
    <Box position="fixed" inset={0} zIndex={70}>
      <Box
        position="absolute"
        inset={0}
        bg="blackAlpha.700"
        animation="scrimFade 200ms ease-out"
        _motionReduce={{ animation: 'none' }}
        onClick={onDismiss}
        aria-hidden
        style={{
          opacity: scrimOpacity,
          transition: dragging ? 'none' : motion,
        }}
      />
      <Box
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        position="absolute"
        left={0}
        right={0}
        bottom={0}
        mx="auto"
        maxW="560px"
        maxH="88dvh"
        overflowY="auto"
        bg="bg.surface"
        borderRadius="30px 30px 0 0"
        px={5}
        pb="calc(env(safe-area-inset-bottom, 0px) + 26px)"
        display="flex"
        flexDirection="column"
        gap="14px"
        boxShadow="0 -24px 60px rgba(0, 0, 0, 0.5)"
        // Une feuille trop haute pour l'écran défile ; ses lignes ne se
        // tassent pas. Sans cela, téléphone couché, la colonne flexible
        // écrasait la dernière rangée de 32 à 20 px plutôt que de laisser
        // défiler — « Passer ce bloc » était rogné, et rien ne le disait.
        css={{ '& > *': { flexShrink: 0 } }}
        animation="sheetRise 380ms cubic-bezier(0.22, 1, 0.36, 1)"
        _motionReduce={{ animation: 'none' }}
        style={{
          transform: offset ? `translateY(${offset}px)` : undefined,
          transition: dragging ? 'none' : motion,
        }}
        data-sheet-offset={offset || undefined}
      >
        {/* La barre, et toute la largeur autour d'elle : une prise de
            31 px sur toute la feuille, et non les 44 × 5 px du trait. La
            marge négative rend l'écart que la colonne ajoute après elle,
            pour que le contenu reste où il était. */}
        <Box
          aria-hidden
          data-sheet-handle
          position="sticky"
          top={0}
          zIndex={1}
          mx={-5}
          px={5}
          pt="12px"
          pb="14px"
          mb="-14px"
          bg="bg.surface"
          display="flex"
          justifyContent="center"
          cursor={onDismiss ? 'grab' : 'default'}
          _active={onDismiss ? { cursor: 'grabbing' } : undefined}
          touchAction="none"
          {...handle}
        >
          <Box w="44px" h="5px" borderRadius="3px" bg="bg.raised" />
        </Box>
        {children}
      </Box>
    </Box>
  );
};
