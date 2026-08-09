'use client';

import { useState } from 'react';
import { Choice, Question, QuestionProgress } from '@/lib/types';
import { shuffle } from '@/lib/shuffle';

type Props = {
  question: Question;
  progress: QuestionProgress | null;
  modeLabel: string;
  position: number;
  total: number;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onAnswer: (questionId: string, selected: Choice, correct: boolean) => void;
  onToggleConfidenceLow: () => void;
};

function ExplanationParagraphs({ text }: { text: string }) {
  const paragraphs = text.split('\n\n');
  return (
    <div className="space-y-3">
      {paragraphs.map((p, i) =>
        p.startsWith('ポイント:') ? (
          <div key={i} className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm">
            {p}
          </div>
        ) : (
          <p key={i} className="whitespace-pre-line text-sm leading-relaxed">
            {p}
          </p>
        )
      )}
    </div>
  );
}

export default function QuestionCard({
  question,
  progress,
  modeLabel,
  position,
  total,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onAnswer,
  onToggleConfidenceLow,
}: Props) {
  const [selected, setSelected] = useState<Choice | null>(progress?.lastSelected ?? null);
  const [revealed, setRevealed] = useState<boolean>(progress?.answered ?? false);
  const [choiceOrder] = useState<Choice[]>(() => shuffle(['a', 'b', 'c', 'd', 'e']));

  function handleSelect(choice: Choice) {
    if (revealed) return;
    setSelected(choice);
  }

  function handleSubmit() {
    if (!selected) return;
    onAnswer(question.id, selected, selected === question.answer);
    setRevealed(true);
  }

  function handleShowExplanation() {
    setRevealed(true);
  }

  function handleClearSelection() {
    setSelected(null);
    setRevealed(false);
  }

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="text-sm text-gray-500">{modeLabel}</div>
      <h2 className="mt-1 text-xl font-bold">
        問{position}
        {total > 0 && <span className="ml-1 text-sm font-normal text-gray-400">/ {total}</span>}
      </h2>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onToggleConfidenceLow}
          className={`rounded-full border px-3 py-1 text-sm ${
            progress?.confidenceLow
              ? 'border-amber-400 bg-amber-50 text-amber-700'
              : 'border-gray-300 bg-white text-gray-600'
          }`}
        >
          自信なし
        </button>
        <span className="rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-sm text-blue-700">
          {question.category}
        </span>
        <span className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-sm text-gray-600">
          {question.domain}
        </span>
        {progress?.answered && (
          <span
            className={`rounded-full border px-3 py-1 text-sm ${
              progress.correct
                ? 'border-green-300 bg-green-50 text-green-700'
                : 'border-red-300 bg-red-50 text-red-700'
            }`}
          >
            直近 {progress.correct ? '正解' : '不正解'}
          </span>
        )}
      </div>

      <p className="mt-4 whitespace-pre-line text-base leading-relaxed">{question.question}</p>

      <div className="mt-4 space-y-2">
        {choiceOrder.map((choice) => {
          const isSelected = selected === choice;
          const isAnswerChoice = choice === question.answer;
          let cls = 'border-gray-200 bg-white hover:bg-gray-50';
          if (revealed) {
            if (isAnswerChoice) cls = 'border-green-400 bg-green-50';
            else if (isSelected) cls = 'border-red-400 bg-red-50';
          } else if (isSelected) {
            cls = 'border-blue-400 bg-blue-50';
          }
          return (
            <button
              key={choice}
              type="button"
              onClick={() => handleSelect(choice)}
              disabled={revealed}
              className={`flex w-full items-center gap-3 rounded-lg border p-3 text-left ${cls} ${
                revealed ? 'cursor-default' : ''
              }`}
            >
              <span>{question.choices[choice]}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!selected || revealed}
          className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          解答する
        </button>
        <button
          type="button"
          onClick={handleShowExplanation}
          disabled={revealed}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2 font-medium disabled:cursor-not-allowed disabled:text-gray-300"
        >
          解説を見る
        </button>
        <button
          type="button"
          onClick={handleClearSelection}
          className="rounded-lg border border-gray-300 bg-white px-5 py-2 font-medium hover:bg-gray-50"
        >
          選択解除
        </button>
      </div>

      {revealed && (
        <div className="mt-4 space-y-4 rounded-xl border border-green-200 p-4">
          <div className="font-bold text-green-700">
            正解 <span className="ml-1 font-normal text-gray-700">正答: {question.choices[question.answer]}</span>
          </div>

          {question.explanationTextbook && (
            <div>
              <h3 className="mb-2 text-sm font-bold text-gray-500">従来の解説</h3>
              <ExplanationParagraphs text={question.explanationTextbook} />
            </div>
          )}

          <div>
            <h3 className="mb-2 text-sm font-bold text-gray-500">LLM解説（gpt-5.6-sol）</h3>
            <ExplanationParagraphs text={question.explanationLlm} />
          </div>

          {question.glossary && question.glossary.length > 0 && (
            <div>
              <h3 className="mb-2 text-sm font-bold">用語解説</h3>
              <div className="space-y-2">
                {question.glossary.map((g) => (
                  <div key={g.term} className="border-l-2 border-gray-300 pl-3">
                    <div className="font-medium">
                      {g.term}
                      {g.reading && <span className="ml-2 text-sm text-gray-400">{g.reading}</span>}
                    </div>
                    <div className="text-sm text-gray-600">{g.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="mt-4 flex justify-between border-t border-gray-100 pt-4">
        <button
          type="button"
          onClick={onPrev}
          disabled={!hasPrev}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:text-gray-300"
        >
          前の問題
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!hasNext}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:text-gray-300"
        >
          次の問題
        </button>
      </div>
    </section>
  );
}
