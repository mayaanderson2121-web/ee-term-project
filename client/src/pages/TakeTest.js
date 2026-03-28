import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import * as api from '../api';

// ============================================================
// STUDENT TEST-TAKING EXPERIENCE
// ============================================================
// Calm, minimal interface. One question at a time.
// No timer, no question counter, no progress bar.
// Subtle transitions between questions.

export default function TakeTest({ user }) {
  // The URL param 'id' is actually the session_id (set when test was started)
  const { id: sessionId } = useParams();
  const navigate = useNavigate();

  const [phase, setPhase] = useState('loading'); // loading, question, transition, feedback, complete
  const [question, setQuestion] = useState(null);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [microMessage, setMicroMessage] = useState(null);
  const [error, setError] = useState('');

  // Track when the question was shown (for response time)
  const questionStartTime = useRef(null);

  const loadNextQuestion = useCallback(async () => {
    try {
      const data = await api.getNextQuestion(sessionId);

      if (data.done) {
        // Test is complete
        await api.completeSession(sessionId);
        setPhase('complete');
        return;
      }

      // Show micro-message if the engine provides one
      if (data.micro_message) {
        setMicroMessage(data.micro_message);
        setPhase('transition');
        // Show the message briefly, then show the question
        setTimeout(() => {
          setMicroMessage(null);
          setQuestion(data.question);
          setSelectedAnswer(null);
          setFeedback(null);
          questionStartTime.current = Date.now();
          setPhase('question');
        }, 2500);
      } else {
        // Brief transition pause (subtle breathing room between questions)
        setPhase('transition');
        setTimeout(() => {
          setQuestion(data.question);
          setSelectedAnswer(null);
          setFeedback(null);
          questionStartTime.current = Date.now();
          setPhase('question');
        }, 800);
      }
    } catch (e) {
      setError(e.message);
    }
  }, [sessionId]);

  // Load first question on mount
  useEffect(() => {
    loadNextQuestion();
  }, [loadNextQuestion]);

  // Selecting an answer just highlights it — doesn't submit yet
  const handleSelectAnswer = (choice) => {
    if (phase === 'feedback') return; // Already submitted
    setSelectedAnswer(choice);
  };

  // Confirm button submits the selected answer
  const handleConfirm = async () => {
    if (!selectedAnswer || phase === 'feedback') return;

    const responseTime = Date.now() - questionStartTime.current;

    try {
      const result = await api.submitAnswer(
        sessionId,
        question.id,
        selectedAnswer,
        responseTime
      );

      setFeedback(result);
      setPhase('feedback');

      // Brief pause to show correct/incorrect, then move on
      setTimeout(() => {
        loadNextQuestion();
      }, 1500);
    } catch (e) {
      setError(e.message);
    }
  };

  // ---- RENDER ----

  if (error) {
    return (
      <div className="test-container">
        <div className="card">
          <div className="alert alert-error">{error}</div>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'loading') {
    return (
      <div className="test-container">
        <div className="transition-overlay">
          <p style={{ color: '#888' }}>Preparing your test...</p>
        </div>
      </div>
    );
  }

  if (phase === 'complete') {
    return (
      <div className="test-container">
        <div className="question-card test-complete">
          <h2>All done!</h2>
          <p>You've completed the test. Great job!</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (phase === 'transition') {
    return (
      <div className="test-container">
        <div className="transition-overlay">
          {microMessage ? (
            <p className="micro-message">{microMessage}</p>
          ) : (
            // Just a brief pause — subtle fade handled by CSS animation
            <div style={{ height: 40 }} />
          )}
        </div>
      </div>
    );
  }

  // phase === 'question' or 'feedback'
  return (
    <div className="test-container">
      <div className="question-card" key={question?.id}>
        <p className="question-text">{question?.question_text}</p>

        <div className="choices">
          {question?.choices.map((choice, i) => {
            let className = 'choice-btn';
            if (selectedAnswer === choice) {
              className += ' selected';
            }
            if (phase === 'feedback' && feedback) {
              if (choice === feedback.correct_answer) {
                className += ' correct';
              } else if (selectedAnswer === choice && !feedback.is_correct) {
                className += ' incorrect';
              }
            }

            return (
              <button
                key={i}
                className={className}
                onClick={() => handleSelectAnswer(choice)}
                disabled={phase === 'feedback'}
              >
                {choice}
              </button>
            );
          })}
        </div>

        {/* Confirm button — only shows after an answer is selected, before submission */}
        {selectedAnswer && phase !== 'feedback' && (
          <div className="confirm-row">
            <button className="confirm-btn" onClick={handleConfirm} title="Submit answer">
              <span className="confirm-arrow">→</span>
              <span className="confirm-label">Confirm</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
