export function Logo({ className = '' }) {
  return (
    <span className={`font-semibold tracking-tight ${className}`}>
      Nodra<span className="text-accent">.</span>
    </span>
  );
}

const icon = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };
const Sun = () => (<svg {...icon}><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>);
const Moon = () => (<svg {...icon}><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>);

export function ThemeToggle({ theme, onToggle }) {
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button onClick={onToggle} aria-label={`Switch to ${next} theme`} title={`Switch to ${next} theme`}
      className="rounded border border-neutral-300 p-1.5 text-neutral-600 hover:border-black hover:text-black">
      {theme === 'dark' ? <Sun /> : <Moon />}
    </button>
  );
}
