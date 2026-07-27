/**
 * data/seedData.ts — Default exercises, target reps, and schedule for first launch
 */
import { Exercise, MuscleGroup } from '../types/exercise';
import { generateUUID } from '../utils/helpers';

export interface SeedExercise {
  name: string;
  muscleGroup: MuscleGroup;
  targetMinReps?: number;
  targetMaxReps?: number;
  defaultSets: number;
  defaultWeight: number; // kg — starting/reference weight
}

/** All default exercises with sets, reps, and weight defaults */
export const SEED_EXERCISES: SeedExercise[] = [
  // ── Shoulders ──────────────────────────────────────────────
  { name: 'Cable Lateral Raises',    muscleGroup: 'Shoulders', defaultSets: 4, defaultWeight: 5,  targetMinReps: 12, targetMaxReps: 15 },
  { name: 'Dumbbell Lateral Raises', muscleGroup: 'Shoulders', defaultSets: 4, defaultWeight: 7,  targetMinReps: 12, targetMaxReps: 15 },
  { name: 'Dumbbell Shoulder Press', muscleGroup: 'Shoulders', defaultSets: 4, defaultWeight: 16, targetMinReps: 8,  targetMaxReps: 12 },
  { name: 'Rear Delt Fly',           muscleGroup: 'Shoulders', defaultSets: 3, defaultWeight: 8,  targetMinReps: 12, targetMaxReps: 15 },
  { name: 'Face Pull',               muscleGroup: 'Shoulders', defaultSets: 3, defaultWeight: 15, targetMinReps: 12, targetMaxReps: 15 },

  // ── Chest ──────────────────────────────────────────────────
  { name: 'Incline Dumbbell Press',  muscleGroup: 'Chest', defaultSets: 4, defaultWeight: 20, targetMinReps: 8,  targetMaxReps: 12 },
  { name: 'Incline Smith Press',     muscleGroup: 'Chest', defaultSets: 4, defaultWeight: 40, targetMinReps: 8,  targetMaxReps: 12 },
  { name: 'Cable Fly Low to High',   muscleGroup: 'Chest', defaultSets: 3, defaultWeight: 10, targetMinReps: 12, targetMaxReps: 15 },

  // ── Arms ───────────────────────────────────────────────────
  { name: 'Behind the Back Wrist Curl', muscleGroup: 'Arms', defaultSets: 3, defaultWeight: 10, targetMinReps: 15, targetMaxReps: 20 },
  { name: 'Hammer Curl',               muscleGroup: 'Arms', defaultSets: 3, defaultWeight: 12, targetMinReps: 10, targetMaxReps: 12 },
  { name: 'Incline Dumbbell Curl',     muscleGroup: 'Arms', defaultSets: 3, defaultWeight: 10, targetMinReps: 10, targetMaxReps: 12 },
  { name: 'Overhead Cable Extension',  muscleGroup: 'Arms', defaultSets: 3, defaultWeight: 20, targetMinReps: 10, targetMaxReps: 12 },
  { name: 'Rope Pushdown',             muscleGroup: 'Arms', defaultSets: 3, defaultWeight: 20, targetMinReps: 12, targetMaxReps: 15 },
  { name: 'Reverse Wrist Curl',        muscleGroup: 'Arms', defaultSets: 3, defaultWeight: 8,  targetMinReps: 15, targetMaxReps: 20 },
  { name: 'EZ Bar Curl',               muscleGroup: 'Arms', defaultSets: 4, defaultWeight: 25, targetMinReps: 8,  targetMaxReps: 12 },
  { name: 'Preacher Curl',             muscleGroup: 'Arms', defaultSets: 3, defaultWeight: 15, targetMinReps: 10, targetMaxReps: 12 },
  { name: 'Skull Crusher',             muscleGroup: 'Arms', defaultSets: 3, defaultWeight: 20, targetMinReps: 10, targetMaxReps: 12 },

  // ── Back ───────────────────────────────────────────────────
  { name: 'Dumbbell Row',        muscleGroup: 'Back', defaultSets: 4, defaultWeight: 24, targetMinReps: 8,  targetMaxReps: 12 },
  { name: 'Lat Pulldown',        muscleGroup: 'Back', defaultSets: 4, defaultWeight: 45, targetMinReps: 8,  targetMaxReps: 12 },
  { name: 'Single Arm Pulldown', muscleGroup: 'Back', defaultSets: 3, defaultWeight: 25, targetMinReps: 10, targetMaxReps: 12 },

  // ── Core ───────────────────────────────────────────────────
  { name: 'Cable Crunch',       muscleGroup: 'Core', defaultSets: 3, defaultWeight: 20, targetMinReps: 15, targetMaxReps: 20 },
  { name: 'Hanging Leg Raises', muscleGroup: 'Core', defaultSets: 3, defaultWeight: 0,  targetMinReps: 10, targetMaxReps: 15 },
  { name: 'Neck Curl',          muscleGroup: 'Core', defaultSets: 3, defaultWeight: 5,  targetMinReps: 15, targetMaxReps: 20 },
  { name: 'Neck Extension',     muscleGroup: 'Core', defaultSets: 3, defaultWeight: 5,  targetMinReps: 15, targetMaxReps: 20 },
  { name: 'Plank',              muscleGroup: 'Core', defaultSets: 3, defaultWeight: 0,  targetMinReps: 30, targetMaxReps: 60 },

  // ── Legs ───────────────────────────────────────────────────
  { name: 'Calf Raises',   muscleGroup: 'Legs', defaultSets: 4, defaultWeight: 40, targetMinReps: 15, targetMaxReps: 20 },
  { name: 'Leg Extension', muscleGroup: 'Legs', defaultSets: 4, defaultWeight: 40, targetMinReps: 12, targetMaxReps: 15 },
  { name: 'RDL',           muscleGroup: 'Legs', defaultSets: 4, defaultWeight: 60, targetMinReps: 8,  targetMaxReps: 12 },
  { name: 'Squats',        muscleGroup: 'Legs', defaultSets: 4, defaultWeight: 60, targetMinReps: 8,  targetMaxReps: 12 },
];

