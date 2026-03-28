import React, { useState } from 'react';
import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import { createUser } from './api';

// Pages
import QuestionBank from './pages/QuestionBank';
import CreateTest from './pages/CreateTest';
import TestList from './pages/TestList';
import TakeTest from './pages/TakeTest';
import Dashboard from './pages/Dashboard';
import SessionDetail from './pages/SessionDetail';

function App() {
  const [user, setUser] = useState(null);

  if (!user) {
    return <WelcomePage onLogin={setUser} />;
  }

  return (
    <div className="app-container">
      <nav className="nav">
        <span className="brand">Adaptive Testing</span>
        {user.role === 'teacher' && (
          <>
            <Link to="/">Dashboard</Link>
            <Link to="/questions">Question Bank</Link>
            <Link to="/create-test">Create Test</Link>
            <Link to="/tests">Tests</Link>
          </>
        )}
        {user.role === 'student' && (
          <>
            <Link to="/">Available Tests</Link>
          </>
        )}
        <span className="user-info">
          {user.name} ({user.role})
          {' | '}
          <a href="#" onClick={(e) => { e.preventDefault(); setUser(null); }}>
            Switch User
          </a>
        </span>
      </nav>

      <Routes>
        {user.role === 'teacher' && (
          <>
            <Route path="/" element={<Dashboard user={user} />} />
            <Route path="/questions" element={<QuestionBank user={user} />} />
            <Route path="/create-test" element={<CreateTest user={user} />} />
            <Route path="/tests" element={<TestList user={user} />} />
            <Route path="/session/:id" element={<SessionDetail />} />
          </>
        )}
        {user.role === 'student' && (
          <>
            <Route path="/" element={<TestList user={user} />} />
            <Route path="/test/:id" element={<TakeTest user={user} />} />
          </>
        )}
      </Routes>
    </div>
  );
}

// ============================================================
// WELCOME PAGE - Role selection and name entry
// ============================================================

function WelcomePage({ onLogin }) {
  const [selectedRole, setSelectedRole] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Teacher auto-login: skip name entry, go straight in as "Ms. Anderson"
  const handleRoleSelect = async (role) => {
    if (role === 'teacher') {
      try {
        const user = await createUser('Ms. Anderson', 'teacher');
        onLogin(user);
        navigate('/');
      } catch (err) {
        setError(err.message);
      }
    } else {
      setSelectedRole(role);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const user = await createUser(name.trim(), selectedRole);
      onLogin(user);
      navigate('/');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="app-container">
      <div className="welcome-page">
        <h1>Adaptive Testing</h1>
        <p>AI-powered assessments that adapt to each student</p>

        {error && <p className="alert alert-error">{error}</p>}

        {!selectedRole ? (
          <div className="role-cards">
            <div className="role-card" onClick={() => handleRoleSelect('teacher')}>
              <div className="icon">&#128218;</div>
              <h3>Teacher</h3>
              <p>Create tests and view results</p>
            </div>
            <div className="role-card" onClick={() => handleRoleSelect('student')}>
              <div className="icon">&#127891;</div>
              <h3>Student</h3>
              <p>Take adaptive tests</p>
            </div>
          </div>
        ) : (
          <div className="name-entry">
            <h3>Enter your name</h3>
            <form onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder={`Your name as a ${selectedRole}`}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoFocus
              />
              {error && <p className="alert alert-error" style={{ marginTop: 12 }}>{error}</p>}
              <div className="btn-group" style={{ justifyContent: 'center', marginTop: 16 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setSelectedRole(null)}>
                  Back
                </button>
                <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
                  Continue
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
