// ============================================================
// SEED SCRIPT: Algebra I Question Bank
// Run with: node seed-algebra.js
// ============================================================

const db = require('./database');

// Create subject
let math = db.prepare('SELECT * FROM subjects WHERE name = ?').get('Math');
if (!math) {
  const r = db.prepare('INSERT INTO subjects (name) VALUES (?)').run('Math');
  math = { id: r.lastInsertRowid };
}

// Create a teacher user for created_by
let teacher = db.prepare("SELECT * FROM users WHERE name = 'Seed Teacher' AND role = 'teacher'").get();
if (!teacher) {
  const r = db.prepare("INSERT INTO users (name, role) VALUES ('Seed Teacher', 'teacher')").run();
  teacher = { id: r.lastInsertRowid };
}

// Helper: create topic if not exists
function getOrCreateTopic(subjectId, name) {
  let topic = db.prepare('SELECT * FROM topics WHERE subject_id = ? AND name = ?').get(subjectId, name);
  if (!topic) {
    const r = db.prepare('INSERT INTO topics (subject_id, name) VALUES (?, ?)').run(subjectId, name);
    topic = { id: r.lastInsertRowid };
  }
  return topic;
}

// Helper: insert question
const insertQ = db.prepare(`
  INSERT INTO questions (topic_id, difficulty, question_text, choices, correct_answer, ai_generated, created_by)
  VALUES (?, ?, ?, ?, ?, 0, ?)
`);

function addQuestion(topicId, difficulty, text, choices, correct) {
  insertQ.run(topicId, difficulty, text, JSON.stringify(choices), correct, teacher.id);
}

// ============================================================
// TOPIC 1: Solving Linear Equations
// ============================================================
const linearEq = getOrCreateTopic(math.id, 'Solving Linear Equations');

addQuestion(linearEq.id, 1,
  'Solve for x: x + 3 = 7',
  ['A) x = 3', 'B) x = 4', 'C) x = 10', 'D) x = 7'],
  'B) x = 4');

addQuestion(linearEq.id, 2,
  'Solve for x: x - 5 = 12',
  ['A) x = 7', 'B) x = 17', 'C) x = -7', 'D) x = 60'],
  'B) x = 17');

addQuestion(linearEq.id, 2,
  'Solve for x: 2x = 14',
  ['A) x = 28', 'B) x = 12', 'C) x = 7', 'D) x = 16'],
  'C) x = 7');

addQuestion(linearEq.id, 3,
  'Solve for x: 3x + 1 = 10',
  ['A) x = 3', 'B) x = 11/3', 'C) x = 33', 'D) x = 4'],
  'A) x = 3');

addQuestion(linearEq.id, 4,
  'Solve for x: 5x - 3 = 2x + 9',
  ['A) x = 2', 'B) x = 6', 'C) x = 4', 'D) x = 3'],
  'C) x = 4');

addQuestion(linearEq.id, 5,
  'Solve for x: 4(x - 2) = 20',
  ['A) x = 3', 'B) x = 7', 'C) x = 5.5', 'D) x = 4.5'],
  'B) x = 7');

addQuestion(linearEq.id, 5,
  'Solve for x: 2(3x + 1) = 5x + 8',
  ['A) x = 6', 'B) x = 2', 'C) x = -6', 'D) x = 10'],
  'A) x = 6');

addQuestion(linearEq.id, 6,
  'Solve for x: (x/3) + 4 = 9',
  ['A) x = 5', 'B) x = 39', 'C) x = 15', 'D) x = 1'],
  'C) x = 15');

addQuestion(linearEq.id, 7,
  'Solve for x: 3(2x - 4) - 2(x + 1) = 10',
  ['A) x = 6', 'B) x = 3', 'C) x = 4', 'D) x = 5'],
  'A) x = 6');

addQuestion(linearEq.id, 8,
  'Solve for x: (2x + 3)/5 = (x - 1)/2',
  ['A) x = 11', 'B) x = -11', 'C) x = 1', 'D) x = -1'],
  'B) x = -11');

addQuestion(linearEq.id, 9,
  'Solve for x: 0.5(4x - 6) + 1.5 = 3(x - 0.5)',
  ['A) x = 0', 'B) x = 1', 'C) x = -1.5', 'D) No solution'],
  'D) No solution');

