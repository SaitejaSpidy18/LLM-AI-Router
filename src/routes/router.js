const express = require('express');
const router = express.Router();
const { classify_intent, route_and_respond } = require('../router');
// POST /local -> classify then respond
router.post('/local', async (req, res) => {
  try {
    let { message } = req.body || {};
    // Manual override: @code, @data, @writing, @career
    let manualIntent = null;
    if (typeof message === 'string') {
      const match = message.match(/^@(code|data|writing|career)\s+(.*)$/i);
      if (match) {
        manualIntent = match[1].toLowerCase();
        message = match[2];
      }
    }
    let intentObj;
    if (manualIntent) {
      intentObj = { intent: manualIntent, confidence: 1.0 };
    } else {
      intentObj = await classify_intent(message || '');
    }
    const finalResponse = await route_and_respond(message || '', intentObj);
    res.json({
      intent: intentObj.intent,
      confidence: intentObj.confidence,
      final_response: finalResponse
    });
  } catch (err) {
    console.error('Error in /local handler:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});
module.exports = router;
