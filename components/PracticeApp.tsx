'use client';

import { useEffect, useMemo, useState } from 'react';
import { Choice, Filters, OrderMode, ProgressMap, Question } from '@/lib/types';
import { getProgress, resetProgress, saveProgress } from '@/lib/storage';
import { computeScopeStats, computeYearStats } from '@/lib/stats';
import { shuffle } from '@/lib/shuffle';
import YearPanel from './YearPanel';
import FilterPanel from './FilterPanel';
import StatsPanel from './StatsPanel';
import QuestionGrid from './QuestionGrid';
import QuestionCard from './QuestionCard';

const ORDER_MODE_LABEL: Record<OrderMode, string> = {
  sequential: '番号順',
  shuffled: 'シャッフル',
  random10: 'ランダム10問',
  confidenceLow: '自信なし',
};

export default function PracticeApp({ questions }: { questions: Question[] }) {
  const [progress, setProgress] = useState<ProgressMap>({});
  const [hydrated, setHydrated] = useState(false);
  const [filters, setFilters] = useState<Filters>({ year: 'all', category: 'all', domain: 'all', status: 'all' });
  const [queue, setQueue] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [modeLabel, setModeLabel] = useState('番号順');

  useEffect(() => {
    setProgress(getProgress());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveProgress(progress);
  }, [progress, hydrated]);

  const years = useMemo(
    () =>
      Array.from(new Set(questions.map((q) => q.year).filter((y): y is number => y !== null))).sort(
        (a, b) => a - b
      ),
    [questions]
  );

  const categories = useMemo(() => Array.from(new Set(questions.map((q) => q.category))).sort(), [questions]);

  const domains = useMemo(() => {
    const scoped = filters.category === 'all' ? questions : questions.filter((q) => q.category === filters.category);
    return Array.from(new Set(scoped.map((q) => q.domain))).sort();
  }, [questions, filters.category]);

  const yearStatsMap = useMemo(() => {
    const map: Record<number, ReturnType<typeof computeYearStats>> = {};
    for (const y of years) map[y] = computeYearStats(questions, progress, y);
    return map;
  }, [questions, progress, years]);

  const scopedQuestions = useMemo(() => {
    return questions.filter((q) => {
      if (filters.year !== 'all' && q.year !== filters.year) return false;
      if (filters.category !== 'all' && q.category !== filters.category) return false;
      if (filters.domain !== 'all' && q.domain !== filters.domain) return false;
      return true;
    });
  }, [questions, filters.year, filters.category, filters.domain]);

  const displayedQuestions = useMemo(() => {
    if (filters.status === 'all') return scopedQuestions;
    return scopedQuestions.filter((q) => {
      const p = progress[q.id];
      switch (filters.status) {
        case 'unanswered':
          return !p?.answered;
        case 'correct':
          return !!p?.answered && p.correct;
        case 'incorrect':
          return !!p?.answered && !p.correct;
        case 'confidenceLow':
          return !!p?.confidenceLow;
        default:
          return true;
      }
    });
  }, [scopedQuestions, filters.status, progress]);

  const scopeStats = useMemo(() => computeScopeStats(scopedQuestions, progress), [scopedQuestions, progress]);

  const categoryBreakdown = useMemo(() => {
    const yearScoped = filters.year === 'all' ? questions : questions.filter((q) => q.year === filters.year);
    const counts = new Map<string, number>();
    for (const q of yearScoped) counts.set(q.category, (counts.get(q.category) ?? 0) + 1);
    return Array.from(counts.entries()).map(([category, count]) => ({ category, count }));
  }, [questions, filters.year]);

  const currentQuestion = queue.length > 0 ? questions.find((q) => q.id === queue[currentIndex]) ?? null : null;

  function startQueue(ids: string[], label: string) {
    setQueue(ids);
    setCurrentIndex(0);
    setModeLabel(label);
  }

  function startOrderMode(mode: OrderMode) {
    let base = scopedQuestions;
    if (mode === 'confidenceLow') {
      base = base.filter((q) => progress[q.id]?.confidenceLow);
    }
    let ordered = base;
    if (mode === 'shuffled') ordered = shuffle(base);
    if (mode === 'random10') ordered = shuffle(base).slice(0, 10);
    startQueue(ordered.map((q) => q.id), ORDER_MODE_LABEL[mode]);
  }

  function startYear(year: number) {
    setFilters({ year, category: 'all', domain: 'all', status: 'all' });
    const list = questions.filter((q) => q.year === year);
    startQueue(list.map((q) => q.id), '番号順');
  }

  function startAllYearsRandom() {
    setFilters({ year: 'all', category: 'all', domain: 'all', status: 'all' });
    startQueue(shuffle(questions).map((q) => q.id), 'シャッフル');
  }

  function jumpToDisplayedIndex(index: number) {
    startQueue(displayedQuestions.map((q) => q.id), 'フィルター選択');
    setCurrentIndex(index);
  }

  function handleAnswer(questionId: string, selected: Choice, correct: boolean) {
    setProgress((prev) => ({
      ...prev,
      [questionId]: {
        answered: true,
        correct,
        confidenceLow: prev[questionId]?.confidenceLow ?? false,
        answeredAt: new Date().toISOString(),
        lastSelected: selected,
      },
    }));
  }

  function handleToggleConfidenceLow(questionId: string) {
    setProgress((prev) => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          answered: existing?.answered ?? false,
          correct: existing?.correct ?? false,
          confidenceLow: !existing?.confidenceLow,
          answeredAt: existing?.answeredAt ?? null,
          lastSelected: existing?.lastSelected ?? null,
        },
      };
    });
  }

  function handleResetHistory() {
    if (!window.confirm('全ての進捗をリセットします。よろしいですか？')) return;
    resetProgress();
    setProgress({});
  }

  if (!hydrated) {
    return <div className="py-10 text-center text-gray-500">読み込み中...</div>;
  }

  return (
    <div className="space-y-6 pb-16">
      <header>
        <h1 className="text-2xl font-bold">放射線科専門医試験 演習</h1>
        <p className="mt-1 text-sm text-gray-500">
          {filters.year === 'all' ? '全年度' : `${filters.year}年`} / {scopedQuestions.length}問
        </p>
      </header>

      <YearPanel
        years={years}
        selectedYear={filters.year}
        onSelectYear={(year) => setFilters((f) => ({ ...f, year }))}
        yearStatsMap={yearStatsMap}
        onStartYear={startYear}
        onStartAllRandom={startAllYearsRandom}
        onResetHistory={handleResetHistory}
      />

      <FilterPanel
        years={years}
        categories={categories}
        domains={domains}
        filters={filters}
        onChangeFilters={(patch) => setFilters((f) => ({ ...f, ...patch }))}
        onStartOrderMode={startOrderMode}
        categoryBreakdown={categoryBreakdown}
      />

      <StatsPanel stats={scopeStats} />

      <QuestionGrid
        questions={displayedQuestions}
        progress={progress}
        currentQuestionId={currentQuestion?.id ?? null}
        onJump={jumpToDisplayedIndex}
      />

      {currentQuestion && (
        <QuestionCard
          key={currentQuestion.id}
          question={currentQuestion}
          progress={progress[currentQuestion.id] ?? null}
          modeLabel={modeLabel}
          position={currentIndex + 1}
          total={queue.length}
          hasPrev={currentIndex > 0}
          hasNext={currentIndex < queue.length - 1}
          onPrev={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          onNext={() => setCurrentIndex((i) => Math.min(queue.length - 1, i + 1))}
          onAnswer={handleAnswer}
          onToggleConfidenceLow={() => handleToggleConfidenceLow(currentQuestion.id)}
        />
      )}
    </div>
  );
}
