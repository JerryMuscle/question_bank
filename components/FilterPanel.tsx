'use client';

import { Filters, OrderMode, StatusFilter } from '@/lib/types';
import { useState } from 'react';

type Props = {
  years: number[];
  categories: string[];
  domains: string[];
  filters: Filters;
  onChangeFilters: (patch: Partial<Filters>) => void;
  onStartOrderMode: (mode: OrderMode) => void;
  categoryBreakdown: { category: string; count: number }[];
};

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: '全問' },
  { value: 'unanswered', label: '未回答' },
  { value: 'correct', label: '正解' },
  { value: 'incorrect', label: '不正解' },
  { value: 'confidenceLow', label: '自信なし' },
];

export default function FilterPanel({
  years,
  categories,
  domains,
  filters,
  onChangeFilters,
  onStartOrderMode,
  categoryBreakdown,
}: Props) {
  const [showBreakdown, setShowBreakdown] = useState(false);

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-bold">年度・分野を指定して演習</h2>
        <p className="mt-1 text-sm text-gray-500">
          全年度を横断するか、年度を1つ指定してカテゴリー別に出題できます。
        </p>

        <div className="mt-4 space-y-3">
          <label className="flex flex-col text-sm">
            <span className="mb-1 text-gray-500">年度</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2"
              value={filters.year}
              onChange={(e) =>
                onChangeFilters({ year: e.target.value === 'all' ? 'all' : Number(e.target.value) })
              }
            >
              <option value="all">全年度</option>
              {years.map((y) => (
                <option key={y} value={y}>
                  {y}年
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-sm">
            <span className="mb-1 text-gray-500">大分類</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2"
              value={filters.category}
              onChange={(e) => onChangeFilters({ category: e.target.value, domain: 'all' })}
            >
              <option value="all">すべて</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-sm">
            <span className="mb-1 text-gray-500">領域</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2"
              value={filters.domain}
              onChange={(e) => onChangeFilters({ domain: e.target.value })}
            >
              <option value="all">すべて</option>
              {domains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => onStartOrderMode('sequential')}
              className="flex-1 rounded-lg border border-gray-300 bg-white py-2 font-medium hover:bg-gray-50"
            >
              指定して開始
            </button>
            <button
              type="button"
              onClick={() => onStartOrderMode('shuffled')}
              className="flex-1 rounded-lg border border-gray-300 bg-white py-2 font-medium hover:bg-gray-50"
            >
              シャッフル
            </button>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <button
          type="button"
          onClick={() => setShowBreakdown((v) => !v)}
          className="flex w-full items-center justify-between font-bold"
        >
          <span>出題内訳を見る（簡易EDA）</span>
          <span className="text-gray-400">{showBreakdown ? '▾' : '▸'}</span>
        </button>
        {showBreakdown && (
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-gray-500">
                <th className="py-1">大分類</th>
                <th className="py-1 text-right">件数</th>
              </tr>
            </thead>
            <tbody>
              {categoryBreakdown.map((row) => (
                <tr key={row.category} className="border-b border-gray-100">
                  <td className="py-1">{row.category}</td>
                  <td className="py-1 text-right">{row.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-bold">出題</h2>
        <div className="mt-3 space-y-2">
          <button
            type="button"
            onClick={() => onStartOrderMode('sequential')}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 font-medium hover:bg-gray-50"
          >
            番号順
          </button>
          <button
            type="button"
            onClick={() => onStartOrderMode('shuffled')}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 font-medium hover:bg-gray-50"
          >
            シャッフル
          </button>
          <button
            type="button"
            onClick={() => onStartOrderMode('random10')}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 font-medium hover:bg-gray-50"
          >
            ランダム10問
          </button>
          <button
            type="button"
            onClick={() => onStartOrderMode('confidenceLow')}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 font-medium hover:bg-gray-50"
          >
            自信なし
          </button>
        </div>

        <h3 className="mt-5 font-bold">フィルター</h3>
        <div className="mt-3 space-y-3">
          <select
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
            value={filters.status}
            onChange={(e) => onChangeFilters({ status: e.target.value as StatusFilter })}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <label className="flex flex-col text-sm">
            <span className="mb-1 text-gray-500">大分類</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2"
              value={filters.category}
              onChange={(e) => onChangeFilters({ category: e.target.value, domain: 'all' })}
            >
              <option value="all">すべて</option>
              {categories.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col text-sm">
            <span className="mb-1 text-gray-500">領域</span>
            <select
              className="rounded-lg border border-gray-300 bg-white px-3 py-2"
              value={filters.domain}
              onChange={(e) => onChangeFilters({ domain: e.target.value })}
            >
              <option value="all">すべて</option>
              {domains.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>
    </div>
  );
}
