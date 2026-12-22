import { useNodra } from '../hooks/useNodra.js';
import { useTheme } from '../hooks/useTheme.js';
import Scene from '../components/Scene.jsx';
import Editor from '../components/Editor.jsx';
import Results from '../components/Results.jsx';

const VERB = { analyze: 'Analyzing', explain: 'Explaining', improve: 'Improving', fix: 'Fixing' };

export default function Home() {
  const n = useNodra();
  const [theme, toggleTheme] = useTheme();

  const label =
    n.status === 'loading' ? `${VERB[n.task]} your code...` :
    n.status === 'error' ? 'Something went wrong' :
    n.status === 'done' ? 'Done' :
    n.code.trim() ? 'Ready when you are' : 'Waiting for your code';

  return (
    <div id="top" className="fixed inset-0 overflow-hidden bg-white">
      <Scene working={n.status === 'loading'} dark={theme === 'dark'} label={label} />
      <Editor n={n} theme={theme} onToggleTheme={toggleTheme} />
      <Results n={n} />
    </div>
  );
}
