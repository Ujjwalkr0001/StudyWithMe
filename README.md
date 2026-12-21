# StudyWithMe

StudyWithMe is a study assistant that explains topics and generates three-question quizzes. The app has a React frontend, an Express API, and a Python AI service built with Google ADK. The AI service uses LiteLLM to call a Groq-hosted model.

## Project layout

| Folder | Purpose |
| --- | --- |
| `study-mate/frontend` | React and Vite interface |
| `study-mate/backend` | Express API and request handling |
| `study-mate/ai-service` | FastAPI service and teaching/quiz agents |

## Requirements

- Node.js 20.19+ or 22.12+
- Python 3.11+
- A [Groq API key](https://console.groq.com/keys)

## Run locally

From the `study-mate` folder, use three terminals:

**AI service**

```powershell
cd ai-service
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
# Add your Groq API key to .env, then start the service:
python -m uvicorn main:app --reload --port 8000
```

**Backend**

```powershell
cd backend
npm install
Copy-Item .env.example .env
npm run dev
```

**Frontend**

```powershell
cd frontend
npm install
npm run dev
```

Open the URL shown by Vite, usually `http://localhost:5173`. The frontend sends requests through the backend to the AI service.

## Keep the API key private

Set `GROQ_API_KEY` in `study-mate/ai-service/.env` only. The `.env` file, dependency folders, and build output are excluded from Git. The committed `.env.example` files contain placeholders and safe local defaults. Never put the API key in frontend code or commit it to GitHub.

For API endpoints, testing commands, and more setup details, see the [StudyMate guide](study-mate/README.md).
