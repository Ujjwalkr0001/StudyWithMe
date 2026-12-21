"""The root agent delegates to exactly two specialized ADK agents."""

import os

from google.adk.agents import Agent
from google.adk.models.lite_llm import LiteLlm


MODEL = LiteLlm(model=os.getenv("GROQ_MODEL", "groq/qwen/qwen3.8-27b"))

teacher_agent = Agent(
    name="teacher_agent",
    model=MODEL,
    description="Explains educational topics and answers beginner questions with examples.",
    instruction=(
        "You are a patient teacher for beginners. Answer the student's question in "
        "simple language. Use a short heading, a concise explanation, and one practical "
        "example. Use plain text with short paragraphs or bullets. Avoid jargon when possible. "
        "Return the explanation directly to the student."
    ),
)

quiz_agent = Agent(
    name="quiz_agent",
    model=MODEL,
    description="Creates a three-question multiple-choice quiz on an educational topic.",
    instruction=(
        "Create exactly 3 beginner-friendly multiple-choice questions about the requested "
        "topic. Return ONLY valid JSON, with no Markdown fences or introductory text, in "
        "this shape: {\"questions\":[{\"question\":\"...\",\"options\":[\"...\",\"...\",\"...\",\"...\"]," 
        "\"correctAnswer\":0,\"explanation\":\"...\"}]}. "
        "correctAnswer is the zero-based index of the correct option (0 to 3). "
        "Make the four options distinct. Give a short explanation for each correct answer. "
        "Return the JSON directly to the student."
    ),
)

root_agent = Agent(
    name="study_mate",
    model=MODEL,
    description="Routes StudyMate requests to its teaching or quiz specialist.",
    instruction=(
        "You are StudyMate's coordinator. Every user message starts with EXPLAIN or QUIZ. "
        "For EXPLAIN, transfer control to teacher_agent. For QUIZ, transfer control to "
        "quiz_agent. Always use ADK's agent transfer; do not create the content yourself. "
        "The specialist's response is the response to return."
    ),
    sub_agents=[teacher_agent, quiz_agent],
)