addQuestion(linearEq.id, 10,
  'For what value of k does the equation 3(kx + 2) = 6x + 6 have infinitely many solutions?',
  ['A) k = 1', 'B) k = 2', 'C) k = 3', 'D) k = 6'],
  'B) k = 2');

// ============================================================
// TOPIC 2: Graphing Linear Functions
// ============================================================
const graphing = getOrCreateTopic(math.id, 'Graphing Linear Functions');

addQuestion(graphing.id, 1,
  'What is the slope of the line y = 3x + 1?',
  ['A) 1', 'B) 3', 'C) -3', 'D) 1/3'],
  'B) 3');

addQuestion(graphing.id, 2,
  'What is the y-intercept of the line y = -2x + 5?',
  ['A) -2', 'B) 2', 'C) 5', 'D) -5'],
  'C) 5');

addQuestion(graphing.id, 3,
  'Which equation represents a horizontal line?',
  ['A) x = 4', 'B) y = 4', 'C) y = x', 'D) y = 4x'],
  'B) y = 4');

addQuestion(graphing.id, 3,
  'A line passes through (0, 3) and has slope 2. What is its equation?',
  ['A) y = 2x + 3', 'B) y = 3x + 2', 'C) y = 2x - 3', 'D) y = -2x + 3'],
  'A) y = 2x + 3');

addQuestion(graphing.id, 4,
  'What is the slope of a line passing through (1, 2) and (3, 8)?',
  ['A) 2', 'B) 3', 'C) 4', 'D) 6'],
  'B) 3');

addQuestion(graphing.id, 5,
  'Which line is perpendicular to y = 2x + 1?',
  ['A) y = 2x - 3', 'B) y = -2x + 4', 'C) y = -1/2 x + 3', 'D) y = 1/2 x - 1'],
  'C) y = -1/2 x + 3');

addQuestion(graphing.id, 6,
  'A line passes through (2, 5) and (4, 1). What is its equation in slope-intercept form?',
  ['A) y = -2x + 9', 'B) y = 2x + 1', 'C) y = -2x + 5', 'D) y = -1/2 x + 6'],
  'A) y = -2x + 9');

addQuestion(graphing.id, 7,
  'Which pair of lines are parallel? I: y = 3x + 1, II: 6x - 2y = 4, III: y = -3x + 2',
  ['A) I and II', 'B) I and III', 'C) II and III', 'D) None are parallel'],
  'A) I and II');

addQuestion(graphing.id, 8,
  'At what point does the line 3x + 4y = 12 cross the x-axis?',
  ['A) (4, 0)', 'B) (0, 3)', 'C) (3, 0)', 'D) (0, 4)'],
  'A) (4, 0)');

addQuestion(graphing.id, 9,
  'Line L passes through (1, 4) and is parallel to 2x - 3y = 6. What is the equation of L?',
  ['A) y = (2/3)x + 10/3', 'B) y = (2/3)x + 2', 'C) y = -(3/2)x + 11/2', 'D) y = (2/3)x - 2'],
  'A) y = (2/3)x + 10/3');

addQuestion(graphing.id, 10,
  'The lines y = ax + 3 and y = (a² - 2)x + 1 are perpendicular. What are the possible values of a?',
  ['A) a = 1 only', 'B) a = -1 only', 'C) a = 1 or a = -1', 'D) a = 2 or a = -1'],
  'C) a = 1 or a = -1');

// ============================================================
// TOPIC 3: Inequalities
// ============================================================
const inequalities = getOrCreateTopic(math.id, 'Inequalities');

addQuestion(inequalities.id, 1,
  'Solve: x + 2 > 5',
  ['A) x > 3', 'B) x > 7', 'C) x < 3', 'D) x > 2'],
  'A) x > 3');

addQuestion(inequalities.id, 2,
  'Solve: 3x ≤ 15',
  ['A) x ≤ 45', 'B) x ≤ 5', 'C) x ≥ 5', 'D) x ≤ 12'],
  'B) x ≤ 5');

addQuestion(inequalities.id, 3,
  'Solve: x - 4 ≥ -1',
  ['A) x ≥ -5', 'B) x ≥ 3', 'C) x ≤ 3', 'D) x ≥ 5'],
  'B) x ≥ 3');

addQuestion(inequalities.id, 4,
  'Solve: -2x > 8',
  ['A) x > -4', 'B) x < -4', 'C) x > 4', 'D) x < 4'],
  'B) x < -4');

