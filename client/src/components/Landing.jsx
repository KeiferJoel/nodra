import { Logo } from './Header.jsx';

const GITHUB = 'https://github.com/KeiferJoel/nodra';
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

export function OpenSource() {
  return (
    <section id="open-source" className="scroll-mt-16 border-y border-neutral-200 bg-neutral-50">
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h2 className="text-2xl font-semibold tracking-tight">Built for developers. Open for everyone.</h2>
        <p className="mx-auto mt-3 max-w-xl text-neutral-600">Nodra is an open-source AI coding tool designed to help developers understand and improve their code.</p>
        <a href={GITHUB} target="_blank" rel="noreferrer" className="mt-6 inline-block rounded-md bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-neutral-800">View on GitHub</a>
      </div>
    </section>
  );
}

export function Footer() {
  const link = 'hover:text-black';
  return (
    <footer className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-neutral-500 sm:flex-row sm:items-end sm:justify-between sm:px-6">
      <div>
        <Logo className="text-base text-black" />
        <p className="mt-1">Open-source AI tools for developers.</p>
      </div>
      <p className="flex gap-4">
        <a className={link} href={GITHUB} target="_blank" rel="noreferrer">GitHub</a>
        <a className={link} href={`${GITHUB}#readme`} target="_blank" rel="noreferrer">Documentation</a>
        <a className={link} href={`${GITHUB}/blob/main/LICENSE`} target="_blank" rel="noreferrer">MIT License</a>
      </p>
    </footer>
  );
}
