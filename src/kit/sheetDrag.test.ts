import { describe, expect, it } from 'vitest';
import {
  DISMISS_DISTANCE,
  dragOffset,
  FLICK_MIN,
  releaseDismisses,
} from './sheetDrag';

const tall = { height: 700, dismissible: true };

describe('relâcher une feuille tirée par sa barre', () => {
  it('assez loin, elle part, même lentement', () => {
    expect(
      releaseDismisses({ ...tall, distance: DISMISS_DISTANCE, elapsed: 2000 })
    ).toBe(true);
  });

  it('pas assez loin et lentement, elle revient', () => {
    expect(releaseDismisses({ ...tall, distance: 60, elapsed: 1000 })).toBe(
      false
    );
  });

  // Une feuille basse : cent vingt pixels seraient presque toute sa hauteur.
  it('une feuille basse part au tiers de sa hauteur', () => {
    expect(
      releaseDismisses({
        distance: 70,
        elapsed: 1000,
        height: 200,
        dismissible: true,
      })
    ).toBe(true);
  });

  it('un coup sec part plus tôt', () => {
    expect(releaseDismisses({ ...tall, distance: 50, elapsed: 50 })).toBe(true);
  });

  // Un doigt qui tremble en touchant la barre n'est pas un geste.
  it('un coup sec trop court ne compte pas', () => {
    expect(
      releaseDismisses({ ...tall, distance: FLICK_MIN - 4, elapsed: 5 })
    ).toBe(false);
  });

  it('vers le haut, rien ne part', () => {
    expect(releaseDismisses({ ...tall, distance: -300, elapsed: 50 })).toBe(
      false
    );
  });

  // Une feuille qui pose une question ne se ferme ni par le fond, ni ainsi.
  it('sans `onDismiss`, jamais', () => {
    expect(
      releaseDismisses({
        distance: 600,
        elapsed: 50,
        height: 700,
        dismissible: false,
      })
    ).toBe(false);
  });
});

describe('ce que la feuille suit pendant le geste', () => {
  it('le doigt, vers le bas', () => {
    expect(dragOffset(150, true)).toBe(150);
  });

  it('rien, vers le haut', () => {
    expect(dragOffset(-80, true)).toBe(0);
  });

  it('sans `onDismiss`, un peu, puis plus', () => {
    expect(dragOffset(25, false)).toBe(15);
    expect(dragOffset(900, false)).toBe(48);
  });
});
