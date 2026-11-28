import { useLayoutEffect, useState } from 'react';

/**
 * Le haut d'un panneau collant qui peut être plus haut que l'écran.
 *
 * Les panneaux de droite — l'aperçu d'un client, la séance ouverte dans
 * « À lire » et dans les ressentis — étaient collés en haut et plafonnés à
 * la hauteur de l'écran, avec leur propre défilement. Plus hauts que
 * l'écran, ils défilaient en plus de la page : deux barres côte à côte, et
 * le bas du panneau — les dernières séances — caché tant qu'on ne pensait
 * pas à le faire défiler lui aussi (retour de terrain).
 *
 * Ici le panneau n'a plus de défilement à lui. Tant qu'il tient dans
 * l'écran, il se colle à `gap` du haut, comme avant. Plus haut, il se colle
 * par le bas : son haut part au-dessus de l'écran de ce qui dépasse, et il
 * défile avec la page jusqu'à ce que son bas arrive à `gap` du bas de
 * l'écran. Une seule barre, et tout le panneau se lit.
 *
 * Mesuré à chaque changement de taille du panneau ou de la fenêtre : une
 * séance ouverte dans le panneau change sa hauteur sans rien changer
 * d'autre.
 */
export const useStickyTop = <E extends HTMLElement = HTMLDivElement>(
  gap: number
) => {
  // Un ref de rappel et non un objet : le panneau des ressentis n'existe
  // que sur grand écran, et monté après coup, un objet ne l'aurait jamais
  // mesuré.
  const [el, attach] = useState<E | null>(null);
  const [top, setTop] = useState(gap);

  useLayoutEffect(() => {
    if (!el) return;
    const update = () =>
      setTop(Math.min(gap, window.innerHeight - el.offsetHeight - gap));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', update);
    };
  }, [el, gap]);

  return { attach, top: `${top}px` };
};
