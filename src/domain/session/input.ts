import type { Session } from '@/shared/types';

/**
 * Le programme tel que l'API le reçoit (`sessionInputSchema`).
 *
 * L'atelier tient les séances comme l'API les rend : chaque mouvement
 * peuplé (`exercise: { … }`). L'API, elle, en attend l'identifiant
 * (`exerciseId`), et refuse le reste. Le programme d'un client faisait la
 * conversion dans son envoi ; un modèle envoyait ses séances telles
 * quelles, et l'API répondait 400 à tout modèle qui portait un exercice —
 * l'atelier restait sur « Non enregistré », et la modification se perdait
 * en quittant la page. Le serveur d'essai repeuplait le mouvement depuis
 * `exercise._id` : le banc ne pouvait pas le voir (revue de develop).
 *
 * Une seule conversion, pour les deux ateliers.
 */
export const toSessionInputs = (sessions: readonly Session[]) =>
  sessions.map((session, si) => ({
    _id: session._id,
    order: si + 1,
    name: session.name?.trim(),
    notes: session.notes?.trim(),
    suggestedDays: session.suggestedDays ?? [],
    blocks: session.blocks.map((block, bi) => ({
      // L'identifiant du bloc fait l'aller-retour : sans lui, l'API en
      // recréait un à chaque enregistrement et toute la séance se
      // reconstruisait à l'écran — insupportable quand on enregistre à
      // chaque modification.
      _id: block._id,
      // « Every » et EMOM nomment le même format depuis qu'un EMOM porte
      // son intervalle. Plutôt qu'une migration, la conversion se fait au
      // premier enregistrement : les deux ont exactement les mêmes champs
      // et le même rendu, elle passe donc inaperçue. La donnée converge
      // au rythme où le coach touche à ses séances.
      type: block.type === 'every' ? 'emom' : block.type,
      label: block.label || undefined,
      order: bi + 1,
      notes: block.notes?.trim(),
      durationMinutes: block.durationMinutes,
      intervalMinutes: block.intervalMinutes,
      rounds: block.rounds,
      restBetweenRounds: block.restBetweenRounds,
      workDuration: block.workDuration,
      restDuration: block.restDuration,
      repsScheme: block.repsScheme,
      exercises: block.exercises
        .filter((ex) => ex.exercise?._id)
        .map((ex, ei) => ({
          exerciseId: ex.exercise._id,
          order: ei + 1,
          sets: ex.sets,
          reps: ex.reps,
          duration: ex.duration,
          restBetweenSets: ex.restBetweenSets,
          customMetric: ex.customMetric,
          note: ex.note?.trim() || undefined,
        })),
    })),
  }));
