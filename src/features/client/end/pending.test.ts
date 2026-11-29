/**
 * Le ressenti qui attend le réseau, et ce que décide son envoi.
 *
 * Le banc mène la coupure de bout en bout, dans un navigateur ; ici, ce qui
 * ne se provoque pas à l'écran : un refus du serveur, une coupure au milieu
 * d'une tournée, deux envois qui se croisent.
 */
import { AxiosError } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Session } from '@/shared/types';
import { makeSession } from '@/domain/fixtures';
import {
  readProgress,
  writeProgress,
} from '@/features/client/guided/sessionProgress';

const completeSession = vi.fn();
const updateCompletedSession = vi.fn();
vi.mock('@/features/client/common/client.service', () => ({
  clientService: {
    completeSession: (...args: unknown[]) => completeSession(...args),
    updateCompletedSession: (...args: unknown[]) =>
      updateCompletedSession(...args),
  },
}));

const { flushPending, queueFeeling, sendCompletion } =
  await import('./pending');

/** Un `localStorage` en mémoire, qu'on peut parcourir comme le vrai. */
const stubStorage = () => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => void store.set(k, v),
    removeItem: (k: string) => void store.delete(k),
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  });
};

const refusal = () =>
  new AxiosError('refusé', 'ERR_BAD_REQUEST', undefined, undefined, {
    status: 404,
  } as never);
const cut = () => new AxiosError('Network Error', 'ERR_NETWORK');
const down = () =>
  new AxiosError('panne', 'ERR_BAD_RESPONSE', undefined, undefined, {
    status: 500,
  } as never);

const first = makeSession({ _id: 'sess-a' }) as Session;
const second = makeSession({ _id: 'sess-b' }) as Session;
const feeling = { feedback: { effort: 3 }, clientNotes: '' };

beforeEach(() => {
  stubStorage();
  completeSession.mockReset();
  updateCompletedSession.mockReset();
});

describe('garder le ressenti', () => {
  it('fige la date au moment de l’échec', () => {
    queueFeeling('sess-a', feeling, new Date('2026-11-17T21:30:00.000Z'));
    expect(readProgress('sess-a')?.pending?.completedAt).toBe(
      '2026-11-17T21:30:00.000Z'
    );
  });

  it('garde la date choisie, quand il y en a une', () => {
    queueFeeling('sess-a', { ...feeling, completedAt: '2026-11-15' });
    expect(readProgress('sess-a')?.pending?.completedAt).toBe('2026-11-15');
  });
});

describe('le retour du réseau', () => {
  it('parti, l’enregistrement s’efface', async () => {
    completeSession.mockResolvedValue({});
    queueFeeling('sess-a', feeling);
    const { outcomes } = await flushPending([first]);
    expect(outcomes).toEqual([
      { sessionId: 'sess-a', session: first, sent: true },
    ]);
    expect(readProgress('sess-a')).toBeNull();
  });

  it('refusé, le ressenti part de l’attente, la séance reste', async () => {
    completeSession.mockRejectedValue(refusal());
    writeProgress('sess-a', { finishedAt: 1 });
    queueFeeling('sess-a', feeling);
    const { outcomes } = await flushPending([first]);
    expect(outcomes).toEqual([
      { sessionId: 'sess-a', session: first, sent: false },
    ]);
    expect(readProgress('sess-a')).toMatchObject({ finishedAt: 1 });
    expect(readProgress('sess-a')?.pending).toBeUndefined();
  });

  // Un refus du moment n'est pas un refus : le bilan s'effaçait sur un 429.
  it('refusé pour l’instant (429, 401), tout reste', async () => {
    for (const status of [429, 401, 408]) {
      completeSession.mockRejectedValue(
        new AxiosError('plus tard', 'ERR_BAD_REQUEST', undefined, undefined, {
          status,
        } as never)
      );
      queueFeeling('sess-a', feeling);
      expect(await flushPending([first])).toEqual({
        outcomes: [],
        stopped: 'server',
      });
      expect(readProgress('sess-a')?.pending).toBeDefined();
    }
  });

  it('coupé, tout reste, et la tournée s’arrête', async () => {
    completeSession.mockRejectedValue(cut());
    queueFeeling('sess-a', feeling);
    queueFeeling('sess-b', feeling);
    expect(await flushPending([first, second])).toEqual({
      outcomes: [],
      stopped: 'network',
    });
    expect(completeSession).toHaveBeenCalledTimes(1);
    expect(readProgress('sess-a')?.pending).toBeDefined();
    expect(readProgress('sess-b')?.pending).toBeDefined();
  });

  // Le réseau était là : c'est le serveur qui n'a pas su répondre.
  it('le serveur en panne arrête la tournée, et se dit autrement', async () => {
    completeSession.mockRejectedValue(down());
    queueFeeling('sess-a', feeling);
    expect(await flushPending([first])).toEqual({
      outcomes: [],
      stopped: 'server',
    });
    expect(readProgress('sess-a')?.pending).toBeDefined();
  });

  it('rien en attente, rien ne part', async () => {
    writeProgress('sess-a', { finishedAt: 1 });
    expect(await flushPending([first])).toEqual({ outcomes: [] });
    expect(completeSession).not.toHaveBeenCalled();
  });
});