addQuestion(inequalities.id, 5,
  'Solve: 2x + 3 < 4x - 1',
  ['A) x > 2', 'B) x < 2', 'C) x > -2', 'D) x < -2'],
  'A) x > 2');

addQuestion(inequalities.id, 6,
  'Which number line represents x ≤ -2?',
  ['A) Closed circle at -2, arrow pointing left', 'B) Open circle at -2, arrow pointing left', 'C) Closed circle at -2, arrow pointing right', 'D) Open circle at -2, arrow pointing right'],
  'A) Closed circle at -2, arrow pointing left');

addQuestion(inequalities.id, 7,
  'Solve: -3(x + 2) ≥ 9',
  ['A) x ≤ -5', 'B) x ≥ -5', 'C) x ≤ 1', 'D) x ≥ 1'],
  'A) x ≤ -5');

addQuestion(inequalities.id, 8,
  'Solve the compound inequality: -1 < 2x + 3 ≤ 7',
  ['A) -2 < x ≤ 2', 'B) -1 < x ≤ 7', 'C) 1 < x ≤ 5', 'D) -2 ≤ x < 2'],
  'A) -2 < x ≤ 2');

addQuestion(inequalities.id, 9,
  'Solve: |2x - 1| < 5',
  ['A) -2 < x < 3', 'B) -3 < x < 2', 'C) x < 3', 'D) -2 ≤ x ≤ 3'],
  'A) -2 < x < 3');

addQuestion(inequalities.id, 10,
  'Solve: |3x + 2| ≥ 8',
  ['A) x ≤ -10/3 or x ≥ 2', 'B) -10/3 ≤ x ≤ 2', 'C) x ≤ -2 or x ≥ 10/3', 'D) x ≥ 2'],
  'A) x ≤ -10/3 or x ≥ 2');

// ============================================================
// TOPIC 4: Systems of Equations
// ============================================================
const systems = getOrCreateTopic(math.id, 'Systems of Equations');

addQuestion(systems.id, 2,
  'Solve the system: x + y = 5 and x = 3. What is y?',
  ['A) y = 8', 'B) y = 2', 'C) y = 3', 'D) y = -2'],
  'B) y = 2');

addQuestion(systems.id, 3,
  'Solve the system: x + y = 10, x - y = 4. What is x?',
  ['A) x = 3', 'B) x = 6', 'C) x = 7', 'D) x = 14'],
  'C) x = 7');

addQuestion(systems.id, 4,
  'Solve: y = 2x + 1, y = x + 4. What is the solution (x, y)?',
  ['A) (3, 7)', 'B) (1, 3)', 'C) (5, 11)', 'D) (2, 5)'],
  'A) (3, 7)');

addQuestion(systems.id, 5,
  'Solve: 2x + 3y = 12, x - y = 1. What is y?',
  ['A) y = 1', 'B) y = 2', 'C) y = 3', 'D) y = 4'],
  'B) y = 2');

addQuestion(systems.id, 5,
  'A system of equations has no solution. The lines are:',
  ['A) The same line', 'B) Perpendicular', 'C) Parallel with different y-intercepts', 'D) Intersecting at one point'],
  'C) Parallel with different y-intercepts');

addQuestion(systems.id, 6,
  'Solve: 3x + 2y = 16, 2x - y = 1. What is x?',
  ['A) x = 18/7', 'B) x = 2', 'C) x = 3', 'D) x = 18/7'],
  'B) x = 2');

addQuestion(systems.id, 7,
  'Two numbers have a sum of 24 and a difference of 6. What is the larger number?',
  ['A) 12', 'B) 15', 'C) 18', 'D) 9'],
  'B) 15');

addQuestion(systems.id, 7,
  'Solve: 4x + y = 11, 2x + 3y = 13. What is the solution?',
  ['A) (2, 3)', 'B) (3, -1)', 'C) (1, 7)', 'D) (2, 3)'],
  'A) (2, 3)');

addQuestion(systems.id, 8,
  'A store sells apples for $2 each and bananas for $1 each. You buy 8 fruits for $11. How many apples?',
  ['A) 2', 'B) 3', 'C) 4', 'D) 5'],
  'B) 3');

addQuestion(systems.id, 9,
  'For what value of k does this system have infinitely many solutions? 2x + ky = 6, x + 3y = 3',
  ['A) k = 3', 'B) k = 6', 'C) k = 2', 'D) k = 1'],
  'B) k = 6');

