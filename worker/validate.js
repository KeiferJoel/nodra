export const LANGUAGES = ['javascript', 'typescript', 'python', 'csharp', 'java', 'cpp', 'html', 'css', 'sql', 'php'];
export const TASKS = ['analyze', 'explain', 'improve', 'fix'];
export const MAX_CODE = 20_000;

const okCode = (b) =>
  typeof b?.code === 'string' && b.code.trim() !== '' && b.code.length <= MAX_CODE && LANGUAGES.includes(b.language);

export const validAnalyze = (b) => okCode(b) && TASKS.includes(b.task);

export const validChat = (b) =>
  okCode(b) && Array.isArray(b.messages) && b.messages.length > 0 && b.messages.length <= 20 &&
  b.messages.every((m) => ['user', 'assistant'].includes(m?.role) && typeof m.content === 'string' && m.content.length <= 2000) &&
  b.messages.at(-1).role === 'user';
