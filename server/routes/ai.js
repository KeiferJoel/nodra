import { Router } from 'express';
import { validateAnalyze, validateChat } from '../middleware/validate.js';
import { runTask, chat } from '../services/aiService.js';

const router = Router();
const fail = (res) => res.status(500).json({ error: 'ai_failed' });

router.post('/analyze', validateAnalyze, async (req, res) => {
  try {
    const { code, language, task } = req.body;
    res.json(await runTask({ code, language, task }));
  } catch (e) {
    console.error('analyze failed:', e.message);
    fail(res);
  }
});

router.post('/chat', validateChat, async (req, res) => {
  try {
    const { code, language, messages } = req.body;
    res.json({ reply: await chat({ code, language, messages }) });
  } catch (e) {
    console.error('chat failed:', e.message);
    fail(res);
  }
});

export default router;
