'use client';

import { ProgressMap, Question } from '@/lib/types';

type Props = {
  questions: Question[];
  progress: ProgressMap;
  currentQuestionId: string | null;
  onJump: (index: number) => void;
};

export default function QuestionGrid({ questions, progress, currentQuestionId, onJump }: Props) {
  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-bold">問題</h2>
        <span className="text-sm text-gray-500">{questions.length}問</span>
      </div>
      <div className="grid grid-cols-5 gap-2">
        {questions.map((q, index) => {
          const p = progress[q.id];
          const isCurrent = q.id === currentQuestionId;
          let cls = 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50';
          if (p?.answered) {
            cls = p.correct
              ? 'border-green-300 bg-green-50 text-green-700'
              : 'border-red-300 bg-red-50 text-red-700';
          }
          if (isCurrent) {
            cls += ' ring-2 ring-blue-400';
          }
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => onJump(index)}
              className={`rounded-lg border py-2 text-sm font-medium ${cls}`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>
    </section>
  );
}
