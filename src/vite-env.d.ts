/// <reference types="vite/client" />
// Les types du module virtuel `virtual:pwa-register/react`, d'où vient
// `useRegisterSW`.
/// <reference types="vite-plugin-pwa/react" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  // ajouter ici les autres variables d'environnement, au besoin
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}

// Le cachet du paquet, posé par `define` dans `vite.config.ts` : `null` en
// local, où aucun identifiant de déploiement n'existe.
declare const __KETTLE_BUILD__:
  import('./domain/build/stamp').BuildStamp | null;
