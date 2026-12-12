/**
 * Le cachet d'un paquet : le commit déployé et l'instant de sa construction.
 *
 * Ce fichier n'importe rien en `@/` et ne porte rien d'autre : `vite.config.ts`
 * l'importe par chemin relatif, sans l'alias, et Vite redémarre son serveur
 * quand un fichier importé par sa config change. Un sabotage posé ici
 * redémarrerait le front de toutes les suites en cours.
 */
export type BuildStamp = { sha: string; builtAt: string };

/**
 * Lit le cachet dans l'environnement du build. Pure, pour se tester sans
 * Vite : l'environnement et l'instant lui sont donnés.
 *
 * Une variable absente ou vide rend `null` : en local rien ne la pose, et
 * `vercel env pull` écrit `VERCEL_GIT_COMMIT_SHA=""` dans un `.env.local`,
 * qui ne doit pas faire passer un poste de développeur pour un déploiement.
 */
export const readBuildStamp = (
  env: Record<string, string | undefined>,
  now: Date
): BuildStamp | null => {
  const sha = env.VERCEL_GIT_COMMIT_SHA;
  if (!sha) return null;
  return { sha, builtAt: now.toISOString() };
};
