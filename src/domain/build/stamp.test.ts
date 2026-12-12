import { describe, expect, it } from 'vitest';
import { readBuildStamp } from './stamp';

const SHA = '3f9a1c2d4b6e8f0a1c3e5b7d9f2a4c6e8b0d1f3a';
const NOW = new Date('2026-11-03T08:07:00.000Z');

describe('readBuildStamp', () => {
  it('rend le commit entier et l’instant du build', () => {
    expect(readBuildStamp({ VERCEL_GIT_COMMIT_SHA: SHA }, NOW)).toEqual({
      sha: SHA,
      builtAt: '2026-11-03T08:07:00.000Z',
    });
  });

  it('rend null sans identifiant de déploiement', () => {
    expect(readBuildStamp({}, NOW)).toBeNull();
  });

  it('rend null quand la variable est vide', () => {
    expect(readBuildStamp({ VERCEL_GIT_COMMIT_SHA: '' }, NOW)).toBeNull();
  });
});
