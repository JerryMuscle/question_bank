import { ProgressMap, Question } from './types';

export type ScopeStats = {
  total: number;
  answeredCount: number;
  recentAccuracy: number | null; // 0-100、回答済みが0件ならnull
  confidenceLowCount: number;
};

export function computeScopeStats(questions: Question[], progress: ProgressMap): ScopeStats {
  let answeredCount = 0;
  let correctCount = 0;
  let confidenceLowCount = 0;

  for (const q of questions) {
    const p = progress[q.id];
    if (!p) continue;
    if (p.answered) {
      answeredCount += 1;
      if (p.correct) correctCount += 1;
    }
    if (p.confidenceLow) confidenceLowCount += 1;
  }

  return {
    total: questions.length,
    answeredCount,
    recentAccuracy: answeredCount > 0 ? Math.round((correctCount / answeredCount) * 100) : null,
    confidenceLowCount,
  };
}

export function computeYearStats(
  allQuestions: Question[],
  progress: ProgressMap,
  year: number
): ScopeStats {
  return computeScopeStats(
    allQuestions.filter((q) => q.year === year),
    progress
  );
}
