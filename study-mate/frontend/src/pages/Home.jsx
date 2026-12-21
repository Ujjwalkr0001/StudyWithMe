import { useState } from 'react';
import QuizCard from '../components/QuizCard.jsx';
import { requestStudy } from '../services/studyApi.js';

export default function Home() {
  const [topic, setTopic] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState('');

  async function submit(mode) {
    if (!topic.trim() || loading) return;
    setLoading(mode);
    setError('');
    setResult(null);
    try {
      const data = await requestStudy(mode, topic.trim());
      setResult({ mode, data, topic: topic.trim(), id: crypto.randomUUID() });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f8f6]">
      <nav className="border-b border-slate-200/80 bg-white/90">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="brand flex items-center gap-2 text-xl font-bold tracking-tight text-slate-900"><span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-lg text-white">✦</span> StudyMate</div>
          <span className="hidden text-sm text-slate-500 sm:block">Your learning companion</span>
        </div>
      </nav>

      <main className="mx-auto max-w-4xl px-5 pb-20 pt-14 sm:px-8 sm:pt-20">
        <div className="mb-9 text-center">
          <span className="mb-5 inline-flex rounded-full border border-teal-200 bg-teal-50 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-teal-800">Learn one thing at a time</span>
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-slate-900 sm:text-5xl">What do you want to <span className="text-teal-700">learn today?</span></h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-slate-600">Ask anything. Get a clear explanation or test what you know with a quick quiz.</p>
        </div>

        <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_14px_50px_rgba(22,50,45,0.06)] sm:p-8">
          <label htmlFor="topic" className="mb-3 block text-sm font-bold text-slate-800">Your topic or question</label>
          <textarea id="topic" value={topic} onChange={(event) => setTopic(event.target.value)} maxLength={500} rows={3} placeholder="Try: How does photosynthesis work?" className="w-full resize-none rounded-2xl border border-slate-200 bg-slate-50 px-4 py-4 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-100" />
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button onClick={() => submit('explain')} disabled={!topic.trim() || !!loading} className="flex-1 rounded-xl bg-teal-700 px-6 py-3.5 font-bold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-50">{loading === 'explain' ? 'Explaining…' : 'Explain Topic'}</button>
            <button onClick={() => submit('quiz')} disabled={!topic.trim() || !!loading} className="flex-1 rounded-xl border border-slate-300 bg-white px-6 py-3.5 font-bold text-slate-800 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">{loading === 'quiz' ? 'Creating quiz…' : 'Generate Quiz'}</button>
          </div>
        </section>

        {loading && <div role="status" className="mt-7 flex items-center justify-center gap-3 text-sm font-medium text-slate-600"><span className="h-5 w-5 animate-spin rounded-full border-2 border-teal-600 border-t-transparent" /> StudyMate is working on it…</div>}
        {error && <div role="alert" className="mt-7 rounded-2xl border border-rose-200 bg-rose-50 px-5 py-4 text-rose-800">{error}</div>}
        {result && <section className="mt-10" aria-live="polite">
          <div className="mb-4 flex items-center justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-widest text-teal-700">{result.mode === 'quiz' ? 'Practice time' : 'Simple explanation'}</p><h2 className="mt-1 text-2xl font-bold text-slate-900">{result.topic}</h2></div></div>
          {result.mode === 'quiz' ? <QuizCard key={result.id} questions={result.data.questions} /> : <div className="whitespace-pre-wrap rounded-2xl border border-slate-200 bg-white p-6 leading-7 text-slate-700 shadow-sm sm:p-8">{result.data.explanation}</div>}
        </section>}
      </main>
    </div>
  );
}
