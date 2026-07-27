/**
 * data/seedInitializer.ts — First-launch seed logic
 *
 * Called once on app startup. Populates exercises with default sets/weights,
 * schedule, and 4 completed workouts for streak display.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDataStore } from '../store/useDataStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { buildSeedExercises, SEED_EXERCISES, SEED_SCHEDULE } from './seedData';
import { generateUUID } from '../utils/helpers';
import { Workout, WorkoutExercise, WorkoutSet } from '../types/workout';
import dayjs from 'dayjs';

// Bump version to force re-seed on new installs
const SEED_FLAG_KEY = '@gym_tracker/seeded_v2';

/**
 * Seed the store with default exercises, schedule, and mock history.
 * Only runs once per install — guarded by SEED_FLAG_KEY.
 */
export const runSeedIfNeeded = async (): Promise<void> => {
  try {
    const alreadySeeded = await AsyncStorage.getItem(SEED_FLAG_KEY);
    if (alreadySeeded) return;

    const exercises = buildSeedExercises();

    // ── 1. Store exercises ──
    const dataStore = useDataStore.getState();
    dataStore.setExercises(exercises);

    // Helper: find exercise id by name
    const findId = (name: string) =>
      exercises.find((e) => e.name === name)?.id ?? '';

    // Helper: find seed config by name
    const findSeed = (name: string) =>
      SEED_EXERCISES.find((e) => e.name === name);

    // ── 2. Update schedule with exercise IDs ──
    const settingsStore = useSettingsStore.getState();
    const newSchedule = settingsStore.settings.weekSchedule.map((day) => {
      const names = SEED_SCHEDULE[day.dayIndex] ?? [];
      const isRest = day.dayIndex === 5; // Friday
      return {
        ...day,
        isWorkoutDay: !isRest,
        exerciseIds: names.map(findId).filter(Boolean),
      };
    });
    await settingsStore.updateSettings({ weekSchedule: newSchedule });

    // ── 3. Seed 4 past completed workouts with real sets/weights ──
    //    Mon–Thu of the previous week → currentStreak=4, longestStreak=4
    const today = dayjs();
    // This week's Monday
    const thisMonday = today.subtract((today.day() + 6) % 7, 'day');
    // Last week's Monday
    const lastMonday = thisMonday.subtract(7, 'day');

    // Mon=offset 0, Tue=1, Wed=2, Thu=3
    const seedOffsets = [0, 1, 2, 3];
    const completedWorkouts: Workout[] = [];

    for (const offset of seedOffsets) {
      const workoutDay = lastMonday.add(offset, 'day');
      const date = workoutDay.format('YYYY-MM-DD');
      const dayIndex = workoutDay.day();
      const exerciseNames = SEED_SCHEDULE[dayIndex] ?? [];
      if (exerciseNames.length === 0) continue;

      const workoutId = generateUUID();
      const workoutExercises: WorkoutExercise[] = exerciseNames
        .map((name, idx) => {
          const exerciseId = findId(name);
          const exercise = exercises.find((e) => e.id === exerciseId);
          const seedCfg = findSeed(name);
          if (!exerciseId || !exercise || !seedCfg) return null;

          const weId = generateUUID();
          const numSets = seedCfg.defaultSets;
          const weight = seedCfg.defaultWeight;
          const reps = seedCfg.targetMinReps ?? 10;

          const sets: WorkoutSet[] = Array.from({ length: numSets }, (_, i) => ({
            id: generateUUID(),
            workoutExerciseId: weId,
            setNumber: i + 1,
            reps,
            weight,
            isCompleted: true,
          }));

          const we: WorkoutExercise = {
            id: weId,
            workoutId,
            exerciseId,
            exerciseName: exercise.name,
            muscleGroup: exercise.muscleGroup,
            sets,
            isCompleted: true,
            sortOrder: idx,
            targetMinReps: exercise.targetMinReps,
            targetMaxReps: exercise.targetMaxReps,
          };
          return we;
        })
        .filter((e): e is WorkoutExercise => e !== null);

      if (workoutExercises.length === 0) continue;

      const totalVolume = workoutExercises.reduce(
        (sum, ex) =>
          sum + ex.sets.reduce((s, set) => s + set.weight * set.reps, 0),
        0
      );

      const workout: Workout = {
        id: workoutId,
        date,
        dayOfWeek: dayIndex,
        exercises: workoutExercises,
        isCompleted: true,
        completedAt: `${date}T20:00:00.000Z`,
        totalVolume,
        durationMinutes: 50 + offset * 5,
      };
      completedWorkouts.push(workout);
    }

    if (completedWorkouts.length > 0) {
      dataStore.setWorkouts(completedWorkouts);
    }

    // ── 4. Mark seed as done ──
    await AsyncStorage.setItem(SEED_FLAG_KEY, 'true');
    console.log('✅ Seed v2 applied successfully');
  } catch (err) {
    console.error('❌ Seed failed:', err);
  }
};
