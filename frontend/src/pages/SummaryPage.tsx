import React, { useEffect, useState } from 'react';
import type { ActivitySummary, HealthTrends, WorkoutSummary } from '../api/stats';
import { fetchActivitySummary, fetchHealthTrends, fetchWorkoutSummary } from '../api/stats';

const SummaryPage: React.FC = () => {
  const [workouts, setWorkouts] = useState<WorkoutSummary | null>(null);
  const [activity, setActivity] = useState<ActivitySummary | null>(null);
  const [health, setHealth] = useState<HealthTrends | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setError(null);
      setLoading(true);
      try {
        const [w, a, h] = await Promise.all([
          fetchWorkoutSummary(),
          fetchActivitySummary(),
          fetchHealthTrends(),
        ]);
        if (w.error || a.error || h.error) {
          setError(
            w.error?.message || a.error?.message || h.error?.message || 'Unable to load summary.',
          );
        } else {
          setWorkouts(w.data);
          setActivity(a.data);
          setHealth(h.data);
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
        <h1 className="page-title">Summary</h1>
        <p className="page-subtitle">
          High-level metrics across workouts, activity, and health to close the loop on your
          progress.
        </p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">
          <p className="muted">Gathering your stats…</p>
        </div>
      ) : (
        <div className="card-grid">
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Workouts summary</h2>
            </div>
            {workouts ? (
              <div className="stack-sm">
                <div className="card-kpi">{workouts.total_workouts}</div>
                <p className="muted">
                  Duration {workouts.total_duration} min • Calories {workouts.total_calories}
                </p>
              </div>
            ) : (
              <p className="muted">We will summarize your workouts here.</p>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Activity summary</h2>
            </div>
            {activity ? (
              <div className="stack-sm">
                <div className="card-kpi">{activity.total_steps.toLocaleString()}</div>
                <p className="muted">
                  Avg {Math.round(activity.avg_steps)} steps/day • Calories{' '}
                  {activity.total_calories}
                </p>
              </div>
            ) : (
              <p className="muted">We will summarize your steps and calories here.</p>
            )}
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Health summary</h2>
            </div>
            {health ? (
              <div className="stack-sm">
                <div className="card-kpi">
                  {health.avg_weight ? `${health.avg_weight.toFixed(1)} kg` : '—'}
                </div>
                <p className="muted">
                  {health.avg_heart_rate
                    ? `Avg heart rate ${Math.round(health.avg_heart_rate)} bpm`
                    : 'We will summarize your key vitals here.'}
                </p>
                <p className="text-xs text-muted">
                  Based on {health.total_records} health metric records.
                </p>
              </div>
            ) : (
              <p className="muted">We will summarize your health metrics here.</p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};

export default SummaryPage;

