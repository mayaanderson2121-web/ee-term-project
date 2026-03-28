const express = require('express');
const cors = require('cors');
const db = require('./database');
const engine = require('./adaptive-engine');
const aiGen = require('./ai-generator');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

// ============================================================
// USER ROUTES
// ============================================================

// Create or find a user by name and role
app.post('/api/users', (req, res) => {
  const { name, role } = req.body;
  if (!name || !role) return res.status(400).json({ error: 'Name and role required' });
  if (!['teacher', 'student'].includes(role)) {
    return res.status(400).json({ error: 'Role must be teacher or student' });
  }

  // Check if user already exists
  let user = db.prepare('SELECT * FROM users WHERE name = ? AND role = ?').get(name, role);
  if (!user) {
    const result = db.prepare('INSERT INTO users (name, role) VALUES (?, ?)').run(name, role);
    user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  }
  res.json(user);
});

app.get('/api/users', (req, res) => {
  const { role } = req.query;
  if (role) {
    res.json(db.prepare('SELECT * FROM users WHERE role = ?').all(role));
  } else {
    res.json(db.prepare('SELECT * FROM users').all());
  }
});

// ============================================================
// SUBJECT & TOPIC ROUTES
// ============================================================

app.get('/api/subjects', (req, res) => {
  const subjects = db.prepare('SELECT * FROM subjects').all();
  // Include topics for each subject
  const stmt = db.prepare('SELECT * FROM topics WHERE subject_id = ?');
  for (const s of subjects) {
    s.topics = stmt.all(s.id);
  }
  res.json(subjects);
});

app.post('/api/subjects', (req, res) => {
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const result = db.prepare('INSERT INTO subjects (name) VALUES (?)').run(name);
    res.json({ id: result.lastInsertRowid, name });
  } catch (e) {
    if (e.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Subject already exists' });
    }
    throw e;
  }
});

app.post('/api/topics', (req, res) => {
  const { subject_id, name } = req.body;
  if (!subject_id || !name) return res.status(400).json({ error: 'subject_id and name required' });
  try {
    const result = db.prepare('INSERT INTO topics (subject_id, name) VALUES (?, ?)').run(subject_id, name);
    res.json({ id: result.lastInsertRowid, subject_id, name });
  } catch (e) {
    if (e.message.includes('UNIQUE')) {
      return res.status(409).json({ error: 'Topic already exists for this subject' });
    }
    throw e;
  }
});

// ============================================================
// QUESTION ROUTES
// ============================================================

// Get questions, optionally filtered by topic
app.get('/api/questions', (req, res) => {
  const { topic_id } = req.query;
  if (topic_id) {
    res.json(db.prepare(`
      SELECT q.*, t.name as topic_name, s.name as subject_name
      FROM questions q
      JOIN topics t ON q.topic_id = t.id
      JOIN subjects s ON t.subject_id = s.id
      WHERE q.topic_id = ?
      ORDER BY q.difficulty
    `).all(topic_id));
  } else {
    res.json(db.prepare(`
      SELECT q.*, t.name as topic_name, s.name as subject_name
      FROM questions q
      JOIN topics t ON q.topic_id = t.id
      JOIN subjects s ON t.subject_id = s.id
      ORDER BY s.name, t.name, q.difficulty
    `).all());
  }
});

// Create a question manually
app.post('/api/questions', (req, res) => {
  const { topic_id, difficulty, question_text, choices, correct_answer, created_by } = req.body;
  if (!topic_id || !difficulty || !question_text || !choices || !correct_answer) {
    return res.status(400).json({ error: 'Missing required fields' });
  }
  const result = db.prepare(`
    INSERT INTO questions (topic_id, difficulty, question_text, choices, correct_answer, ai_generated, created_by)
    VALUES (?, ?, ?, ?, ?, 0, ?)
  `).run(topic_id, difficulty, question_text, JSON.stringify(choices), correct_answer, created_by || null);
  res.json({ id: result.lastInsertRowid });
});

// Update a question
app.put('/api/questions/:id', (req, res) => {
  const { topic_id, difficulty, question_text, choices, correct_answer } = req.body;
  db.prepare(`
    UPDATE questions SET topic_id = ?, difficulty = ?, question_text = ?, choices = ?, correct_answer = ?
    WHERE id = ?
  `).run(topic_id, difficulty, question_text, JSON.stringify(choices), correct_answer, req.params.id);
  res.json({ success: true });
});

