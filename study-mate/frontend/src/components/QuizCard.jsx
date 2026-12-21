import { useState } from 'react';

export default function QuizCard({ questions }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const score = questions.filter((question, index) => answers[index] === question.correctAnswer).length;

  return (
    <div className="space-y-5">
      {questions.map((item, questionIndex) => (
        <section key={questionIndex} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <p className="mb-1 text-xs font-bold uppercase tracking-[0.18em] text-teal-700">Question {questionIndex + 1} of 3</p>
          <h3 className="mb-4 text-lg font-semibold text-slate-900">{item.question}</h3>
          <div className="space-y-2">
            {item.options.map((option, optionIndex) => {
              const selected = answers[questionIndex] === optionIndex;
              const correct = submitted && item.correctAnswer === optionIndex;
              const incorrect = submitted && selected && !correct;
              return (
                <label key={optionIndex} className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 transition-colors ${correct ? 'border-emerald-500 bg-emerald-50' : incorrect ? 'border-rose-400 bg-rose-50' : selected ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-300'}`}>
                  <input type="radio" name={`question-${questionIndex}`} checked={selected} disabled={submitted} onChange={() => setAnswers({ ...answers, [questionIndex]: optionIndex })} className="mt-1 accent-teal-700" />
                  <span>{option}</span>
                </label>
              );
            })}
          </div>
          {submitted && <p className="mt-4 text-sm text-slate-600"><strong className="text-slate-800">Why:</strong> {item.explanation}</p>}
        </section>
      ))}
      {!submitted ? (
        <button disabled={Object.keys(answers).length !== 3} onClick={() => setSubmitted(true)} className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40">Submit answers</button>
      ) : (
        <div className="rounded-2xl bg-teal-50 p-5 font-semibold text-teal-900" role="status">You got {score} out of 3 correct.</div>
      )}
    </div>
  );
}
