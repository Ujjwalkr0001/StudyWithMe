"""Small HTTP wrapper around the ADK runner."""

import json
import os
import uuid

from dotenv import load_dotenv

load_dotenv()

from fastapi import FastAPI, HTTPException  # noqa: E402
from pydantic import BaseModel, Field  # noqa: E402
from google.adk.runners import Runner  # noqa: E402
from google.adk.sessions import InMemorySessionService  # noqa: E402
from google.genai import types  # noqa: E402

from study_assistant.agent import root_agent  # noqa: E402


app = FastAPI(title="StudyMate AI Service")
APP_NAME = "study_mate"
USER_ID = "study_mate_web"
session_service = InMemorySessionService()
runner = Runner(agent=root_agent, app_name=APP_NAME, session_service=session_service)


class StudyRequest(BaseModel):
    topic: str = Field(min_length=1, max_length=500)


def parse_quiz(raw: str) -> dict:
    """Validate model output before exposing it to the UI."""
    cleaned = raw.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.split("\n", 1)[-1].rsplit("```", 1)[0].strip()
    try:
        quiz = json.loads(cleaned)
        questions = quiz["questions"]
        if len(questions) != 3:
            raise ValueError("Quiz must have three questions")
        for item in questions:
            if not isinstance(item["question"], str) or not item["question"].strip():
                raise ValueError("Invalid question")
            if not isinstance(item["options"], list) or len(item["options"]) != 4:
                raise ValueError("Invalid options")
            if any(not isinstance(option, str) or not option.strip() for option in item["options"]):
                raise ValueError("Empty option")
            if len({option.strip().casefold() for option in item["options"]}) != 4:
                raise ValueError("Duplicate options")
            if type(item["correctAnswer"]) is not int or item["correctAnswer"] not in range(4):
                raise ValueError("Invalid answer index")
            if not isinstance(item["explanation"], str) or not item["explanation"].strip():
                raise ValueError("Invalid explanation")
        return {"questions": questions}
    except (ValueError, KeyError, TypeError, json.JSONDecodeError) as exc:
        raise HTTPException(status_code=502, detail="The AI returned an invalid quiz. Please try again.") from exc


async def run_agent(mode: str, topic: str) -> str:
    if not os.getenv("GROQ_API_KEY"):
        raise HTTPException(status_code=503, detail="Groq API key is not configured.")

    session_id = str(uuid.uuid4())
    await session_service.create_session(app_name=APP_NAME, user_id=USER_ID, session_id=session_id)
    message = types.Content(role="user", parts=[types.Part(text=f"{mode}: {topic}")])
    answer = ""
    specialist = "teacher_agent" if mode == "EXPLAIN" else "quiz_agent"
    delegated = False
    try:
        async for event in runner.run_async(user_id=USER_ID, session_id=session_id, new_message=message):
            if event.author == specialist:
                delegated = True
            if event.author == specialist and event.content and event.content.parts:
                parts = [part.text for part in event.content.parts if part.text]
                if parts:
                    answer = "\n".join(parts)
        if not delegated or not answer.strip():
            raise HTTPException(status_code=502, detail="The AI could not complete the request. Please try again.")
        return answer.strip()
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail="The AI service is unavailable. Please try again.") from exc
    finally:
        await session_service.delete_session(app_name=APP_NAME, user_id=USER_ID, session_id=session_id)


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/explain")
async def explain(request: StudyRequest):
    return {"explanation": await run_agent("EXPLAIN", request.topic.strip())}


@app.post("/quiz")
async def quiz(request: StudyRequest):
    return parse_quiz(await run_agent("QUIZ", request.topic.strip()))
