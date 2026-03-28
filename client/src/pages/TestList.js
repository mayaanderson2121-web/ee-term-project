import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import * as api from '../api';

export default function TestList({ user }) {
  const [tests, setTests] = useState([]);
  const navigate = useNavigate();

  useEffect(() => { api.getTests().then(setTests); }, []);

  const handleStartTest = async (testId) => {
    const { session_id } = await api.startSession(testId, user.id);
    navigate(`/test/${session_id}`);
  };

  return (
    <div>
      <h2>{user.role === 'teacher' ? 'Your Tests' : 'Available Tests'}</h2>

      {tests.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            {user.role === 'teacher'
              ? 'No tests yet. Create one from the Create Test page.'
              : 'No tests available yet. Ask your teacher to create one.'}
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Questions</th>
                  <th>Created</th>
                  {user.role === 'teacher' && <th>Results</th>}
                  {user.role === 'student' && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {tests.map(t => (
                  <tr key={t.id}>
                    <td><strong>{t.title}</strong></td>
                    <td>{t.target_question_count}</td>
                    <td>{new Date(t.created_at).toLocaleDateString()}</td>
                    {user.role === 'teacher' && (
                      <td>
                        <Link to={`/`} className="btn btn-secondary btn-sm"
                          onClick={(e) => { e.preventDefault(); navigate('/'); }}>
                          View Results
                        </Link>
                      </td>
                    )}
                    {user.role === 'student' && (
                      <td>
                        <button className="btn btn-primary btn-sm"
                          onClick={() => handleStartTest(t.id)}>
                          Start Test
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
