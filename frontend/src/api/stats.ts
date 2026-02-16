import { apiFetch } from './client';

export interface WorkoutSummary {
  total_workouts: number;
  total_duration: number;
  total_calories: number;
}

export interface ActivitySummary {
  total_steps: number;
  avg_steps: number;
  total_calories: number;
}

export interface HealthTrends {
  avg_weight: number | null;
  avg_heart_rate: number | null;
  total_records: number;
}

export interface Goal {
  id: number;
  name: string;
  goal_type: string;
  target_value: number;
  start_date: string;
  end_date: string;
  progress: number;
  status: string;
}

export async function fetchWorkoutSummary() {
  return apiFetch<WorkoutSummary>('/workouts/summary/');
}

export async function fetchWorkoutProgress() {
  return apiFetch<WorkoutSummary>('/workouts/progress/');
}

export async function fetchActivitySummary() {
  return apiFetch<ActivitySummary>('/activities/summary/');
}

export async function fetchActivityProgress() {
  return apiFetch<ActivitySummary>('/activities/progress/');
}

export async function fetchHealthTrends() {
  return apiFetch<HealthTrends>('/health/trends/');
}

export async function fetchGoals() {
  return apiFetch<Goal[]>('/goals/');
}

