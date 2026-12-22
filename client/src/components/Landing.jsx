import { Logo } from './Header.jsx';

const FEATURES = [
  ['Find Bugs', 'Detect potential problems before they become bigger issues.'],
  ['Explain Code', 'Understand unfamiliar code faster.'],
  ['Improve Code', 'Get suggestions for cleaner and more maintainable code.'],
  ['Fix Code', 'Generate practical fixes for common coding problems.'],
];

export function Features() {
  return (
    <section id="features" className="mx-auto max-w-6xl scroll-mt-16 px-4 py-20 sm:px-6">
      <div className="grid gap-px overflow-hidden rounded-lg border border-neutral-200 bg-neutral-200 sm:grid-cols-2 lg:grid-cols-4">
        {FEATURES.map(([t, d]) => (
          <div key={t} className="bg-white p-6">
            <h3 className="font-medium">{t}</h3>
            <p className="mt-2 text-sm text-neutral-600">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Privacy() {
  return (
    <section id="privacy" className="scroll-mt-16 border-y border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">Your code stays yours.</h2>
        <p className="mx-auto mt-3 max-w-xl text-neutral-600">Nodra doesn&rsquo;t store your code or your conversations. To produce results, your code is sent to an AI provider (Google Gemini) for processing. Avoid pasting secrets or credentials.</p>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-neutral-500 sm:flex-row sm:items-end sm:justify-between sm:px-6">
      <div>
        <Logo className="text-base text-black" />
        <p className="mt-1">AI tools for developers.</p>
      </div>
      <p>&copy; 2026 Nodra. All rights reserved.</p>
    </footer>
  );
}
