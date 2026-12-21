import { askAgent } from '../services/aiService.js';

export function study(mode) {
  return async (req, res, next) => {
    const topic = req.body?.topic;
    if (typeof topic !== 'string' || !topic.trim() || topic.length > 500) {
      return res.status(400).json({ error: 'Enter a topic or question (up to 500 characters).' });
    }
    try {
      res.json(await askAgent(mode, topic.trim()));
    } catch (error) {
      next(error);
    }
  };
}
