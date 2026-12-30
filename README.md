# DebateMind - AI Debate Coach and Fallacy Detector

Pick a topic and a side. The AI argues against you, highlights logical fallacies and scores each round.

## Requirements
- Node.js 22.13 or newer (https://nodejs.org, choose the LTS version). Check with `node -v`.
- Google Chrome (needed for voice input).

## Run it
1. Unzip and open the `code` folder in VS Code (the folder that has this README or `package.json`).
2. Open a terminal (Terminal > New Terminal).
3. `npm install`
4. Copy `.env.example` to a new file named `.env` and paste your free Groq key after `GROQ_API_KEY=`.
5. `npm run dev`
6. Open http://localhost:5173

Without a key the app starts in **demo mode**: feedback comes from simple word rules, not AI.
After changing `.env`, stop with Ctrl+C and run `npm run dev` again.

## Other commands
- `npm test` - runs 11 automated tests
- `npm run build` then `npm start` - one server at http://localhost:5050

## Free APIs used
- Groq API (main AI, model `openai/gpt-oss-120b`): https://console.groq.com/keys
- Google Gemini API (optional backup): https://aistudio.google.com/apikey
- Web Speech API (built into the browser)

Free plans have daily limits. Model names change sometimes: you can edit them in `.env`.

## Folder guide
| Path | What it does |
| --- | --- |
| client/src/pages | Home, Debate, Result, History screens |
| client/src/components | Cards, argument box, highlights, score bars |
| client/src/hooks | Voice input and read aloud |
| client/src/api.js | All calls to the server |
| server/routes | Topic and debate endpoints |
| server/services | AI prompt, Groq, Gemini, demo mode, checking of replies |
| server/db.js | SQLite tables |
| server/tests | Automated tests |

## Common problems
- `node:sqlite` error: your Node.js is too old.
- "AI could not answer": check the key, internet and daily limit, or press "Use a sample reply".
- Port already in use: close the other terminal running the app.
- Reset history: stop the app and delete `server/debatemind.db`.
