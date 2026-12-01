/**
 * « de Sarah », mais « d’Inès » ; « que Julie », mais « qu’Élodie ».
 *
 * Les libellés collaient « de » devant un prénom ou un mouvement sans
 * regarder par quoi il commence : « Ouvrir la séance de Inès », « la fiche
 * de Air Squat ». Un francophone le lit comme une faute, et un lecteur
 * d’écran le prononce tel quel. Chaque libellé qui pose « de » ou « que »
 * devant un nom qu’il ne connaît pas passe par ici.
 */

/** Les voyelles, accentuées comprises : ce qui fait élider. */
const VOWEL = /^[aeiouàâäéèêëîïôöûùüœæ]/i;

/**
 * Le mot commence-t-il par un son voyelle ?
 *
 * Le « h » n’élide pas ici : devant un prénom, « de Hugo » et « d’Hugo » se
 * disent tous deux, et le premier ne se lit jamais comme une faute. Le
 * « y » élide devant une consonne — « d’Yves » — et non devant une voyelle,
 * où il en est une : « de Yann ».
 */
export const startsWithVowelSound = (word: string): boolean => {
  const text = word.trim();
  if (VOWEL.test(text)) return true;
  return /^y[^aeiouàâäéèêëîïôöûùüy\s]/i.test(text);
};

/**
 * « de » ou « que » devant un mot, élidé s’il le faut. La majuscule de la
 * particule est gardée : « De EMOM. » devient « D’EMOM. ».
 */
export const elide = (
  particle: 'de' | 'De' | 'que' | 'Que',
  word: string
): string =>
  startsWithVowelSound(word)
    ? `${particle.slice(0, -1)}’${word}`
    : `${particle} ${word}`;