addQuestion(systems.id, 10,
  'Solve the system: x + 2y - z = 3, 2x - y + z = 1, x + y = 2. What is x?',
  ['A) x = 1', 'B) x = 2', 'C) x = 0', 'D) x = -1'],
  'A) x = 1');

// ============================================================
// TOPIC 5: Exponents & Polynomials
// ============================================================
const exponents = getOrCreateTopic(math.id, 'Exponents & Polynomials');

addQuestion(exponents.id, 1,
  'Simplify: x² · x³',
  ['A) x⁶', 'B) x⁵', 'C) 2x⁵', 'D) x⁸'],
  'B) x⁵');

addQuestion(exponents.id, 2,
  'Simplify: (x³)²',
  ['A) x⁵', 'B) x⁶', 'C) x⁹', 'D) 2x³'],
  'B) x⁶');

addQuestion(exponents.id, 2,
  'What is 3⁰?',
  ['A) 0', 'B) 3', 'C) 1', 'D) Undefined'],
  'C) 1');

addQuestion(exponents.id, 3,
  'Simplify: 2x³ · 3x²',
  ['A) 5x⁵', 'B) 6x⁵', 'C) 6x⁶', 'D) 5x⁶'],
  'B) 6x⁵');

addQuestion(exponents.id, 4,
  'Simplify: (2x²y)³',
  ['A) 6x⁶y³', 'B) 8x⁶y³', 'C) 8x⁵y³', 'D) 2x⁶y³'],
  'B) 8x⁶y³');

addQuestion(exponents.id, 5,
  'Expand: (x + 3)(x + 5)',
  ['A) x² + 8x + 15', 'B) x² + 15x + 8', 'C) x² + 8x + 8', 'D) x² + 2x + 15'],
  'A) x² + 8x + 15');

addQuestion(exponents.id, 5,
  'Expand: (x - 2)(x + 2)',
  ['A) x² - 4', 'B) x² + 4', 'C) x² - 2x + 4', 'D) x² - 4x + 4'],
  'A) x² - 4');

addQuestion(exponents.id, 6,
  'Expand: (2x - 3)²',
  ['A) 4x² - 9', 'B) 4x² - 6x + 9', 'C) 4x² - 12x + 9', 'D) 2x² - 12x + 9'],
  'C) 4x² - 12x + 9');

addQuestion(exponents.id, 7,
  'Simplify: (x⁴y⁻²) / (x²y³)',
  ['A) x²y⁻⁵', 'B) x²y⁵', 'C) x⁶y', 'D) x²/y⁵'],
  'D) x²/y⁵');

addQuestion(exponents.id, 8,
  'Expand: (x + 1)(x² - x + 1)',
  ['A) x³ + 1', 'B) x³ - 1', 'C) x³ + x² - x + 1', 'D) x³ - x + 1'],
  'A) x³ + 1');

addQuestion(exponents.id, 9,
  'Simplify: (3x²y⁻¹)² · (2x⁻¹y³)',
  ['A) 18x³y', 'B) 18x³y⁵', 'C) 6x³y', 'D) 18x⁵y'],
  'A) 18x³y');

addQuestion(exponents.id, 10,
  'If x^a · x^b = x^10 and (x^a)^b = x^21, what are a and b?',
  ['A) a = 3, b = 7', 'B) a = 7, b = 3', 'C) a = 5, b = 5', 'D) Both A and B'],
  'D) Both A and B');

// ============================================================
// TOPIC 6: Factoring
// ============================================================
const factoring = getOrCreateTopic(math.id, 'Factoring');

addQuestion(factoring.id, 2,
  'Factor: 6x + 12',
  ['A) 6(x + 2)', 'B) 3(2x + 4)', 'C) 2(3x + 6)', 'D) 6(x + 12)'],
  'A) 6(x + 2)');

addQuestion(factoring.id, 3,
  'Factor: x² + 5x + 6',
  ['A) (x + 1)(x + 6)', 'B) (x + 2)(x + 3)', 'C) (x + 3)(x + 3)', 'D) (x - 2)(x - 3)'],
  'B) (x + 2)(x + 3)');

addQuestion(factoring.id, 3,
  'Factor: x² - 9',
  ['A) (x - 3)(x + 3)', 'B) (x - 3)²', 'C) (x - 9)(x + 1)', 'D) (x + 3)²'],
  'A) (x - 3)(x + 3)');

