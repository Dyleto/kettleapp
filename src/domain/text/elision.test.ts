import { describe, expect, it } from 'vitest';
import { elide, startsWithVowelSound } from './elision';

describe('l’élision devant un nom', () => {
  it('« de » devant une consonne, « d’ » devant une voyelle', () => {
    expect(elide('de', 'Sarah')).toBe('de Sarah');
    expect(elide('de', 'Inès')).toBe('d’Inès');
    expect(elide('de', 'Air Squat')).toBe('d’Air Squat');
  });

  it('les voyelles accentuées élident aussi', () => {
    expect(elide('de', 'Élodie')).toBe('d’Élodie');
    expect(elide('que', 'Œdipe')).toBe('qu’Œdipe');
  });

  // « que » perd son « e » comme « de » : « ce qu’Inès a aujourd’hui ».
  it('« que » s’élide de même', () => {
    expect(elide('que', 'Inès')).toBe('qu’Inès');
    expect(elide('que', 'Julie')).toBe('que Julie');
  });

  it('la majuscule de la particule reste', () => {
    expect(elide('De', 'EMOM')).toBe('D’EMOM');
    expect(elide('De', 'Tabata')).toBe('De Tabata');
  });

  // Devant un prénom, « de Hugo » se dit et ne se lit jamais comme une faute.
  it('le « h » n’élide pas', () => {
    expect(startsWithVowelSound('Hugo')).toBe(false);
  });

  it('le « y » élide devant une consonne, pas devant une voyelle', () => {
    expect(elide('de', 'Yves')).toBe('d’Yves');
    expect(elide('de', 'Yann')).toBe('de Yann');
  });

  it('un mot vide, un chiffre : rien à élider', () => {
    expect(startsWithVowelSound('')).toBe(false);
    expect(elide('de', '12 reps')).toBe('de 12 reps');
  });
});
