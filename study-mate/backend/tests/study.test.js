import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

const quiz = { questions: Array.from({ length: 3 }, (_, index) => ({
  question: `Question ${index + 1}`,
  options: ['A', 'B', 'C', 'D'],
  correctAnswer: 0,
  explanation: 'A is correct.',
})) };

test('Express forwards both study workflows to the AI service', async () => {
  const seen = [];
  const ai = createServer(async (req, res) => {
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    seen.push({ path: req.url, body: JSON.parse(Buffer.concat(chunks).toString()) });
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(req.url === '/explain' ? { explanation: 'A simple explanation.' } : quiz));
  });
  await new Promise(resolve => ai.listen(0, '127.0.0.1', resolve));
  process.env.AI_SERVICE_URL = `http://127.0.0.1:${ai.address().port}`;
  const { app } = await import('../app.js');
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    const post = path => fetch(`${base}/api/study/${path}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: 'photosynthesis' }),
    });
    const explain = await post('explain');
    assert.equal(explain.status, 200);
    assert.equal((await explain.json()).explanation, 'A simple explanation.');
    const result = await post('quiz');
    assert.equal(result.status, 200);
    assert.equal((await result.json()).questions.length, 3);
    assert.deepEqual(seen.map(item => item.path), ['/explain', '/quiz']);
    assert.deepEqual(seen.map(item => item.body.topic), ['photosynthesis', 'photosynthesis']);
    const invalid = await fetch(`${base}/api/study/explain`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ topic: '' }),
    });
    assert.equal(invalid.status, 400);
  } finally {
    server.close();
    ai.close();
  }
});
