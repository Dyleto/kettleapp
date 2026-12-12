/**
 * Le cachet du paquet, posé par `define` dans `vite.config.ts`.
 *
 * Un module d'une seule ligne, à dessein : le banc le remplace par une valeur
 * connue (`stubBuild`), plutôt que de lancer un second front. Il n'est importé
 * que par `VersionNote` — ni par `domain/` ni par un test, car Vitest n'a pas
 * de `define` et la constante y serait une `ReferenceError`.
 */
export const BUILD_STAMP = __KETTLE_BUILD__;
