import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { buildMoment, versionLine } from './version';

const SHA = '3f9a1c2d4b6e8f0a1c3e5b7d9f2a4c6e8b0d1f3a';

const CASES: [string, string][] = [
  ['2026-12-12T13:32:00Z', '12 décembre à 14 h 32'],
  ['2026-07-01T12:05:00Z', '1er juillet à 14 h 05'],
  ['2026-12-12T23:30:00Z', '13 décembre à 0 h 30'],
];

describe('buildMoment, le processus à Paris', () => {
  it.each(CASES)('%s se dit « %s »', (iso, said) => {
    expect(buildMoment(iso)).toBe(said);
  });
});

// Un appareil à New York doit lire la même chose. Le module est importé à
// neuf après le changement de fuseau : un formateur construit au chargement,
// sous Paris, garderait Paris même sans `timeZone`, et le cas resterait vert.
describe('buildMoment, le processus à New York', () => {
  let fresh: typeof import('./version');

  beforeAll(async () => {
    process.env.TZ = 'America/New_York';
    vi.resetModules();
    fresh = await import('./version');
  });

  afterAll(() => {
    process.env.TZ = 'Europe/Paris';
  });

  it('le fuseau a bien changé', () => {
    expect(new Date('2026-12-12T13:32:00Z').getHours()).toBe(8);
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(
      'America/New_York'
    );
  });

  it.each(CASES)('%s se dit « %s »', (iso, said) => {
    expect(fresh.buildMoment(iso)).toBe(said);
  });
});

describe('versionLine', () => {
  it('dit « Version locale » sans cachet', () => {
    expect(versionLine(null)).toBe('Version locale');
  });

  it('met la date avant l’identifiant court', () => {
    expect(versionLine({ sha: SHA, builtAt: '2026-12-12T13:32:00Z' })).toBe(
      'Version · 12 décembre à 14 h 32 · 3f9a1c2'
    );
  });
});
