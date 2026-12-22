import { useState } from 'react';
import MonacoEditor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/editor/editor.worker?worker';
import { LANGUAGES, MAX_CODE } from '../hooks/useNodra.js';
import { Logo, ThemeToggle } from './Header.jsx';

self.MonacoEnvironment = { getWorker: () => new editorWorker() };
loader.config({ monaco });

const ACTIONS = [['analyze', 'Analyze', 'Find bugs'], ['explain', 'Explain', 'What it does'], ['improve', 'Improve', 'Cleaner code'], ['fix', 'Fix', 'Corrected version']];

export default function Editor({ n, theme, onToggleTheme }) {
  const [copied, setCopied] = useState(false);
  const busy = n.status === 'loading';
  const tooLong = n.code.length > MAX_CODE;
  const chosen = ACTIONS.find((a) => a[0] === n.selected);
  const canSend = Boolean(n.selected) && n.canRun;

  const copy = async () => {
    await navigator.clipboard.writeText(n.code);
    setCopied(true); setTimeout(() => setCopied(false), 1200);
  };
  const small = 'rounded px-2 py-1 text-xs text-neutral-600 hover:bg-neutral-100 hover:text-black disabled:opacity-40';

  return (
    <section className="fixed left-3 top-3 bottom-3 z-20 flex w-[min(420px,calc(100%-1.5rem))] flex-col gap-2.5 rounded-2xl border border-neutral-200 bg-white p-4 max-md:inset-x-2 max-md:bottom-[calc(0.5rem+env(safe-area-inset-bottom,0px))] max-md:top-[calc(56.25vw+0.5rem)] max-md:w-auto">
      <div className="flex items-center justify-between">
        <Logo className="text-xl" />
        <ThemeToggle theme={theme} onToggle={onToggleTheme} />
      </div>

      <div className="flex items-center justify-between gap-2">
        <select aria-label="Language" value={n.language} onChange={(e) => n.setLanguage(e.target.value)}
          className="rounded border border-neutral-300 bg-white px-2 py-1 text-sm">
          {LANGUAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <div className="flex gap-1">
          <button className={small} onClick={copy} disabled={!n.code}>{copied ? 'Copied' : 'Copy'}</button>
          <button className={small} onClick={n.clear} disabled={!n.code}>Clear</button>
        </div>
      </div>

      <div className="relative min-h-[110px] flex-1 overflow-hidden rounded-lg border border-neutral-200">
        <MonacoEditor
          language={n.language} value={n.code} onChange={(v) => n.setCode(v || '')} theme={theme === 'dark' ? 'vs-dark' : 'vs'}
          options={{ minimap: { enabled: false }, fontSize: 13, fontFamily: 'JetBrains Mono, ui-monospace, Menlo, Consolas, monospace',
            lineNumbers: 'on', tabSize: 2, scrollBeyondLastLine: false, automaticLayout: true, padding: { top: 10 }, wordWrap: 'on' }}
        />
        {!n.code && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/90 p-3 text-center">
            <p className="text-neutral-900">Paste your code here.</p>
            <p className="text-neutral-500">Let Nodra take a look.</p>
            <p className="mt-3 font-mono text-[11px] text-neutral-400">JavaScript · Python · C# · Java · C++ · SQL · HTML · CSS</p>
          </div>
        )}
      </div>

      <div role="radiogroup" aria-label="Task" className="grid grid-cols-2 gap-1.5">
        {ACTIONS.map(([id, label, hint]) => {
          const on = n.selected === id;
          return (
            <button key={id} role="radio" aria-checked={on} disabled={busy} onClick={() => n.setSelected(id)}
              className={`rounded-lg border px-3 py-1.5 text-left text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${on ? 'border-accent bg-neutral-100' : 'border-neutral-300 hover:border-black'}`}>
              {label}<span className="block text-xs font-normal text-neutral-500">{hint}</span>
            </button>
          );
        })}
      </div>

      <button onClick={n.send} disabled={!canSend}
        className="rounded-lg bg-accent px-4 py-2.5 text-sm font-semibold text-[#fff] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
        {busy ? 'Nodra is working…' : chosen ? `Send to Nodra · ${chosen[1]}` : 'Choose a task, then send'}
      </button>

      <p className="text-[11px] leading-snug text-neutral-500">
        {tooLong
          ? <span className="text-accent">Code is too long. The limit is {MAX_CODE.toLocaleString()} characters.</span>
          : 'Your code isn’t stored. It’s sent to Google Gemini for processing. © 2026 Nodra'}
      </p>
    </section>
  );
}
