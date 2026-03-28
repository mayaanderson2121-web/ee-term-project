import React, { useState, useEffect } from 'react';
import * as api from '../api';

export default function QuestionBank({ user }) {
  const [subjects, setSubjects] = useState([]);
  const [questions, setQuestions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [showAIForm, setShowAIForm] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newTopic, setNewTopic] = useState({ subject_id: '', name: '' });

  // Form state for manual question creation
  const [form, setForm] = useState({
    topic_id: '',
    difficulty: 5,
    question_text: '',
    choices: ['', '', '', ''],
    correct_answer: '',
  });

  // AI generation state
  const [aiForm, setAiForm] = useState({ difficulty: 5 });
  const [aiResult, setAiResult] = useState(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  const [editingId, setEditingId] = useState(null);

  useEffect(() => { loadSubjects(); loadQuestions(); }, []);

  const loadSubjects = async () => {
    const data = await api.getSubjects();
    setSubjects(data);
  };

  const loadQuestions = async (topicId) => {
    const data = await api.getQuestions(topicId);
    setQuestions(data);
  };

  const handleAddSubject = async () => {
    if (!newSubject.trim()) return;
    await api.createSubject(newSubject.trim());
    setNewSubject('');
    loadSubjects();
  };

  const handleAddTopic = async () => {
    if (!newTopic.subject_id || !newTopic.name.trim()) return;
    await api.createTopic(newTopic.subject_id, newTopic.name.trim());
    setNewTopic({ subject_id: '', name: '' });
    loadSubjects();
  };

  const handleFilterByTopic = (topicId) => {
    setSelectedTopic(topicId);
    loadQuestions(topicId || undefined);
  };

  const handleSaveQuestion = async () => {
    const { topic_id, difficulty, question_text, choices, correct_answer } = form;
    if (!topic_id || !question_text || choices.some(c => !c) || !correct_answer) {
      alert('Please fill in all fields');
      return;
    }
    if (editingId) {
      await api.updateQuestion(editingId, { topic_id, difficulty, question_text, choices, correct_answer });
      setEditingId(null);
    } else {
      await api.createQuestion({ topic_id, difficulty, question_text, choices, correct_answer, created_by: user.id });
    }
    setForm({ topic_id: '', difficulty: 5, question_text: '', choices: ['', '', '', ''], correct_answer: '' });
    setShowForm(false);
    loadQuestions(selectedTopic || undefined);
  };

  const handleEdit = (q) => {
    setForm({
      topic_id: q.topic_id,
      difficulty: q.difficulty,
      question_text: q.question_text,
      choices: JSON.parse(q.choices),
      correct_answer: q.correct_answer,
    });
    setEditingId(q.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this question?')) return;
    await api.deleteQuestion(id);
    loadQuestions(selectedTopic || undefined);
  };

  // AI Generation
  const handleGenerate = async () => {
    if (!selectedTopic) {
      setAiError('Select a topic first (use the filter above)');
      return;
    }
    const topic = subjects.flatMap(s => s.topics).find(t => t.id === parseInt(selectedTopic));
    const subject = subjects.find(s => s.id === topic?.subject_id);
    if (!topic || !subject) { setAiError('Topic not found'); return; }

    setAiLoading(true);
    setAiError('');
    setAiResult(null);
    try {
      const result = await api.generateQuestion(subject.name, topic.name, aiForm.difficulty);
      setAiResult({ ...result, topic_id: topic.id, difficulty: aiForm.difficulty });
    } catch (e) {
      setAiError(e.message);
    }
    setAiLoading(false);
  };

  const handleSaveAIQuestion = async () => {
    if (!aiResult) return;
    await api.createQuestion({
      topic_id: aiResult.topic_id,
      difficulty: aiResult.difficulty,
      question_text: aiResult.question_text,
      choices: aiResult.choices,
      correct_answer: aiResult.correct_answer,
      created_by: user.id,
    });
    setAiResult(null);
    setShowAIForm(false);
    loadQuestions(selectedTopic || undefined);
  };

  const getDiffClass = (d) => d <= 3 ? 'diff-easy' : d <= 7 ? 'diff-medium' : 'diff-hard';

  return (
    <div>
      <h2>Question Bank</h2>

      {/* Subject & Topic Management */}
      <div className="card">
        <h3>Subjects & Topics</h3>
        <div className="form-row" style={{ alignItems: 'end' }}>
          <div className="form-group">
            <label>New Subject</label>
            <input value={newSubject} onChange={e => setNewSubject(e.target.value)}
              placeholder="e.g., Math" />
          </div>
          <button className="btn btn-primary btn-sm" onClick={handleAddSubject}
            style={{ marginBottom: 16 }}>Add Subject</button>
        </div>

        <div className="form-row" style={{ alignItems: 'end' }}>
          <div className="form-group">
            <label>Subject</label>
            <select value={newTopic.subject_id}
              onChange={e => setNewTopic({ ...newTopic, subject_id: e.target.value })}>
              <option value="">Select...</option>
              {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label>New Topic</label>
            <input value={newTopic.name} onChange={e => setNewTopic({ ...newTopic, name: e.target.value })}
              placeholder="e.g., Fractions" />
          </div>
          <button className="btn btn-primary btn-sm" onClick={handleAddTopic}
            style={{ marginBottom: 16 }}>Add Topic</button>
        </div>

        {subjects.map(s => (
          <div key={s.id} style={{ marginTop: 8 }}>
            <strong>{s.name}:</strong>{' '}
            {s.topics?.map(t => (
              <span key={t.id} className="tag" style={{ cursor: 'pointer' }}
                onClick={() => handleFilterByTopic(t.id)}>{t.name}</span>
            ))}
          </div>
        ))}
      </div>

      {/* Filter */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <label style={{ marginRight: 8, fontWeight: 500 }}>Filter by topic:</label>
          <select value={selectedTopic || ''} onChange={e => handleFilterByTopic(e.target.value)}>
            <option value="">All topics</option>
            {subjects.map(s => s.topics?.map(t => (
              <option key={t.id} value={t.id}>{s.name} &gt; {t.name}</option>
            )))}
          </select>
        </div>
        <div className="btn-group">
          <button className="btn btn-primary" onClick={() => { setShowForm(true); setShowAIForm(false); setEditingId(null); }}>
            + Manual Question
          </button>
          <button className="btn btn-success" onClick={() => { setShowAIForm(true); setShowForm(false); }}>
            AI Generate
          </button>
        </div>
      </div>

      {/* Manual Question Form */}
      {showForm && (
        <div className="card">
          <h3>{editingId ? 'Edit Question' : 'New Question'}</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Topic</label>
              <select value={form.topic_id}
                onChange={e => setForm({ ...form, topic_id: e.target.value })}>
                <option value="">Select...</option>
                {subjects.map(s => s.topics?.map(t => (
                  <option key={t.id} value={t.id}>{s.name} &gt; {t.name}</option>
                )))}
              </select>
            </div>
            <div className="form-group">
              <label>Difficulty (1-10): {form.difficulty}</label>
              <input type="range" min="1" max="10" value={form.difficulty}
                onChange={e => setForm({ ...form, difficulty: parseInt(e.target.value) })} />
            </div>
          </div>
          <div className="form-group">
            <label>Question Text</label>
            <textarea value={form.question_text}
              onChange={e => setForm({ ...form, question_text: e.target.value })} />
          </div>
          {form.choices.map((c, i) => (
            <div className="form-group" key={i}>
              <label>Choice {String.fromCharCode(65 + i)}</label>
              <input value={c} onChange={e => {
                const newChoices = [...form.choices];
                newChoices[i] = e.target.value;
                setForm({ ...form, choices: newChoices });
              }} />
            </div>
          ))}
          <div className="form-group">
            <label>Correct Answer</label>
            <select value={form.correct_answer}
              onChange={e => setForm({ ...form, correct_answer: e.target.value })}>
              <option value="">Select correct answer...</option>
              {form.choices.filter(c => c).map((c, i) => (
                <option key={i} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div className="btn-group">
            <button className="btn btn-primary" onClick={handleSaveQuestion}>
              {editingId ? 'Update' : 'Save'} Question
            </button>
            <button className="btn btn-secondary" onClick={() => { setShowForm(false); setEditingId(null); }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* AI Generation Form */}
      {showAIForm && (
        <div className="card">
          <h3>AI Question Generator</h3>
          {!selectedTopic && (
            <div className="alert alert-info">Select a topic from the filter above first.</div>
          )}
          <div className="form-group">
            <label>Difficulty (1-10): {aiForm.difficulty}</label>
            <input type="range" min="1" max="10" value={aiForm.difficulty}
              onChange={e => setAiForm({ difficulty: parseInt(e.target.value) })} />
          </div>
          <div className="btn-group">
            <button className="btn btn-success" onClick={handleGenerate}
              disabled={aiLoading || !selectedTopic}>
              {aiLoading ? 'Generating...' : 'Generate Question'}
            </button>
            <button className="btn btn-secondary" onClick={() => { setShowAIForm(false); setAiResult(null); }}>
              Cancel
            </button>
          </div>
          {aiError && <div className="alert alert-error" style={{ marginTop: 12 }}>{aiError}</div>}

          {/* AI Result - Review before saving */}
          {aiResult && (
            <div style={{ marginTop: 20, padding: 16, background: '#f8f9fc', borderRadius: 8 }}>
              <h4>Generated Question (Review & Edit)</h4>
              <div className="form-group">
                <label>Question</label>
                <textarea value={aiResult.question_text}
                  onChange={e => setAiResult({ ...aiResult, question_text: e.target.value })} />
              </div>
              {aiResult.choices.map((c, i) => (
                <div className="form-group" key={i}>
                  <label>Choice {String.fromCharCode(65 + i)}</label>
                  <input value={c} onChange={e => {
                    const newChoices = [...aiResult.choices];
                    newChoices[i] = e.target.value;
                    setAiResult({ ...aiResult, choices: newChoices });
                  }} />
                </div>
              ))}
              <div className="form-group">
                <label>Correct Answer</label>
                <select value={aiResult.correct_answer}
                  onChange={e => setAiResult({ ...aiResult, correct_answer: e.target.value })}>
                  {aiResult.choices.map((c, i) => (
                    <option key={i} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Difficulty: {aiResult.difficulty}</label>
                <input type="range" min="1" max="10" value={aiResult.difficulty}
                  onChange={e => setAiResult({ ...aiResult, difficulty: parseInt(e.target.value) })} />
              </div>
              {aiResult.explanation && (
                <p style={{ fontSize: '0.9em', color: '#666', marginTop: 8 }}>
                  <strong>Explanation:</strong> {aiResult.explanation}
                </p>
              )}
              <div className="btn-group">
                <button className="btn btn-primary" onClick={handleSaveAIQuestion}>
                  Save to Question Bank
                </button>
                <button className="btn btn-secondary" onClick={() => setAiResult(null)}>
                  Discard
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Question List */}
      <div className="card">
        <h3>Questions ({questions.length})</h3>
        {questions.length === 0 ? (
          <div className="empty-state">No questions yet. Add some above!</div>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Subject / Topic</th>
                  <th>Difficulty</th>
                  <th>Question</th>
                  <th>AI?</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {questions.map(q => (
                  <tr key={q.id}>
                    <td>
                      <span className="tag">{q.subject_name}</span>
                      <span className="tag">{q.topic_name}</span>
                    </td>
                    <td>
                      <span className={`difficulty-badge ${getDiffClass(q.difficulty)}`}>
                        {q.difficulty}/10
                      </span>
                    </td>
                    <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {q.question_text}
                    </td>
                    <td>{q.ai_generated ? 'Yes' : 'No'}</td>
                    <td>
                      <div className="btn-group">
                        <button className="btn btn-secondary btn-sm" onClick={() => handleEdit(q)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(q.id)}>Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
