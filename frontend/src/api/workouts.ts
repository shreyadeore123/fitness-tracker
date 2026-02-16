import { apiFetch } from './client';

export interface WorkoutInput {
  date: string;
  workout_type: string;
  duration: number;
  calories_burned: number;
  notes?: string;
}

export async function createWorkout(input: WorkoutInput) {
  return apiFetch('/workouts/', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

