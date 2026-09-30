export const LANGUAGES = ['javascript', 'typescript', 'python', 'csharp', 'java', 'cpp', 'html', 'css', 'sql', 'php'];
export const TASKS = ['analyze', 'explain', 'improve', 'fix'];
export const MAX_CODE = 20_000;

const bad = (res) => res.status(400).json({ error: 'invalid_input' });

function checkCode(body) {
  return typeof body?.code === 'string' && body.code.trim() && body.code.length <= MAX_CODE && LANGUAGES.includes(body.language);
}

export const validateAnalyze = (req, res, next) =>
  checkCode(req.body) && TASKS.includes(req.body.task) ? next() : bad(res);

export function validateChat(req, res, next) {
  const m = req.body?.messages;
  const ok = checkCode(req.body) && Array.isArray(m) && m.length > 0 && m.length <= 20 &&
    m.every((x) => ['user', 'assistant'].includes(x?.role) && typeof x.content === 'string' && x.content.length <= 2000) &&
    m[m.length - 1].role === 'user';
  return ok ? next() : bad(res);
}
