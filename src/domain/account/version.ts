import type { BuildStamp } from '@/domain/build/stamp';

const MOMENT_FORMAT = new Intl.DateTimeFormat('fr-FR', {
  // L'heure de Paris pour tout le monde : le client et le responsable lisent
  // la même chaîne, quel que soit le fuseau de l'appareil.
  timeZone: 'Europe/Paris',
  day: 'numeric',
  month: 'long',
  hour: 'numeric',
  minute: '2-digit',
  hourCycle: 'h23',
});

/**
 * Dit l'instant du build en mots : « 12 décembre à 14 h 32 ».
 *
 * Assemblée à la main depuis `formatToParts` : `fr-FR` rend « 0:30 » et non
 * « 0 h 30 », et la date se dicte au téléphone. L'heure passe par `Number()`
 * parce que Chrome peut rendre « 00 » ; le 1er du mois se dit « 1er ». Les
 * espaces sont ordinaires, comme dans `feed.ts`. Ne pas réutiliser `fullDay`
 * ni `MONTH` de `summary.ts` : ils sont à l'heure de l'appareil.
 */
export const buildMoment = (iso: string): string => {
  const parts = MOMENT_FORMAT.formatToParts(new Date(iso));
  const part = (type: string) =>
    parts.find((p) => p.type === type)?.value ?? '';
  const day = Number(part('day'));
  const hour = Number(part('hour'));
  return `${day === 1 ? '1er' : day} ${part('month')} à ${hour} h ${part('minute')}`;
};

/**
 * La ligne de « Mon compte » : la date d'abord, parce que c'est elle qui se
 * dicte, puis l'identifiant court, qui se retrouve tel quel dans Vercel.
 * Sans cachet, c'est un build local : ni date ni identifiant à inventer.
 */
export const versionLine = (stamp: BuildStamp | null): string => {
  if (!stamp) return 'Version locale';
  return `Version · ${buildMoment(stamp.builtAt)} · ${stamp.sha.slice(0, 7)}`;
};