addQuestion(factoring.id, 4,
  'Factor: x² - 5x + 6',
  ['A) (x - 1)(x - 6)', 'B) (x - 2)(x - 3)', 'C) (x + 2)(x + 3)', 'D) (x - 2)(x + 3)'],
  'B) (x - 2)(x - 3)');

addQuestion(factoring.id, 5,
  'Factor: x² + 2x - 15',
  ['A) (x + 5)(x - 3)', 'B) (x - 5)(x + 3)', 'C) (x + 15)(x - 1)', 'D) (x + 1)(x - 15)'],
  'A) (x + 5)(x - 3)');

addQuestion(factoring.id, 6,
  'Factor: 2x² + 7x + 3',
  ['A) (2x + 3)(x + 1)', 'B) (2x + 1)(x + 3)', 'C) (x + 3)(2x + 1)', 'D) Both B and C'],
  'D) Both B and C');

addQuestion(factoring.id, 7,
  'Factor completely: 3x² - 12',
  ['A) 3(x² - 4)', 'B) 3(x - 2)(x + 2)', 'C) (3x - 6)(x + 2)', 'D) 3(x - 4)(x + 1)'],
  'B) 3(x - 2)(x + 2)');

addQuestion(factoring.id, 7,
  'Factor: x² - 6x + 9',
  ['A) (x - 3)²', 'B) (x + 3)²', 'C) (x - 9)(x + 1)', 'D) (x - 3)(x + 3)'],
  'A) (x - 3)²');

addQuestion(factoring.id, 8,
  'Factor: 6x² + 11x - 10',
  ['A) (2x + 5)(3x - 2)', 'B) (3x + 5)(2x - 2)', 'C) (6x - 5)(x + 2)', 'D) (2x - 5)(3x + 2)'],
  'A) (2x + 5)(3x - 2)');

addQuestion(factoring.id, 9,
  'Factor: x³ - 8',
  ['A) (x - 2)(x² + 2x + 4)', 'B) (x - 2)(x² - 2x + 4)', 'C) (x - 2)(x + 2)²', 'D) (x - 8)(x² + 1)'],
  'A) (x - 2)(x² + 2x + 4)');

addQuestion(factoring.id, 10,
  'Factor completely: 2x⁴ - 32',
  ['A) 2(x² - 4)(x² + 4)', 'B) 2(x - 2)(x + 2)(x² + 4)', 'C) (2x² - 8)(x² + 4)', 'D) Both A and B are correct but B is fully factored'],
  'D) Both A and B are correct but B is fully factored');

// ============================================================
// TOPIC 7: Quadratic Equations
// ============================================================
const quadratics = getOrCreateTopic(math.id, 'Quadratic Equations');

addQuestion(quadratics.id, 2,
  'What is the shape of the graph of y = x²?',
  ['A) Straight line', 'B) Parabola', 'C) Circle', 'D) Hyperbola'],
  'B) Parabola');

addQuestion(quadratics.id, 3,
  'Solve: x² = 25',
  ['A) x = 5', 'B) x = -5', 'C) x = 5 or x = -5', 'D) x = 12.5'],
  'C) x = 5 or x = -5');

addQuestion(quadratics.id, 4,
  'Solve: x² + 3x = 0',
  ['A) x = 0 or x = -3', 'B) x = 0 or x = 3', 'C) x = 3', 'D) x = -3'],
  'A) x = 0 or x = -3');

addQuestion(quadratics.id, 4,
  'What is the vertex of y = x² - 4x + 3?',
  ['A) (2, -1)', 'B) (4, 3)', 'C) (-2, 15)', 'D) (1, 0)'],
  'A) (2, -1)');

addQuestion(quadratics.id, 5,
  'Solve: x² - 5x + 6 = 0',
  ['A) x = 1, x = 6', 'B) x = 2, x = 3', 'C) x = -2, x = -3', 'D) x = -1, x = 6'],
  'B) x = 2, x = 3');

addQuestion(quadratics.id, 6,
  'Solve: x² + 4x - 5 = 0',
  ['A) x = 1, x = -5', 'B) x = -1, x = 5', 'C) x = 5, x = -1', 'D) x = 1, x = 5'],
  'A) x = 1, x = -5');

addQuestion(quadratics.id, 6,
  'The discriminant of 2x² - 3x + 1 = 0 is:',
  ['A) 1', 'B) -1', 'C) 17', 'D) 9'],
  'A) 1');

