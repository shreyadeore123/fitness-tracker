import React, { useEffect, useState } from 'react';
import type { ActivitySummary, WorkoutSummary } from '../api/stats';
import { fetchActivityProgress, fetchWorkoutProgress } from '../api/stats';

const ProgressPage: React.FC = () => {
  const [workouts, setWorkouts] = useState<WorkoutSummary | null>(null);
  const [activity, setActivity] = useState<ActivitySummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setError(null);
      setLoading(true);
      try {
        const [w, a] = await Promise.all([fetchWorkoutProgress(), fetchActivityProgress()]);
        if (w.error || a.error) {
          setError(w.error?.message ?? a.error?.message ?? 'Unable to load progress.');
        } else {
          setWorkouts(w.data);
          setActivity(a.data);
        }
      } finally {
        setLoading(false);
      }
    };
    void load();
  }, []);

  return (
    <section className="page">
      <header className="page-header">
        <h1 className="page-title">Progress</h1>
        <p className="page-subtitle">
          See how your total workouts, duration, and steps are trending over time.
        </p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">
          <p className="muted">Loading progress…</p>
        </div>
      ) : (
        <div className="card-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Workout progress</h2>
            </div>
            {workouts ? (
              <div className="stack-sm">
                <div className="card-kpi">{workouts.total_workouts}</div>
                <p className="muted">
                  Total workouts logged. Duration {workouts.total_duration} min, calories{' '}
                  {workouts.total_calories}.
                </p>
              </div>
            ) : (
              <p className="muted">Log a few workouts to see this chart come alive.</p>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Activity progress</h2>
            </div>
            {activity ? (
              <div className="stack-sm">
                <div className="card-kpi">{activity.total_steps.toLocaleString()}</div>
                <p className="muted">
                  Total steps recorded. Calories burned: {activity.total_calories}.
                </p>
              </div>
            ) : (
              <p className="muted">Add daily activity entries to see progress here.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default ProgressPage;

