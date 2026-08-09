export type Choice = 'a' | 'b' | 'c' | 'd' | 'e';

export type Question = {
  id: string;
  year: number | null;
  category: string; // 大分類
  domain: string; // 領域
  question: string;
  choices: Record<Choice, string>;
  answer: Choice;
  explanationTextbook: string | null;
  explanationLlm: string;
  glossary?: { term: string; reading?: string; description: string }[];
  source: 'exam' | 'textbook';
  sourceExcerpt?: string | null;
};

export type QuestionProgress = {
  answered: boolean;
  correct: boolean;
  confidenceLow: boolean;
  answeredAt: string | null;
  lastSelected: Choice | null;
};

export type ProgressMap = Record<string, QuestionProgress>;

export type OrderMode = 'sequential' | 'shuffled' | 'random10' | 'confidenceLow';

export type StatusFilter = 'all' | 'unanswered' | 'correct' | 'incorrect' | 'confidenceLow';

export type Filters = {
  year: number | 'all';
  category: string | 'all';
  domain: string | 'all';
  status: StatusFilter;
};