addQuestion(quadratics.id, 7,
  'Use the quadratic formula to solve: x² - 6x + 7 = 0',
  ['A) x = 3 ± √2', 'B) x = 6 ± √2', 'C) x = 3 ± √7', 'D) x = -3 ± √2'],
  'A) x = 3 ± √2');

addQuestion(quadratics.id, 8,
  'A ball is thrown upward with height h(t) = -16t² + 48t + 4. When does it reach maximum height?',
  ['A) t = 0.5 sec', 'B) t = 1.5 sec', 'C) t = 3 sec', 'D) t = 48 sec'],
  'B) t = 1.5 sec');

addQuestion(quadratics.id, 9,
  'For what values of k does x² + kx + 9 = 0 have exactly one real solution?',
  ['A) k = 6 only', 'B) k = -6 only', 'C) k = 6 or k = -6', 'D) k = 3 or k = -3'],
  'C) k = 6 or k = -6');

addQuestion(quadratics.id, 10,
  'If the roots of 2x² + bx + c = 0 are 3 and -1/2, what are b and c?',
  ['A) b = -5, c = -3', 'B) b = 5, c = -3', 'C) b = -5, c = 3', 'D) b = -5, c = -3'],
  'A) b = -5, c = -3');

// ============================================================
// TOPIC 8: Functions & Relations
// ============================================================
const functions = getOrCreateTopic(math.id, 'Functions & Relations');

addQuestion(functions.id, 1,
  'If f(x) = x + 2, what is f(3)?',
  ['A) 2', 'B) 3', 'C) 5', 'D) 6'],
  'C) 5');

addQuestion(functions.id, 2,
  'If f(x) = 2x - 1, what is f(0)?',
  ['A) 0', 'B) -1', 'C) 1', 'D) 2'],
  'B) -1');

addQuestion(functions.id, 3,
  'Which set of ordered pairs is NOT a function? {(1,2), (3,4), (1,5), (6,7)}',
  ['A) It IS a function', 'B) It is NOT a function because 1 maps to two values', 'C) It is NOT a function because the outputs repeat', 'D) It is NOT a function because it has 4 pairs'],
  'B) It is NOT a function because 1 maps to two values');

addQuestion(functions.id, 4,
  'What is the domain of f(x) = 1/(x - 3)?',
  ['A) All real numbers', 'B) All real numbers except 3', 'C) All real numbers except -3', 'D) x > 3'],
  'B) All real numbers except 3');

addQuestion(functions.id, 5,
  'If f(x) = x² + 1 and g(x) = 2x, what is f(g(2))?',
  ['A) 9', 'B) 10', 'C) 17', 'D) 5'],
  'C) 17');

addQuestion(functions.id, 6,
  'If f(x) = 3x + 2, what is f⁻¹(x)?',
  ['A) (x - 2)/3', 'B) (x + 2)/3', 'C) 3x - 2', 'D) x/3 + 2'],
  'A) (x - 2)/3');

addQuestion(functions.id, 7,
  'What is the range of f(x) = x² for all real x?',
  ['A) All real numbers', 'B) y ≥ 0', 'C) y > 0', 'D) y ≤ 0'],
  'B) y ≥ 0');

addQuestion(functions.id, 8,
  'If f(x) = x² - 4x + 3, for what values of x is f(x) = 0?',
  ['A) x = 1, x = 3', 'B) x = -1, x = -3', 'C) x = 4, x = 3', 'D) x = 2 ± 1'],
  'A) x = 1, x = 3');

addQuestion(functions.id, 9,
  'If f(x) = 2x + 1 and g(x) = x², what is (g ∘ f)(x)?',
  ['A) 2x² + 1', 'B) 4x² + 4x + 1', 'C) (2x + 1)²', 'D) Both B and C'],
  'D) Both B and C');

addQuestion(functions.id, 10,
  'A function f satisfies f(f(x)) = x for all x. If f(1) = 3, what is f(3)?',
  ['A) 1', 'B) 3', 'C) 9', 'D) Cannot be determined'],
  'A) 1');

// ============================================================
const totalQuestions = db.prepare('SELECT COUNT(*) as count FROM questions').get().count;
const totalTopics = db.prepare('SELECT COUNT(*) as count FROM topics').get().count;
console.log(`Seeded successfully!`);
console.log(`Total topics: ${totalTopics}`);
console.log(`Total questions: ${totalQuestions}`);
