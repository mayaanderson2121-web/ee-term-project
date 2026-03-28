// ============================================================
// ADAPTIVE TESTING ENGINE
// ============================================================
// Two layers working together:
//   1. Measurement Layer - tracks ability estimate
//   2. Pacing Layer - controls difficulty sequencing & stress response
// ============================================================

// ---- TUNABLE PARAMETERS ----
// Change these to adjust how the algorithm behaves.

const CONFIG = {
  // MEASUREMENT LAYER
  // How fast the ability estimate moves (0.1 = slow, 0.5 = fast)
  ABILITY_ADJUSTMENT_SPEED: 0.3,

  // Minimum and maximum ability values
  ABILITY_MIN: 1,
  ABILITY_MAX: 10,

  // Starting ability estimate for new students
  STARTING_ABILITY: 5,

  // PACING LAYER
  // Number of warm-up questions at the start (moderate difficulty)
  WARMUP_QUESTIONS: 3,

  // Warm-up difficulty (fixed during warm-up phase)
  WARMUP_DIFFICULTY: 5,

  // Max difficulty jump between consecutive questions
  MAX_DIFFICULTY_JUMP: 2,

  // STRESS DETECTION
  // How many times slower than average response time counts as "slow"
  SLOW_RESPONSE_MULTIPLIER: 2.0,

  // How many times faster than average counts as "rushing/panic"
  FAST_RESPONSE_MULTIPLIER: 0.3,

  // Minimum responses before we start calculating averages
  MIN_RESPONSES_FOR_AVERAGE: 3,

  // How many incorrect answers in a row triggers a streak flag
  INCORRECT_STREAK_THRESHOLD: 3,

  // PACING RESPONSES TO STRESS
  // How much to reduce target difficulty when stressed (subtracted from target)
  STRESS_DIFFICULTY_REDUCTION: 1.5,

  // How many "hold steady" questions after stress before ramping again
  HOLD_STEADY_COUNT: 2,
};

// ============================================================
// MEASUREMENT LAYER
// ============================================================
// Updates the running ability estimate based on question results.
// The key insight: the adjustment size depends on the gap between
// question difficulty and current ability. Surprising results
// (hard question right when ability is low) cause bigger updates.

function updateAbilityEstimate(currentAbility, questionDifficulty, isCorrect) {
  // Gap between question difficulty and current ability
  // Positive gap = question was harder than estimated ability
  const gap = questionDifficulty - currentAbility;

  // Base adjustment scales with the gap
  // If you get a hard question right (positive gap), big boost
  // If you get an easy question wrong (negative gap), big drop
  // If question matches your level, smaller adjustment
  let adjustment;

  if (isCorrect) {
    // Correct answer: boost ability
    // Bigger boost when the question was harder than your level
    // Smaller boost when the question was easy for you
    const surpriseFactor = Math.max(0.3, 1 + gap / 10);
    adjustment = CONFIG.ABILITY_ADJUSTMENT_SPEED * surpriseFactor;
  } else {
    // Incorrect answer: reduce ability
    // Bigger drop when the question was easy for you (you "should" have gotten it)
    // Smaller drop when it was way above your level
    const surpriseFactor = Math.max(0.3, 1 - gap / 10);
    adjustment = -CONFIG.ABILITY_ADJUSTMENT_SPEED * surpriseFactor;
  }

  // Clamp to valid range
  const newAbility = Math.max(
    CONFIG.ABILITY_MIN,
    Math.min(CONFIG.ABILITY_MAX, currentAbility + adjustment)
  );

  return Math.round(newAbility * 100) / 100; // Round to 2 decimal places
}

// ============================================================
// STRESS DETECTION
// ============================================================
// Monitors response patterns for signs of anxiety or disengagement.
// Returns an object describing which stress signals are active.

function detectStress(sessionHistory) {
  const flags = {};

  if (sessionHistory.length < CONFIG.MIN_RESPONSES_FOR_AVERAGE) {
    return flags; // Not enough data yet
  }

  const responseTimes = sessionHistory
    .filter(r => r.response_time_ms != null)
    .map(r => r.response_time_ms);

  if (responseTimes.length >= CONFIG.MIN_RESPONSES_FOR_AVERAGE) {
    const avgResponseTime =
      responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
    const latestTime = responseTimes[responseTimes.length - 1];

    // Check for unusually slow response (possible freeze/anxiety)
    if (latestTime > avgResponseTime * CONFIG.SLOW_RESPONSE_MULTIPLIER) {
      flags.slow_response = true;
    }

    // Check for unusually fast response (possible guessing/panic)
    if (latestTime < avgResponseTime * CONFIG.FAST_RESPONSE_MULTIPLIER) {
      flags.fast_response = true;
    }
  }

  // Check for incorrect streak
  const recentResults = sessionHistory.slice(-CONFIG.INCORRECT_STREAK_THRESHOLD);
  const allWrong = recentResults.length >= CONFIG.INCORRECT_STREAK_THRESHOLD &&
    recentResults.every(r => !r.is_correct);
  if (allWrong) {
    flags.streak_incorrect = CONFIG.INCORRECT_STREAK_THRESHOLD;
  }

  return flags;
}