// Delete a question
app.delete('/api/questions/:id', (req, res) => {
  db.prepare('DELETE FROM questions WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// AI-generate a question (returns it for review, doesn't save automatically)
app.post('/api/questions/generate', async (req, res) => {
  const { subject_name, topic_name, difficulty } = req.body;
  if (!subject_name || !topic_name || !difficulty) {
    return res.status(400).json({ error: 'subject_name, topic_name, and difficulty required' });
  }
  try {
    const question = await aiGen.generateQuestion(subject_name, topic_name, difficulty);
    res.json(question);
  } catch (e) {
    console.error('AI generation error:', e.message);
    res.status(500).json({ error: e.message });
  }
});

// ============================================================
// TEST ROUTES
// ============================================================

// Create a test
app.post('/api/tests', (req, res) => {
  const { title, created_by, topic_ids, target_question_count } = req.body;
  if (!title || !created_by || !topic_ids || !topic_ids.length) {
    return res.status(400).json({ error: 'title, created_by, and topic_ids required' });
  }
  const result = db.prepare(`
    INSERT INTO tests (title, created_by, topic_ids, target_question_count)
    VALUES (?, ?, ?, ?)
  `).run(title, created_by, JSON.stringify(topic_ids), target_question_count || 20);
  res.json({ id: result.lastInsertRowid });
});

// List all tests
app.get('/api/tests', (req, res) => {
  const tests = db.prepare(`
    SELECT t.*, u.name as creator_name
    FROM tests t
    JOIN users u ON t.created_by = u.id
    ORDER BY t.created_at DESC
  `).all();
  res.json(tests);
});

// Get a single test
app.get('/api/tests/:id', (req, res) => {
  const test = db.prepare(`
    SELECT t.*, u.name as creator_name
    FROM tests t
    JOIN users u ON t.created_by = u.id
    WHERE t.id = ?
  `).get(req.params.id);
  if (!test) return res.status(404).json({ error: 'Test not found' });
  res.json(test);
});

// ============================================================
// TEST SESSION ROUTES (Student test-taking)
// ============================================================

// Start a new test session
app.post('/api/sessions/start', (req, res) => {
  const { test_id, student_id } = req.body;
  if (!test_id || !student_id) {
    return res.status(400).json({ error: 'test_id and student_id required' });
  }

  const result = db.prepare(`
    INSERT INTO test_sessions (test_id, student_id, status)
    VALUES (?, ?, 'in_progress')
  `).run(test_id, student_id);

  res.json({
    session_id: result.lastInsertRowid,
    ability_estimate: engine.CONFIG.STARTING_ABILITY,
  });
});

// Get the next question for a session
app.get('/api/sessions/:id/next', (req, res) => {
  const sessionId = parseInt(req.params.id);

  // Get session info
  const session = db.prepare('SELECT * FROM test_sessions WHERE id = ?').get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });
  if (session.status !== 'in_progress') {
    return res.status(400).json({ error: 'Session is not in progress' });
  }

  // Get test info (which topics are included)
  const test = db.prepare('SELECT * FROM tests WHERE id = ?').get(session.test_id);
  const topicIds = JSON.parse(test.topic_ids);

  // Get session history so far
  const history = db.prepare(`
    SELECT * FROM session_responses WHERE session_id = ? ORDER BY question_order
  `).all(sessionId);

  // Check if we've reached the target question count
  if (history.length >= test.target_question_count) {
    return res.json({ done: true, message: 'Test complete' });
  }

  // Current ability estimate
  const currentAbility = history.length > 0
    ? history[history.length - 1].ability_estimate
    : engine.CONFIG.STARTING_ABILITY;

  // Detect stress from session history
  const stressFlags = engine.detectStress(history);

  // Determine next question difficulty via pacing layer
  const { targetDifficulty, pacingAction } = engine.selectNextDifficulty(
    currentAbility, history, stressFlags
  );

  // Get available questions for the test's topics
  const placeholders = topicIds.map(() => '?').join(',');
  const availableQuestions = db.prepare(`
    SELECT * FROM questions WHERE topic_id IN (${placeholders})
  `).all(...topicIds);

  const shownIds = history.map(r => r.question_id);
  const question = engine.selectQuestion(targetDifficulty, availableQuestions, shownIds);

  if (!question) {
    return res.json({ done: true, message: 'No more questions available' });
  }

  // Check for micro-message
  const microMessage = engine.getMicroMessage(stressFlags, history.length);

  res.json({
    done: false,
    question: {
      id: question.id,
      question_text: question.question_text,
      choices: JSON.parse(question.choices),
      difficulty: question.difficulty,
    },
    question_order: history.length + 1,
    total_questions: test.target_question_count,
    pacing_action: pacingAction,
    micro_message: microMessage,
    stress_flags: stressFlags,
  });
});

