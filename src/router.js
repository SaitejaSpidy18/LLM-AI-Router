const fs = require('fs');
const path = require('path');
const { OpenAI } = require('openai');
require('dotenv').config();
const { EXPERT_PROMPTS, CLASSIFIER_PROMPT } = require('./prompts');
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
// JSONL log path
const logPath = path.join(__dirname, '..', 'logs', 'route_log.jsonl');
/**
 * Safely parse JSON coming from the LLM.
 */
function safeParseJSON(text) {
  try {
    return JSON.parse(text);
  } catch (err) {
    return { intent: 'unclear', confidence: 0.0 };
  }
}
/**
 * classify_intent(message: string) -> { intent, confidence }
 */
async function classify_intent(message) {
  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL_CLASSIFIER || 'gpt-4.1-mini',
      messages: [
        { role: 'system', content: CLASSIFIER_PROMPT },
        { role: 'user', content: message }
      ],
      temperature: 0
    });
    const raw = completion.choices[0]?.message?.content?.trim() || '';
    const parsed = safeParseJSON(raw);
    if (
      typeof parsed.intent === 'string' &&
      typeof parsed.confidence === 'number'
    ) {
      return parsed;
    }
    return { intent: 'unclear', confidence: 0.0 };
  } catch (err) {
    console.error('Error in classify_intent:', err);
    return { intent: 'unclear', confidence: 0.0 };
  }
}
/**
 * route_and_respond(message: string, intentObj: { intent, confidence }) -> string
 */
async function route_and_respond(message, intentObj) {
  const intent = intentObj.intent || 'unclear';
  const confidence = intentObj.confidence ?? 0.0;
  let finalResponse;
  // Confidence threshold
  const threshold = Number(process.env.CONFIDENCE_THRESHOLD || 0.7);
  const effectiveIntent =
    intent === 'unclear' || confidence < threshold ? 'unclear' : intent;
  try {
    if (effectiveIntent === 'unclear') {
      const clarification = 'I am not sure what kind of help you need. Are you asking for help with coding, data analysis, writing, or career advice?';
      finalResponse = clarification;
    } else {
      const systemPrompt = EXPERT_PROMPTS[effectiveIntent] || EXPERT_PROMPTS.unclear;
      const completion = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL_EXPERT || 'gpt-4.1',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: message }
        ]
      });
      finalResponse = completion.choices[0]?.message?.content?.trim() ||
        'I was unable to generate a response.';
    }
  } catch (err) {
    console.error('Error in route_and_respond:', err);
    finalResponse = 'I ran into an error generating a response. Please try again in a moment.';
  }
  // Log entry
  const logEntry = {
    timestamp: new Date().toISOString(),
    intent,
    confidence,
    user_message: message,
    final_response: finalResponse
  };
  try {
    fs.appendFileSync(logPath, JSON.stringify(logEntry) + '\n', { encoding: 'utf8' });
  } catch (err) {
    console.error('Failed to write log:', err);
  }
  return finalResponse;
}
module.exports = { classify_intent, route_and_respond };
