export function Logo({ className = '' }) {
  return (
    <span className={`font-semibold tracking-tight ${className}`}>
      Nodra<span className="text-accent">.</span>
    </span>
  );
}

const GITHUB = 'https://github.com/KeiferJoel';
const LINKS = [['Features', '#features'], ['Open source', 'https://github.com/KeiferJoel/nodra']];

export default function Header() {
  const link = 'rounded px-3 py-1.5 hover:text-black';
  return (
    <header className="sticky top-0 z-10 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a href="#top"><Logo className="text-lg" /></a>
        <nav className="flex items-center gap-1 text-sm text-neutral-600">
          {LINKS.map(([label, href]) => (
            <a key={label} href={href} className={`${link} hidden sm:inline`}>{label}</a>
          ))}
          <a href={`${GITHUB}#readme`} target="_blank" rel="noreferrer" className={link}>Docs</a>
          <a href={GITHUB} target="_blank" rel="noreferrer" className="ml-2 rounded border border-neutral-300 px-3 py-1.5 hover:border-black hover:text-black">GitHub</a>
        </nav>
      </div>
    </header>
  );
}