// Une séance retirée par le coach pendant que son bilan attendait : la
// tournée ne parcourait que le programme, et le bilan restait pour toujours.
describe('un bilan dont la séance n’est plus au programme', () => {
  it('part après le programme, et refusé, s’efface et se dit', async () => {
    completeSession.mockImplementation((id: string) =>
      id === 'gone' ? Promise.reject(refusal()) : Promise.resolve({})
    );
    queueFeeling('gone', feeling);
    queueFeeling('sess-a', feeling);
    const { outcomes } = await flushPending([first]);
    expect(completeSession.mock.calls.map(([id]) => id)).toEqual([
      'sess-a',
      'gone',
    ]);
    expect(outcomes[1]).toEqual({ sessionId: 'gone', sent: false });
    expect(readProgress('gone')).toBeNull();
  });

  it('accepté, il s’efface comme un autre', async () => {
    completeSession.mockResolvedValue({});
    queueFeeling('gone', feeling);
    const { outcomes } = await flushPending([first]);
    expect(outcomes).toEqual([{ sessionId: 'gone', sent: true }]);
    expect(readProgress('gone')).toBeNull();
  });

  it('une séance sans ressenti en attente n’est pas visitée', async () => {
    writeProgress('gone', { finishedAt: 1 });
    await flushPending([first]);
    expect(completeSession).not.toHaveBeenCalled();
    expect(readProgress('gone')).not.toBeNull();
  });
});

describe('deux envois qui se croisent', () => {
  it('partagent la même requête', async () => {
    let resolve: (value: unknown) => void = () => {};
    completeSession.mockReturnValue(new Promise((r) => (resolve = r)));
    const a = sendCompletion('sess-a', { feedback: { effort: 3 } });
    const b = sendCompletion('sess-a', { feedback: { effort: 3 } });
    resolve({});
    await Promise.all([a, b]);
    expect(completeSession).toHaveBeenCalledTimes(1);
  });

  // Redire autre chose pendant que part le ressenti gardé : la réponse la
  // plus récente se perdait, la requête de l'autre lui était rendue.
  it('une autre réponse attend la première, et la corrige', async () => {
    let resolve: (value: unknown) => void = () => {};
    completeSession.mockReturnValue(new Promise((r) => (resolve = r)));
    updateCompletedSession.mockResolvedValue({ _id: 'done-1' });
    const a = sendCompletion('sess-a', { feedback: { effort: 3 } });
    const b = sendCompletion('sess-a', {
      feedback: { effort: 5 },
      clientNotes: 'Dur.',
    });
    resolve({ _id: 'done-1' });
    await Promise.all([a, b]);
    expect(completeSession).toHaveBeenCalledTimes(1);
    expect(updateCompletedSession).toHaveBeenCalledWith(
      'done-1',
      expect.objectContaining({ feedback: { effort: 5 }, clientNotes: 'Dur.' })
    );
  });

  it('la première refusée, l’autre réponse part comme un bilan', async () => {
    completeSession
      .mockRejectedValueOnce(refusal())
      .mockResolvedValueOnce({ _id: 'done-2' });
    const a = sendCompletion('sess-a', { feedback: { effort: 3 } });
    const b = sendCompletion('sess-a', { feedback: { effort: 5 } });
    await expect(a).rejects.toThrow();
    await expect(b).resolves.toEqual({ _id: 'done-2' });
    expect(completeSession).toHaveBeenLastCalledWith('sess-a', {
      feedback: { effort: 5 },
    });
    expect(updateCompletedSession).not.toHaveBeenCalled();
  });

  it('une fois partie, la suivante repart', async () => {
    completeSession.mockResolvedValue({});
    await sendCompletion('sess-a', { feedback: { effort: 3 } });
    await sendCompletion('sess-a', { feedback: { effort: 3 } });
    expect(completeSession).toHaveBeenCalledTimes(2);
  });
});
