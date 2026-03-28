// ============================================================
// API HELPER
// ============================================================
// All calls to the backend go through here.

const BASE = '/api';

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

// Users
export const createUser = (name, role) =>
  request('/users', { method: 'POST', body: { name, role } });

export const getUsers = (role) =>
  request(`/users${role ? `?role=${role}` : ''}`);

// Subjects & Topics
export const getSubjects = () => request('/subjects');
export const createSubject = (name) =>
  request('/subjects', { method: 'POST', body: { name } });
export const createTopic = (subject_id, name) =>
  request('/topics', { method: 'POST', body: { subject_id, name } });

// Questions
export const getQuestions = (topic_id) =>
  request(`/questions${topic_id ? `?topic_id=${topic_id}` : ''}`);
export const createQuestion = (data) =>
  request('/questions', { method: 'POST', body: data });
export const updateQuestion = (id, data) =>
  request(`/questions/${id}`, { method: 'PUT', body: data });
export const deleteQuestion = (id) =>
  request(`/questions/${id}`, { method: 'DELETE' });
export const generateQuestion = (subject_name, topic_name, difficulty) =>
  request('/questions/generate', {
    method: 'POST',
    body: { subject_name, topic_name, difficulty },
  });

// Tests
export const createTest = (data) =>
  request('/tests', { method: 'POST', body: data });
export const getTests = () => request('/tests');
export const getTest = (id) => request(`/tests/${id}`);

// Sessions
export const startSession = (test_id, student_id) =>
  request('/sessions/start', { method: 'POST', body: { test_id, student_id } });
export const getNextQuestion = (session_id) =>
  request(`/sessions/${session_id}/next`);
export const submitAnswer = (session_id, question_id, student_answer, response_time_ms) =>
  request(`/sessions/${session_id}/answer`, {
    method: 'POST',
    body: { question_id, student_answer, response_time_ms },
  });
export const completeSession = (session_id) =>
  request(`/sessions/${session_id}/complete`, { method: 'POST' });

// Results
export const getTestResults = (test_id) => request(`/tests/${test_id}/results`);
export const getSessionDetail = (session_id) => request(`/sessions/${session_id}/detail`);
export const getDashboardOverview = (teacher_id) =>
  request(`/dashboard/overview${teacher_id ? `?teacher_id=${teacher_id}` : ''}`);
