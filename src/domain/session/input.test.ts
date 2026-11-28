import { describe, expect, it } from 'vitest';
import {
  makeBlock,
  makeBlockExercise,
  makeExercise,
  makeSession,
} from '@/domain/fixtures';
import { toSessionInputs } from './input';

describe('le programme tel que l’API le reçoit', () => {
  // L'API exige l'identifiant du mouvement, et refusait en 400 le modèle
  // qui envoyait le mouvement peuplé.
  it('chaque mouvement part par son identifiant, et non peuplé', () => {
    const [session] = toSessionInputs([makeSession()]);
    const [exercise] = session.blocks[0].exercises;
    expect(exercise.exerciseId).toBe('ex-goblet');
    expect(exercise).not.toHaveProperty('exercise');
  });

  it('un mouvement pas encore choisi ne part pas', () => {
    const block = makeBlock({
      exercises: [
        makeBlockExercise({
          exercise: undefined as unknown as ReturnType<typeof makeExercise>,
        }),
        makeBlockExercise({ exercise: makeExercise({ _id: 'ex-row' }) }),
      ],
    });
    const [session] = toSessionInputs([makeSession({ blocks: [block] })]);
    expect(session.blocks[0].exercises.map((e) => e.exerciseId)).toEqual([
      'ex-row',
    ]);
  });

  // Les rangs viennent de la position : ce que l'écran montre, dans cet
  // ordre, est ce qui s'enregistre.
  it('les rangs se renumérotent, séances, blocs et mouvements', () => {
    const block = makeBlock({
      order: 7,
      exercises: [
        makeBlockExercise({ order: 4 }),
        makeBlockExercise({
          order: 9,
          exercise: makeExercise({ _id: 'ex-row' }),
        }),
      ],
    });
    const inputs = toSessionInputs([
      makeSession({ _id: 'a', order: 5, blocks: [block] }),
      makeSession({ _id: 'b', order: 2 }),
    ]);
    expect(inputs.map((s) => s.order)).toEqual([1, 2]);
    expect(inputs[0].blocks[0].order).toBe(1);
    expect(inputs[0].blocks[0].exercises.map((e) => e.order)).toEqual([1, 2]);
  });

  it('« every » part en EMOM, une étiquette vide n’en est pas une', () => {
    const [session] = toSessionInputs([
      makeSession({
        blocks: [makeBlock({ type: 'every' as never, label: '' })],
      }),
    ]);
    expect(session.blocks[0].type).toBe('emom');
    expect(session.blocks[0].label).toBeUndefined();
  });

  it('les textes partent sans espaces autour, une note vide pas du tout', () => {
    const [session] = toSessionInputs([
      makeSession({
        name: '  Full body  ',
        blocks: [
          makeBlock({
            exercises: [makeBlockExercise({ note: '   ' })],
          }),
        ],
      }),
    ]);
    expect(session.name).toBe('Full body');
    expect(session.blocks[0].exercises[0].note).toBeUndefined();
  });
});
