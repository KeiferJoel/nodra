import { useNodra } from '../hooks/useNodra.js';
import Header from '../components/Header.jsx';
import Editor from '../components/Editor.jsx';
import Results from '../components/Results.jsx';
import { Features, OpenSource, Footer } from '../components/Landing.jsx';

export default function Home() {
  const n = useNodra();

  return (
    <div id="top">
      <Header />
      <main>
        <section className="mx-auto max-w-6xl px-4 pb-10 pt-14 sm:px-6 sm:pt-20">
          <h1 className="max-w-3xl text-4xl font-semibold tracking-tight sm:text-6xl">Better code. Fewer problems.</h1>
          <p className="mt-4 max-w-xl text-lg text-neutral-600">An open-source AI tool to analyze, understand and improve your code.</p>
        </section>

        <section id="workspace" className="mx-auto grid max-w-6xl scroll-mt-16 gap-4 px-4 sm:px-6 lg:grid-cols-2">
          <Editor n={n} />
          <Results n={n} />
        </section>

        <Features />
        <OpenSource />
      </main>
      <Footer />
    </div>
  );
}