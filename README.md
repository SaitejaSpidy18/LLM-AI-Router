# LLM-AI-Router
A Node.js service that classifies user intent and routes to specialized AI personas (code, data, writing, career) using OpenAI.
## Requirements
- Node.js 18+ and npm
- Docker & Docker Compose (for containerized run)
- OpenAI API key
## Setup (local)
1. Install dependencies:
   \\\ash
   npm install
   \\\
2. Create \.env\ from the example:
   \\\ash
   cp .env.example .env
   \\\
   Edit \.env\ and set:
   - OPENAI_API_KEY
   - (optional) OPENAI_MODEL_CLASSIFIER, OPENAI_MODEL_EXPERT, CONFIDENCE_THRESHOLD
3. Start the server:
   \\\ash
   node src/index.js
   \\\
4. In another terminal, send a test request:
   \\\ash
   curl -X POST http://localhost:3000/local \\
     -H \"Content-Type: application/json\" \\
     -d '{\"message\":\"how do i sort a list of objects in python?\"}'
   \\\
   You should receive JSON with \intent\, \confidence\, and \inal_response\.
5. Check logs:
   \\\ash
   cat logs/route_log.jsonl
   \\\
   Each line is a JSON object with intent, confidence, user_message, and final_response.
## Docker
1. Build and run with Docker Compose:
   \\\ash
   docker compose up --build
   \\\
2. Test as before:
   \\\ash
   curl -X POST http://localhost:3000/local \\
     -H \"Content-Type: application/json\" \\
     -d '{\"message\":\"how do i sort a list of objects in python?\"}'
   \\\
3. Logs are written to \logs/route_log.jsonl\ on the host.
## Notes
- \classify_intent\ calls a small model and returns structured JSON.
- \oute_and_respond\ picks a persona prompt and calls a larger model.
- If intent is \unclear\ or confidence < threshold, the service responds with a clarifying question.
