import asyncio
import unittest
from types import SimpleNamespace
from unittest.mock import AsyncMock, patch

from fastapi.testclient import TestClient

from main import app, run_agent
from study_assistant.agent import root_agent


class StudyApiTests(unittest.TestCase):
    def setUp(self):
        self.client = TestClient(app)

    def test_explain_workflow(self):
        with patch("main.run_agent", new_callable=AsyncMock, return_value="Plants turn sunlight into food.") as agent:
            response = self.client.post("/explain", json={"topic": "photosynthesis"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["explanation"], "Plants turn sunlight into food.")
        agent.assert_awaited_once_with("EXPLAIN", "photosynthesis")

    def test_quiz_workflow(self):
        question = '{"question":"What do plants use?","options":["Sunlight","Sand","Plastic","Glass"],"correctAnswer":0,"explanation":"Sunlight provides energy."}'
        payload = '{"questions":[' + ','.join([question] * 3) + ']}'
        with patch("main.run_agent", new_callable=AsyncMock, return_value=payload) as agent:
            response = self.client.post("/quiz", json={"topic": "photosynthesis"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()["questions"]), 3)
        agent.assert_awaited_once_with("QUIZ", "photosynthesis")

    def test_rejects_invalid_quiz(self):
        with patch("main.run_agent", new_callable=AsyncMock, return_value='{"questions":[]}'):
            response = self.client.post("/quiz", json={"topic": "plants"})
        self.assertEqual(response.status_code, 502)

    def test_root_has_two_native_sub_agents(self):
        self.assertEqual({agent.name for agent in root_agent.sub_agents}, {"teacher_agent", "quiz_agent"})

    def test_runner_returns_specialist_response(self):
        async def events(**_kwargs):
            yield SimpleNamespace(author="study_mate", content=None)
            yield SimpleNamespace(author="teacher_agent", content=SimpleNamespace(parts=[SimpleNamespace(text="A clear answer.")]))

        with patch.dict("main.os.environ", {"GROQ_API_KEY": "test-key"}), \
             patch("main.runner.run_async", side_effect=events), \
             patch("main.session_service.create_session", new_callable=AsyncMock), \
             patch("main.session_service.delete_session", new_callable=AsyncMock):
            answer = asyncio.run(run_agent("EXPLAIN", "plants"))
        self.assertEqual(answer, "A clear answer.")


if __name__ == "__main__":
    unittest.main()
