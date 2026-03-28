import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Scatter, ComposedChart, Bar
} from 'recharts';
import * as api from '../api';

// ============================================================
// SESSION DETAIL - The "Anxiety Map" + Performance Timeline
// ============================================================
// Shows how difficulty, performance, and stress signals varied
// over the course of a student's test session.

export default function SessionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getSessionDetail(id).then(d => {
      setData(d);
      setLoading(false);
    });
  }, [id]);

  if (loading) return <div className="loading">Loading session details...</div>;
  if (!data) return <div className="alert alert-error">Session not found</div>;

  const { session, responses, topic_abilities } = data;

  // Prepare chart data
  const chartData = responses.map((r, i) => {
    const stressFlags = JSON.parse(r.stress_flags || '{}');
    return {
      question: i + 1,
      difficulty: r.question_difficulty,
      ability: r.ability_estimate,
      correct: r.is_correct ? 1 : 0,
      responseTime: r.response_time_ms ? (r.response_time_ms / 1000).toFixed(1) : null,
      stressed: Object.keys(stressFlags).length > 0,
      pacingAction: r.pacing_action,
      topic: r.topic_name,
      questionText: r.question_text,
      stressFlags,
    };
  });

  // Stats
  const totalCorrect = responses.filter(r => r.is_correct).length;
  const accuracy = ((totalCorrect / responses.length) * 100).toFixed(0);
  const stressCount = chartData.filter(d => d.stressed).length;
  const avgResponseTime = responses.filter(r => r.response_time_ms)
    .reduce((sum, r) => sum + r.response_time_ms, 0) / responses.filter(r => r.response_time_ms).length;

  return (
    <div>
      <button className="btn btn-secondary btn-sm" onClick={() => navigate(-1)}
        style={{ marginBottom: 16 }}>
        &larr; Back
      </button>

      <h2>{session.student_name}'s Test Session</h2>
      <p style={{ color: '#888', marginBottom: 24 }}>{session.test_title}</p>

      {/* Summary Stats */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{(session.final_ability_estimate || 0).toFixed(1)}</div>
          <div className="stat-label">Final Ability</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{accuracy}%</div>
          <div className="stat-label">Accuracy</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{responses.length}</div>
          <div className="stat-label">Questions</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{(avgResponseTime / 1000).toFixed(1)}s</div>
          <div className="stat-label">Avg Response Time</div>
        </div>
        <div className="stat-card">
          <div className="stat-value" style={{ color: stressCount > 0 ? '#e57373' : '#4caf7d' }}>
            {stressCount}
          </div>
          <div className="stat-label">Stress Signals</div>
        </div>
      </div>

      {/* Per-Topic Breakdown */}
      <div className="card">
        <h3>Ability by Topic</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Topic</th>
                <th>Questions</th>
                <th>Correct</th>
                <th>Accuracy</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(topic_abilities).map(([topic, data]) => (
                <tr key={topic}>
                  <td><span className="tag">{topic}</span></td>
                  <td>{data.total}</td>
                  <td>{data.correct}</td>
                  <td>{((data.correct / data.total) * 100).toFixed(0)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Timeline Chart */}
      <div className="card">
        <h3>Performance Timeline</h3>
        <p style={{ color: '#888', fontSize: '0.85em', marginBottom: 16 }}>
          Shows how difficulty and ability estimate changed over the test.
          Red dots indicate stress signals were detected.
        </p>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="question" label={{ value: 'Question #', position: 'bottom', offset: -5 }} />
              <YAxis domain={[0, 10]} label={{ value: 'Level', angle: -90, position: 'insideLeft' }} />
              <Tooltip content={<CustomTooltip />} />
              <Line type="monotone" dataKey="difficulty" stroke="#ffb74d" strokeWidth={2}
                name="Question Difficulty" dot={false} />
              <Line type="monotone" dataKey="ability" stroke="#5b6abf" strokeWidth={2}
                name="Ability Estimate" />
              {/* Mark stress points */}
              {chartData.filter(d => d.stressed).map((d, i) => (
                <ReferenceLine key={i} x={d.question} stroke="#e57373" strokeDasharray="3 3"
                  strokeOpacity={0.5} />
              ))}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Response Time Chart */}
      <div className="card">
        <h3>Response Time</h3>
        <div className="chart-container">
          <ResponsiveContainer width="100%" height={200}>
            <ComposedChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#eee" />
              <XAxis dataKey="question" />
              <YAxis label={{ value: 'Seconds', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Bar dataKey="responseTime" fill="#e0e4ea" name="Response Time (s)" />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Question Log */}
      <div className="card">
        <h3>Question-by-Question Log</h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Topic</th>
                <th>Difficulty</th>
                <th>Result</th>
                <th>Time</th>
                <th>Ability</th>
                <th>Pacing</th>
                <th>Stress</th>
              </tr>
            </thead>
            <tbody>
              {chartData.map((d, i) => (
                <tr key={i}>
                  <td>{d.question}</td>
                  <td><span className="tag">{d.topic}</span></td>
                  <td>
                    <span className={`difficulty-badge ${getDiffClass(d.difficulty)}`}>
                      {d.difficulty}
                    </span>
                  </td>
                  <td style={{ color: d.correct ? '#4caf7d' : '#e57373', fontWeight: 600 }}>
                    {d.correct ? 'Correct' : 'Incorrect'}
                  </td>
                  <td>{d.responseTime}s</td>
                  <td>{d.ability.toFixed(1)}</td>
                  <td>
                    <span className={`pacing-label pacing-${d.pacingAction}`}>
                      {d.pacingAction.replace('_', ' ')}
                    </span>
                  </td>
                  <td>
                    {d.stressed && <span className="stress-marker" title={JSON.stringify(d.stressFlags)} />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// Custom tooltip for the performance chart
function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0]?.payload;
  return (
    <div style={{
      background: 'white', padding: 12, borderRadius: 8,
      boxShadow: '0 2px 8px rgba(0,0,0,0.15)', fontSize: '0.85em',
    }}>
      <strong>Question {label}</strong>
      <div>Difficulty: {data.difficulty}</div>
      <div>Ability: {data.ability?.toFixed(1)}</div>
      <div>Result: {data.correct ? 'Correct' : 'Incorrect'}</div>
      <div>Topic: {data.topic}</div>
      {data.stressed && (
        <div style={{ color: '#e57373' }}>
          Stress: {Object.keys(data.stressFlags).join(', ')}
        </div>
      )}
      <div>Pacing: {data.pacingAction}</div>
    </div>
  );
}

function getDiffClass(d) {
  return d <= 3 ? 'diff-easy' : d <= 7 ? 'diff-medium' : 'diff-hard';
}
