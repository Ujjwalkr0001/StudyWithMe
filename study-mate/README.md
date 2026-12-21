# StudyMate

A small study assistant with React, Express, and a Python Google ADK service. ADK uses LiteLLM to call a Groq-hosted model. The ADK root agent delegates explanations to a Teacher Agent and quizzes to a Quiz Agent. MongoDB is omitted because this version does not save chat history.

## Requirements

- Node.js 20.19+ (or 22.12+)
- Python 3.11+
- A Groq API key from [Groq Console](https://console.groq.com/keys)

## Install and run

Open three terminals from the `study-mate` folder.

**Terminal 1 — AI service**

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
```

Edit `ai-service/.env` and replace `your_groq_api_key_here` with your key. Then start:

```powershell
python -m uvicorn main:app --reload --port 8000
```

On macOS/Linux, activate the environment with `source .venv/bin/activate` and copy the environment file with `cp .env.example .env`.

**Terminal 2 — Express backend**

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

**Terminal 3 — React frontend**

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL shown by Vite (normally `http://localhost:5173`). Enter a topic and choose **Explain Topic** or **Generate Quiz**. All requests go from React to Express (`/api/study/*`) and then to the Python ADK service. The Groq key stays in the Python service.

## API

Send `{ "topic": "photosynthesis" }` to either endpoint:

- `POST http://localhost:5000/api/study/explain` → `{ "explanation": "..." }`
- `POST http://localhost:5000/api/study/quiz` → `{ "questions": [{ "question": "...", "options": ["...", "...", "...", "..."], "correctAnswer": 0, "explanation": "..." }] }`

`correctAnswer` is the index (0–3) of the right option. The quiz contains exactly three questions. `GET /health` is available on ports 5000 and 8000.

## Checks

```powershell
cd frontend; npm run build
cd ../backend; npm test
cd ../ai-service; .\.venv\Scripts\python.exe -m unittest discover -s tests
```

Live AI responses require a valid Groq API key. The automated tests use a stubbed agent response so they can check both HTTP workflows without spending API quota.
