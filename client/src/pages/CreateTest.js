import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';

export default function CreateTest({ user }) {
  const [subjects, setSubjects] = useState([]);
  const [title, setTitle] = useState('');
  const [selectedTopics, setSelectedTopics] = useState([]);
  const [questionCount, setQuestionCount] = useState(20);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => { api.getSubjects().then(setSubjects); }, []);

  const toggleTopic = (topicId) => {
    setSelectedTopics(prev =>
      prev.includes(topicId)
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || selectedTopics.length === 0) {
      setError('Please provide a title and select at least one topic');
      return;
    }
    try {
      await api.createTest({
        title: title.trim(),
        created_by: user.id,
        topic_ids: selectedTopics,
        target_question_count: questionCount,
      });
      navigate('/tests');
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div>
      <h2>Create a Test</h2>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Test Title</label>
            <input value={title} onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Mid-term Math Assessment" />
          </div>

          <div className="form-group">
            <label>Target Question Count: {questionCount}</label>
            <input type="range" min="5" max="50" value={questionCount}
              onChange={e => setQuestionCount(parseInt(e.target.value))} />
            <span style={{ fontSize: '0.85em', color: '#888' }}>
              The adaptive engine will aim for {questionCount} questions per session.
            </span>
          </div>

          <div className="form-group">
            <label>Select Topics</label>
            {subjects.length === 0 ? (
              <div className="alert alert-info">
                No subjects yet. Go to the Question Bank to create subjects and topics first.
              </div>
            ) : (
              subjects.map(s => (
                <div key={s.id} style={{ marginBottom: 12 }}>
                  <strong>{s.name}</strong>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
                    {s.topics?.map(t => (
                      <label key={t.id} className="topic-chip" style={{
                        background: selectedTopics.includes(t.id) ? '#eef0ff' : '#f8f9fc',
                        borderColor: selectedTopics.includes(t.id) ? '#5b6abf' : '#e0e4ea',
                      }}>
                        <input type="checkbox" checked={selectedTopics.includes(t.id)}
                          onChange={() => toggleTopic(t.id)} style={{ display: 'none' }} />
                        {selectedTopics.includes(t.id) && <span style={{ marginRight: 4 }}>✓</span>}
                        {t.name}
                      </label>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="btn-group">
            <button type="submit" className="btn btn-primary">Create Test</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/tests')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
