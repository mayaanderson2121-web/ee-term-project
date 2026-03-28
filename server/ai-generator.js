// ============================================================
// AI QUESTION GENERATOR
// ============================================================
// Uses the Anthropic API (Claude) to generate test questions.
// Teachers specify topic and difficulty, Claude generates questions.

const Anthropic = require('@anthropic-ai/sdk');

// The API key is loaded from the ANTHROPIC_API_KEY environment variable.
// Set it before starting the server: export ANTHROPIC_API_KEY=your_key_here
let client = null;

function getClient() {
  if (!client) {
    if (!process.env.ANTHROPIC_API_KEY) {
      throw new Error(
        'ANTHROPIC_API_KEY environment variable is not set. ' +
        'Set it with: export ANTHROPIC_API_KEY=your_key_here'
      );
    }
    client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return client;
}

async function generateQuestion(subjectName, topicName, difficulty) {
  const anthropic = getClient();

  const prompt = `Generate a multiple-choice question for an educational test.

Subject: ${subjectName}
Topic: ${topicName}
Difficulty: ${difficulty}/10 (where 1 is very easy and 10 is extremely challenging)

Requirements:
- The question should be appropriate for the specified difficulty level
- Provide exactly 4 answer choices labeled A, B, C, D
- Exactly one answer must be correct
- The wrong answers should be plausible (common misconceptions or near-misses)
- Keep the question clear and unambiguous

Respond in this exact JSON format (no other text):
{
  "question_text": "The question goes here?",
  "choices": ["A) First choice", "B) Second choice", "C) Third choice", "D) Fourth choice"],
  "correct_answer": "A) First choice",
  "explanation": "Brief explanation of why this is correct"
}`;

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  });

  // Parse the response
  const responseText = message.content[0].text;

  // Try to extract JSON from the response
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse AI response as JSON');
  }

  const parsed = JSON.parse(jsonMatch[0]);

  return {
    question_text: parsed.question_text,
    choices: parsed.choices,
    correct_answer: parsed.correct_answer,
    explanation: parsed.explanation,
  };
}

module.exports = { generateQuestion };
