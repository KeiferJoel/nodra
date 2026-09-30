import { useState, useEffect, useRef } from 'react';

export default function Chat({ n }) {
  const [q, setQ] = useState('');
  const end = useRef(null);
    useEffect(() => {
    if (n.messages.length) end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
},  [n.messages, n.chatBusy]);
  const submit = (e) => {
    e.preventDefault();
    if (!q.trim() || n.chatBusy) return;
    n.ask(q.trim().slice(0, 2000)); setQ('');
  };
  return (
    <div className="mt-8 border-t border-neutral-200 pt-4">
      <h3 className="mb-2 text-sm font-semibold">Ask about this code</h3>
      <div className="space-y-3">
        {n.messages.map((m, i) => (
          <div key={i} className="rise text-sm">
            <p className="text-xs text-neutral-500">{m.role === 'user' ? 'You' : 'Nodra'}</p>
            <p className={`whitespace-pre-wrap ${m.error ? 'text-accent' : ''}`}>{m.content}</p>
          </div>
        ))}
        {n.chatBusy && <p className="text-sm text-neutral-500">Thinking…</p>}
      </div>
      <form onSubmit={submit} className="mt-3 flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} maxLength={2000} placeholder="Why does this function return undefined?"
          className="min-w-0 flex-1 rounded-md border border-neutral-300 px-3 py-2 text-sm placeholder:text-neutral-400" />
        <button disabled={!q.trim() || n.chatBusy} className="rounded-md bg-black px-4 py-2 text-sm text-white disabled:opacity-40">Ask</button>
      </form>
      <div ref={end} />
    </div>
  );
}