// Helper: is the student currently showing stress signals?
function isStressed(stressFlags) {
  return Object.keys(stressFlags).length > 0;
}

// ============================================================
// PACING LAYER
// ============================================================
// Decides the target difficulty for the next question.
// Key principle: changes the PATH, not the DESTINATION.
// Every answer still feeds into the ability estimate regardless.

function selectNextDifficulty(currentAbility, sessionHistory, stressFlags) {
  const questionCount = sessionHistory.length;

  // WARM-UP PHASE: first few questions at moderate difficulty
  if (questionCount < CONFIG.WARMUP_QUESTIONS) {
    return {
      targetDifficulty: CONFIG.WARMUP_DIFFICULTY,
      pacingAction: 'warmup',
    };
  }

  // The "ideal" target is near the student's current ability
  // (questions at your level are most informative)
  let targetDifficulty = Math.round(currentAbility);

  // Track recent pacing state
  const recentActions = sessionHistory.slice(-CONFIG.HOLD_STEADY_COUNT)
    .map(r => r.pacing_action);
  const wasRecentlyStressed = recentActions.includes('hold_steady') ||
    recentActions.includes('step_back');

  let pacingAction = 'normal';

  if (isStressed(stressFlags)) {
    // STRESS RESPONSE: step back or hold steady
    if (stressFlags.streak_incorrect) {
      // Multiple wrong in a row: step back noticeably
      targetDifficulty = Math.round(
        currentAbility - CONFIG.STRESS_DIFFICULTY_REDUCTION
      );
      pacingAction = 'step_back';
    } else {
      // Other stress signals: hold at current level, don't advance
      const lastDifficulty = sessionHistory.length > 0
        ? sessionHistory[sessionHistory.length - 1].question_difficulty
        : CONFIG.WARMUP_DIFFICULTY;
      targetDifficulty = lastDifficulty;
      pacingAction = 'hold_steady';
    }
  } else if (wasRecentlyStressed) {
    // Just recovered from stress: hold steady for a bit
    const lastDifficulty = sessionHistory[sessionHistory.length - 1].question_difficulty;
    targetDifficulty = lastDifficulty;
    pacingAction = 'hold_steady';
  } else {
    // No stress: check if student is performing confidently
    const recentCorrect = sessionHistory.slice(-3).filter(r => r.is_correct).length;
    if (recentCorrect === 3 && sessionHistory.length >= 3) {
      // Confident performance: can skip ahead more aggressively
      targetDifficulty = Math.round(currentAbility + 1);
      pacingAction = 'skip_ahead';
    }
  }

  // Enforce max difficulty jump from previous question
  if (sessionHistory.length > 0) {
    const lastDifficulty = sessionHistory[sessionHistory.length - 1].question_difficulty;
    const jump = targetDifficulty - lastDifficulty;
    if (Math.abs(jump) > CONFIG.MAX_DIFFICULTY_JUMP) {
      targetDifficulty = lastDifficulty + Math.sign(jump) * CONFIG.MAX_DIFFICULTY_JUMP;
    }
  }

  // Clamp to valid range
  targetDifficulty = Math.max(1, Math.min(10, targetDifficulty));

  return { targetDifficulty, pacingAction };
}

// ============================================================
// QUESTION SELECTION
// ============================================================
// Given a target difficulty and available questions, pick the best one.
// Avoids repeating questions already shown in this session.

function selectQuestion(targetDifficulty, availableQuestions, shownQuestionIds) {
  // Filter out already-shown questions
  const candidates = availableQuestions.filter(
    q => !shownQuestionIds.includes(q.id)
  );

  if (candidates.length === 0) return null;

  // Sort by how close each question's difficulty is to our target
  candidates.sort((a, b) => {
    const distA = Math.abs(a.difficulty - targetDifficulty);
    const distB = Math.abs(b.difficulty - targetDifficulty);
    return distA - distB;
  });

  // Among the closest matches, pick randomly to add variety
  const closestDist = Math.abs(candidates[0].difficulty - targetDifficulty);
  const tiedCandidates = candidates.filter(
    q => Math.abs(q.difficulty - targetDifficulty) <= closestDist + 1
  );

  return tiedCandidates[Math.floor(Math.random() * tiedCandidates.length)];
}

// ============================================================
// MICRO-MESSAGES
// ============================================================
// Occasional encouraging messages when stress is detected.
// Kept rare and non-patronizing.

const MICRO_MESSAGES = [
  "Take your time.",
  "No rush — just do your best.",
  "You're doing fine.",
  "One question at a time.",
];

let lastMessageIndex = -1;

function getMicroMessage(stressFlags, questionCount) {
  // Only show messages after warm-up and when stressed
  if (questionCount < CONFIG.WARMUP_QUESTIONS) return null;
  if (!isStressed(stressFlags)) return null;

  // Don't show too frequently — at most every 4 questions
  if (questionCount % 4 !== 0) return null;

  // Pick next message (cycle through them)
  lastMessageIndex = (lastMessageIndex + 1) % MICRO_MESSAGES.length;
  return MICRO_MESSAGES[lastMessageIndex];
}

module.exports = {
  CONFIG,
  updateAbilityEstimate,
  detectStress,
  isStressed,
  selectNextDifficulty,
  selectQuestion,
  getMicroMessage,
};
