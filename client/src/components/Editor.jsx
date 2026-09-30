import { useState } from 'react';
import MonacoEditor, { loader } from '@monaco-editor/react';
import * as monaco from 'monaco-editor';
import editorWorker from 'monaco-editor/editor/editor.worker?worker';

self.MonacoEnvironment = { getWorker: () => new editorWorker() };
loader.config({ monaco });
import { LANGUAGES, MAX_CODE } from '../hooks/useNodra.js';

const ACTIONS = [['analyze', 'Analyze'], ['explain', 'Explain'], ['improve', 'Improve'], ['fix', 'Fix']];

export default function Editor({ n }) {
  const [copied, setCopied] = useState(false);
  const tooLong = n.code.length > MAX_CODE;

  const copy = async () => {
    await navigator.clipboard.writeText(n.code);
    setCopied(true); setTimeout(() => setCopied(false), 1200);
  };
  const btn = 'rounded px-2.5 py-1 text-xs text-neutral-600 hover:bg-neutral-100 hover:text-black disabled:opacity-40';

  return (
    <div className="flex flex-col overflow-hidden rounded-lg border border-neutral-200 lg:h-[640px]">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-200 bg-neutral-50 px-3 py-2">
        <select aria-label="Language" value={n.language} onChange={(e) => n.setLanguage(e.target.value)}
          className="rounded border border-neutral-300 bg-white px-2 py-1 text-sm">
          {LANGUAGES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <div className="flex gap-1">
          <button className={btn} onClick={copy} disabled={!n.code}>{copied ? 'Copied' : 'Copy'}</button>
          <button className={btn} onClick={n.clear} disabled={!n.code}>Clear</button>
        </div>
      </div>

      <div className="relative h-[380px] lg:h-auto lg:min-h-0 lg:flex-1">
        <MonacoEditor
          language={n.language} value={n.code} onChange={(v) => n.setCode(v || '')} theme="vs-dark"
          options={{ minimap: { enabled: false }, fontSize: 13, fontFamily: 'JetBrains Mono, ui-monospace, Menlo, Consolas, monospace',
            lineNumbers: 'on', tabSize: 2, scrollBeyondLastLine: false, automaticLayout: true, padding: { top: 12 }, wordWrap: 'on' }}
        />
        {!n.code && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center bg-white/90 text-center">
            <p className="text-neutral-900">Paste your code here.</p>
            <p className="text-neutral-500">Let Nodra take a look.</p>
            <p className="mt-4 font-mono text-xs text-neutral-400">JavaScript · Python · C# · Java · C++ · SQL · HTML · CSS</p>
          </div>
        )}
      </div>

      <div className="border-t border-neutral-200 p-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ACTIONS.map(([id, label]) => {
            const active = n.task === id && n.status === 'loading';
            return (
              <button key={id} onClick={() => n.run(id)} disabled={!n.canRun}
                className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                  active ? 'border-accent bg-accent text-[#fff]' : 'border-neutral-300 hover:border-black'}`}>
                {active ? `${label}…` : label}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-neutral-500">
          {tooLong ? <span className="text-accent">Code is too long. The limit is {MAX_CODE.toLocaleString()} characters.</span> : 'Your code isn\u2019t stored permanently.'}
        </p>
      </div>
    </div>
  );
}
