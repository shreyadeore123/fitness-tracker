import React, { useEffect, useState } from 'react';
import type {
  ActivitySummary,
  Goal,
  HealthTrends,
  WorkoutSummary,
} from '../api/stats';
import {
  fetchActivitySummary,
  fetchGoals,
  fetchHealthTrends,
  fetchWorkoutSummary,
} from '../api/stats';

const DashboardPage: React.FC = () => {
  const [workoutSummary, setWorkoutSummary] = useState<WorkoutSummary | null>(null);
  const [activitySummary, setActivitySummary] = useState<ActivitySummary | null>(null);
  const [healthTrends, setHealthTrends] = useState<HealthTrends | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setError(null);
      setLoading(true);
      try {
        const [w, a, h, g] = await Promise.all([
          fetchWorkoutSummary(),
          fetchActivitySummary(),
          fetchHealthTrends(),
          fetchGoals(),
        ]);

        if (w.error || a.error || h.error || g.error) {
          // Prioritize auth/permission errors
          const authError =
            w.error?.message ||
            a.error?.message ||
            h.error?.message ||
            g.error?.message ||
            'Unable to load dashboard data.';
          setError(authError);
        } else {
          setWorkoutSummary(w.data);
          setActivitySummary(a.data);
          setHealthTrends(h.data);
          setGoals(g.data ?? []);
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
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">
          A snapshot of your recent workouts, activity, and health metrics.
        </p>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="card">
          <p className="muted">Loading your data…</p>
        </div>
      ) : (
        <>
          <div className="card-grid">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Workouts (total)</h2>
                <span className="tag">Last 30 days</span>
              </div>
              <div className="card-kpi">
                {workoutSummary ? workoutSummary.total_workouts : '—'}
              </div>
              <p className="muted">
                {workoutSummary
                  ? `${workoutSummary.total_duration} min • ${workoutSummary.total_calories} kcal`
                  : 'We will show duration and calories here.'}
              </p>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Steps & daily activity</h2>
                <span className="tag">Last 7 days</span>
              </div>
              <div className="card-kpi">
                {activitySummary ? activitySummary.total_steps.toLocaleString() : '—'}
              </div>
              <p className="muted">
                {activitySummary
                  ? `Avg ${Math.round(activitySummary.avg_steps)} steps/day • ${activitySummary.total_calories} kcal`
                  : 'We will show steps and calories here.'}
              </p>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Health trends</h2>
                <span className="pill">
                  <span />
                  Trends
                </span>
              </div>
              {healthTrends ? (
                <div className="stack-sm">
                  <div className="card-kpi">
                    {healthTrends.avg_weight ? `${healthTrends.avg_weight.toFixed(1)} kg` : '—'}
                  </div>
                  <p className="muted">
                    {healthTrends.avg_heart_rate
                      ? `Avg heart rate ${Math.round(healthTrends.avg_heart_rate)} bpm`
                      : 'We will show heart rate and weight trends here.'}
                  </p>
                  <p className="text-xs text-muted">
                    Based on {healthTrends.total_records} health metric records.
                  </p>
                </div>
              ) : (
                <p className="muted">Add some health records to see trends here.</p>
              )}
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Goals</h2>
              <span className="tag">{goals.length} active</span>
            </div>
            {goals.length === 0 ? (
              <p className="muted">When you create goals in the backend, we will show them here.</p>
            ) : (
              <div className="stack-sm">
                {goals.map((goal) => (
                  <div key={goal.id} className="justify-between">
                    <div className="stack-sm">
                      <div className="text-sm">{goal.name}</div>
                      <div className="text-xs text-muted">
                        {goal.goal_type} • {goal.start_date} → {goal.end_date}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm">{goal.progress}%</div>
                      <div className="text-xs text-muted">{goal.status}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
};

export default DashboardPage;

