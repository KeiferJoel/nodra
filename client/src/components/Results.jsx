import { useState } from 'react';
import Chat from './Chat.jsx';

function CodeBlock({ code, onApply }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1200); };
  return (
    <div className="overflow-hidden rounded-md border border-neutral-200">
      <div className="flex justify-end gap-1 border-b border-neutral-200 bg-neutral-50 px-2 py-1">
        <button onClick={copy} className="rounded px-2 py-0.5 text-xs text-neutral-600 hover:bg-neutral-200">{copied ? 'Copied' : 'Copy'}</button>
        {onApply && <button onClick={onApply} className="rounded bg-accent px-2 py-0.5 text-xs text-[#fff] hover:bg-red-600">Apply Fix</button>}
      </div>
      <pre className="max-h-80 overflow-auto p-3 font-mono text-[13px] leading-relaxed"><code>{code}</code></pre>
    </div>
  );
}

const H = ({ children }) => <h3 className="mb-1 mt-5 text-sm font-semibold first:mt-0">{children}</h3>;

export default function Results({ n }) {
  const { status, result: r, task } = n;
  const shell = 'max-h-[75vh] min-h-[300px] overflow-y-auto rounded-lg border border-neutral-200 p-5 lg:h-[640px] lg:max-h-none';

  if (status === 'loading')
    return (
      <div className={`${shell} flex items-center justify-center gap-3 text-neutral-600`} role="status">
        <span className="flex gap-1">{[0, 1, 2].map((i) => <span key={i} className="dot h-1.5 w-1.5 rounded-full bg-accent" />)}</span>
        Analyzing your code...
      </div>
    );

  if (status === 'error')
    return (
      <div className={`${shell} rise flex flex-col justify-center border-accent/40`} role="alert">
        <p className="font-medium text-accent">Something went wrong.</p>
        <p className="mt-2 text-neutral-600">Nodra couldn't analyze your code.<br />Please try again.</p>
        <button onClick={() => n.run(task)} className="mt-4 self-start rounded-md border border-neutral-300 px-3 py-1.5 text-sm hover:border-black">Try again</button>
      </div>
    );

  if (status !== 'done')
    return <div className={`${shell} flex items-center justify-center text-center text-sm text-neutral-500`}>Choose an action to see results here.</div>;

  const canApply = r.correctedCode && (task === 'fix' || task === 'improve');
  return (
    <div className={`${shell} rise`}>
      <p className="mb-3 text-xs font-medium capitalize text-neutral-500">{task === 'analyze' ? 'Analysis' : task}</p>
      {r.summary && <p className="mb-2 text-[15px]">{r.summary}</p>}

      {r.issues.map((it, i) => (
        <div key={i} className="mt-4 border-l-2 border-accent pl-4">
          <p className="font-medium">{it.title}</p>
          {it.why && <><H>Why it matters</H><p className="text-sm text-neutral-700">{it.why}</p></>}
          {it.solution && <><H>Suggested solution</H><p className="text-sm text-neutral-700">{it.solution}</p></>}
        </div>
      ))}

      {r.explanation && <><H>Explanation</H><p className="whitespace-pre-wrap text-sm text-neutral-700">{r.explanation}</p></>}
      {r.suggestions.length > 0 && (
        <><H>Suggestions</H><ul className="list-disc space-y-1 pl-5 text-sm text-neutral-700">{r.suggestions.map((s, i) => <li key={i}>{typeof s === 'string' ? s : JSON.stringify(s)}</li>)}</ul></>
      )}
      {r.correctedCode && <><H>Improved code</H><CodeBlock code={r.correctedCode} onApply={canApply ? () => n.setCode(r.correctedCode) : null} /></>}

      <Chat n={n} />
    </div>
  );
}
