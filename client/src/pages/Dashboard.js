import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';

// ============================================================
// TEACHER DASHBOARD
// ============================================================
// Shows class overview: all tests, all students, ability levels.
// Click into a student session to see the detailed timeline.

export default function Dashboard({ user }) {
  const [overview, setOverview] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.getDashboardOverview(user.id).then(data => {
      setOverview(data);
      setLoading(false);
    });
  }, [user.id]);

  if (loading) return <div className="loading">Loading dashboard...</div>;

  // Aggregate stats
  const totalTests = overview.length;
  const totalSessions = overview.reduce((sum, o) => sum + o.sessions.length, 0);
  const avgAbility = totalSessions > 0
    ? (overview.reduce((sum, o) =>
        sum + o.sessions.reduce((s2, sess) => s2 + (sess.final_ability_estimate || 0), 0), 0
      ) / totalSessions).toFixed(1)
    : '-';

  return (
    <div>
      <h2>Teacher Dashboard</h2>

      {/* Stats Overview */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{totalTests}</div>
          <div className="stat-label">Tests Created</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{totalSessions}</div>
          <div className="stat-label">Completed Sessions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{avgAbility}</div>
          <div className="stat-label">Avg Ability Estimate</div>
        </div>
      </div>

      {/* Per-test results */}
      {overview.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            No test results yet. Create a test and have students take it!
          </div>
        </div>
      ) : (
        overview.map(({ test, sessions }) => (
          <div className="card" key={test.id}>
            <h3>{test.title}</h3>
            <p style={{ color: '#888', fontSize: '0.9em', marginBottom: 12 }}>
              {test.target_question_count} questions | Created {new Date(test.created_at).toLocaleDateString()}
            </p>

            {sessions.length === 0 ? (
              <p style={{ color: '#999' }}>No students have completed this test yet.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Ability Estimate</th>
                      <th>Completed</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sessions.map(s => (
                      <tr key={s.id} className="clickable-row"
                        onClick={() => navigate(`/session/${s.id}`)}>
                        <td><strong>{s.student_name}</strong></td>
                        <td>
                          <AbilityBar value={s.final_ability_estimate} />
                        </td>
                        <td>{s.completed_at ? new Date(s.completed_at).toLocaleString() : 'In progress'}</td>
                        <td>
                          <button className="btn btn-secondary btn-sm">View Timeline</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

// Simple visual bar for ability estimate
function AbilityBar({ value }) {
  const pct = ((value || 0) / 10) * 100;
  const color = value <= 3 ? '#e57373' : value <= 6 ? '#ffb74d' : '#4caf7d';
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: 100, height: 8, background: '#e8ebf0', borderRadius: 4, overflow: 'hidden'
      }}>
        <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: 4 }} />
      </div>
      <span style={{ fontWeight: 600, fontSize: '0.9em' }}>{(value || 0).toFixed(1)}/10</span>
    </div>
  );
}
