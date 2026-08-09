'use client';

import { ScopeStats } from '@/lib/stats';

export default function StatsPanel({ stats }: { stats: ScopeStats }) {
  const cards = [
    { label: '回答済み', value: `${stats.answeredCount}` },
    { label: '直近正答率', value: stats.recentAccuracy === null ? '-' : `${stats.recentAccuracy}%` },
    { label: '自信なし', value: `${stats.confidenceLowCount}` },
    { label: '総解答数', value: `${stats.answeredCount}` },
  ];

  return (
    <div className="grid grid-cols-2 gap-3">
      {cards.map((card) => (
        <div key={card.label} className="rounded-lg border border-gray-200 bg-white p-4">
          <div className="text-2xl font-bold">{card.value}</div>
          <div className="mt-1 text-sm text-gray-500">{card.label}</div>
        </div>
      ))}
    </div>
  );
}