// Submit an answer for a session
app.post('/api/sessions/:id/answer', (req, res) => {
  const sessionId = parseInt(req.params.id);
  const { question_id, student_answer, response_time_ms } = req.body;

  // Get session
  const session = db.prepare('SELECT * FROM test_sessions WHERE id = ?').get(sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found' });

  // Get the question to check the answer
  const question = db.prepare('SELECT * FROM questions WHERE id = ?').get(question_id);
  if (!question) return res.status(404).json({ error: 'Question not found' });

  const isCorrect = student_answer === question.correct_answer ? 1 : 0;

  // Get current session history
  const history = db.prepare(`
    SELECT * FROM session_responses WHERE session_id = ? ORDER BY question_order
  `).all(sessionId);

  const currentAbility = history.length > 0
    ? history[history.length - 1].ability_estimate
    : engine.CONFIG.STARTING_ABILITY;

  // Update ability estimate
  const newAbility = engine.updateAbilityEstimate(
    currentAbility, question.difficulty, isCorrect === 1
  );

  // Detect stress (including this latest response)
  const extendedHistory = [...history, {
    response_time_ms,
    is_correct: isCorrect === 1,
    question_difficulty: question.difficulty,
    pacing_action: 'normal',
  }];
  const stressFlags = engine.detectStress(extendedHistory);

  // Determine pacing action for this response
  const { pacingAction } = engine.selectNextDifficulty(
    newAbility, extendedHistory, stressFlags
  );

  // Record the response
  db.prepare(`
    INSERT INTO session_responses
    (session_id, question_id, question_order, student_answer, is_correct,
     response_time_ms, ability_estimate, question_difficulty, stress_flags, pacing_action)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    sessionId, question_id, history.length + 1,
    student_answer, isCorrect, response_time_ms,
    newAbility, question.difficulty,
    JSON.stringify(stressFlags), pacingAction
  );

  res.json({
    is_correct: isCorrect === 1,
    correct_answer: question.correct_answer,
    ability_estimate: newAbility,
    stress_flags: stressFlags,
  });
});

// Complete a session
app.post('/api/sessions/:id/complete', (req, res) => {
  const sessionId = parseInt(req.params.id);

  // Get final ability estimate
  const lastResponse = db.prepare(`
    SELECT ability_estimate FROM session_responses
    WHERE session_id = ? ORDER BY question_order DESC LIMIT 1
  `).get(sessionId);

  const finalAbility = lastResponse
    ? lastResponse.ability_estimate
    : engine.CONFIG.STARTING_ABILITY;

  db.prepare(`
    UPDATE test_sessions
    SET status = 'completed', final_ability_estimate = ?, completed_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(finalAbility, sessionId);

  res.json({ success: true, final_ability_estimate: finalAbility });
});

// ============================================================
// RESULTS / DASHBOARD ROUTES
// ============================================================

// Get all sessions for a test (teacher overview)
app.get('/api/tests/:id/results', (req, res) => {
  const sessions = db.prepare(`
    SELECT ts.*, u.name as student_name
    FROM test_sessions ts
    JOIN users u ON ts.student_id = u.id
    WHERE ts.test_id = ?
    ORDER BY ts.started_at DESC
  `).all(req.params.id);
  res.json(sessions);
});

// Get detailed session data (for the timeline/anxiety map)
app.get('/api/sessions/:id/detail', (req, res) => {
  const session = db.prepare(`
    SELECT ts.*, u.name as student_name, t.title as test_title, t.topic_ids
    FROM test_sessions ts
    JOIN users u ON ts.student_id = u.id
    JOIN tests t ON ts.test_id = t.id
    WHERE ts.id = ?
  `).get(req.params.id);

  if (!session) return res.status(404).json({ error: 'Session not found' });

  const responses = db.prepare(`
    SELECT sr.*, q.question_text, q.choices, q.correct_answer,
           tp.name as topic_name, s.name as subject_name
    FROM session_responses sr
    JOIN questions q ON sr.question_id = q.id
    JOIN topics tp ON q.topic_id = tp.id
    JOIN subjects s ON tp.subject_id = s.id
    WHERE sr.session_id = ?
    ORDER BY sr.question_order
  `).all(req.params.id);

  // Calculate per-topic ability estimates
  const topicAbilities = {};
  for (const r of responses) {
    if (!topicAbilities[r.topic_name]) {
      topicAbilities[r.topic_name] = { correct: 0, total: 0, lastAbility: 0 };
    }
    topicAbilities[r.topic_name].total++;
    if (r.is_correct) topicAbilities[r.topic_name].correct++;
    topicAbilities[r.topic_name].lastAbility = r.ability_estimate;
  }

  res.json({
    session,
    responses,
    topic_abilities: topicAbilities,
  });
});

// Get class overview across all tests (all students' latest results)
app.get('/api/dashboard/overview', (req, res) => {
  const { teacher_id } = req.query;

  let testsQuery = 'SELECT * FROM tests';
  let params = [];
  if (teacher_id) {
    testsQuery += ' WHERE created_by = ?';
    params = [teacher_id];
  }

  const tests = db.prepare(testsQuery).all(...params);
  const overview = [];

  for (const test of tests) {
    const sessions = db.prepare(`
      SELECT ts.*, u.name as student_name
      FROM test_sessions ts
      JOIN users u ON ts.student_id = u.id
      WHERE ts.test_id = ? AND ts.status = 'completed'
    `).all(test.id);

    overview.push({
      test,
      sessions: sessions.map(s => ({
        ...s,
        final_ability_estimate: s.final_ability_estimate,
      })),
    });
  }

  res.json(overview);
});

// ============================================================
// START SERVER
// ============================================================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log('Database initialized successfully.');
});
