const baseUrl = process.env.AI_SERVICE_URL || 'http://localhost:8000';

export async function askAgent(mode, topic) {
  let response;
  try {
    response = await fetch(`${baseUrl}/${mode}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic }),
      signal: AbortSignal.timeout(90000),
    });
  } catch {
    const error = new Error('Could not reach the AI service. Is it running?');
    error.status = 502;
    throw error;
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.detail || 'The AI request failed. Please try again.');
    error.status = response.status;
    throw error;
  }
  return data;
}