/** Build Exercise objects with UUIDs from seed list */
export const buildSeedExercises = (): Exercise[] => {
  const now = new Date().toISOString();
  return SEED_EXERCISES.map((e) => ({
    id: generateUUID(),
    name: e.name,
    muscleGroup: e.muscleGroup,
    isCustom: false,
    createdAt: now,
    targetMinReps: e.targetMinReps,
    targetMaxReps: e.targetMaxReps,
  }));
};

/**
 * Map of dayIndex → exercise names to assign.
 * dayIndex: 0=Sunday, 1=Monday, 2=Tuesday, 3=Wednesday,
 *           4=Thursday, 5=Friday(Rest), 6=Saturday
 */
export const SEED_SCHEDULE: Record<number, string[]> = {
  1: [ // Monday — Shoulders + Chest
    'Cable Lateral Raises',
    'Dumbbell Lateral Raises',
    'Incline Dumbbell Press',
    'Incline Smith Press',
  ],
  2: [ // Tuesday — Arms + Back
    'Behind the Back Wrist Curl',
    'Hammer Curl',
    'Incline Dumbbell Curl',
    'Dumbbell Row',
    'Lat Pulldown',
    'Single Arm Pulldown',
  ],
  3: [ // Wednesday — Core + Legs
    'Cable Crunch',
    'Hanging Leg Raises',
    'Neck Curl',
    'Calf Raises',
    'Leg Extension',
    'RDL',
    'Squats',
  ],
  4: [ // Thursday — Shoulders + Arms
    'Dumbbell Lateral Raises',
    'Dumbbell Shoulder Press',
    'Rear Delt Fly',
    'Overhead Cable Extension',
    'Rope Pushdown',
  ],
  5: [], // Friday — Rest day
  6: [ // Saturday — Chest + Back + Shoulders + Arms
    'Cable Fly Low to High',
    'Incline Dumbbell Press',
    'Dumbbell Row',
    'Lat Pulldown',
    'Face Pull',
    'Reverse Wrist Curl',
  ],
  0: [ // Sunday — Core + Arms
    'Cable Crunch',
    'Neck Extension',
    'Plank',
    'EZ Bar Curl',
    'Preacher Curl',
    'Rope Pushdown',
    'Skull Crusher',
  ],
};
