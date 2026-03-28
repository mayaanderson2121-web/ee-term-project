const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'adaptive_testing.db'));

// Enable WAL mode for better concurrent read performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ============================================================
// DATABASE SCHEMA
// ============================================================

db.exec(`
  -- Users table: simple role-based (no auth for now)
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('teacher', 'student')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Subjects (e.g., Math, Science)
  CREATE TABLE IF NOT EXISTS subjects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE
  );

  -- Topics within subjects (e.g., Math > Fractions)
  CREATE TABLE IF NOT EXISTS topics (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    subject_id INTEGER NOT NULL REFERENCES subjects(id),
    name TEXT NOT NULL,
    UNIQUE(subject_id, name)
  );

  -- Question bank
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topic_id INTEGER NOT NULL REFERENCES topics(id),
    difficulty INTEGER NOT NULL CHECK(difficulty BETWEEN 1 AND 10),
    question_type TEXT NOT NULL DEFAULT 'multiple_choice',
    question_text TEXT NOT NULL,
    -- JSON array of answer choices, e.g. ["choice A", "choice B", "choice C", "choice D"]
    choices TEXT NOT NULL,
    -- The correct answer (must match one of the choices exactly)
    correct_answer TEXT NOT NULL,
    -- Whether this was AI-generated
    ai_generated INTEGER DEFAULT 0,
    created_by INTEGER REFERENCES users(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Tests created by teachers
  CREATE TABLE IF NOT EXISTS tests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    created_by INTEGER NOT NULL REFERENCES users(id),
    -- JSON array of topic IDs included in this test
    topic_ids TEXT NOT NULL,
    -- How many questions the adaptive engine should aim for
    target_question_count INTEGER DEFAULT 20,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- A student's test session
  CREATE TABLE IF NOT EXISTS test_sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    test_id INTEGER NOT NULL REFERENCES tests(id),
    student_id INTEGER NOT NULL REFERENCES users(id),
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'completed', 'abandoned')),
    -- Final ability estimate when session ends
    final_ability_estimate REAL,
    started_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    completed_at DATETIME
  );

  -- Every question shown during a session (the detailed log)
  CREATE TABLE IF NOT EXISTS session_responses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id INTEGER NOT NULL REFERENCES test_sessions(id),
    question_id INTEGER NOT NULL REFERENCES questions(id),
    -- Order in which this question was shown (1-based)
    question_order INTEGER NOT NULL,
    -- What the student answered (null if skipped/timed out)
    student_answer TEXT,
    is_correct INTEGER,
    -- Response time in milliseconds
    response_time_ms INTEGER,
    -- Ability estimate at this point in the test
    ability_estimate REAL NOT NULL,
    -- Difficulty of the question
    question_difficulty INTEGER NOT NULL,
    -- JSON object of stress flags active at this moment
    -- e.g. {"slow_response": true, "streak_incorrect": 3}
    stress_flags TEXT DEFAULT '{}',
    -- What pacing action the engine took
    -- e.g. "normal", "hold_steady", "step_back", "skip_ahead"
    pacing_action TEXT DEFAULT 'normal',
    answered_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

module.exports = db;
