import { useState } from 'react';
import { runAction, askQuestion } from '../services/api.js';

export const LANGUAGES = [
  ['javascript', 'JavaScript'], ['typescript', 'TypeScript'], ['python', 'Python'], ['csharp', 'C#'],
  ['java', 'Java'], ['cpp', 'C++'], ['html', 'HTML'], ['css', 'CSS'], ['sql', 'SQL'], ['php', 'PHP'],
];
export const MAX_CODE = 20000;

export function useNodra() {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [task, setTask] = useState(null);
  const [selected, setSelected] = useState(null); // chosen action; nothing runs until Send
  const [status, setStatus] = useState('idle'); // idle | loading | done | error
  const [result, setResult] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatBusy, setChatBusy] = useState(false);

  const canRun = code.trim().length > 0 && code.length <= MAX_CODE && status !== 'loading';

  async function run(nextTask) {
    if (!canRun) return;
    setTask(nextTask); setStatus('loading'); setMessages([]);
    try {
      setResult(await runAction({ code, language, task: nextTask }));
      setStatus('done');
    } catch {
      setStatus('error');
    }
  }

  async function ask(question) {
    const next = [...messages, { role: 'user', content: question }];
    setMessages(next); setChatBusy(true);
    try {
      const { reply } = await askQuestion({ code, language, messages: next.slice(-10).map(({ role, content }) => ({ role, content })) });
      setMessages([...next, { role: 'assistant', content: reply }]);
    } catch {
      setMessages([...next, { role: 'assistant', content: 'Nodra couldn\u2019t answer that. Please try again.', error: true }]);
    }
    setChatBusy(false);
  }

  return { code, setCode, language, setLanguage, task, status, result, messages, chatBusy, canRun, run, ask, selected, setSelected,
    send: () => selected && run(selected), dismiss: () => setStatus('idle'),
    clear: () => { setCode(''); setResult(null); setStatus('idle'); setMessages([]); } };
}
