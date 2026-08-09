'use client';

import { ScopeStats } from '@/lib/stats';

type Props = {
  years: number[];
  selectedYear: number | 'all';
  onSelectYear: (year: number | 'all') => void;
  yearStatsMap: Record<number, ScopeStats>;
  onStartYear: (year: number) => void;
  onStartAllRandom: () => void;
  onResetHistory: () => void;
};

export default function YearPanel({
  years,
  selectedYear,
  onSelectYear,
  yearStatsMap,
  onStartYear,
  onStartAllRandom,
  onResetHistory,
}: Props) {
  return (
    <section className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm">
          <span className="mb-1 text-gray-500">年度</span>
          <select
            className="rounded-lg border border-gray-300 bg-white px-3 py-2"
            value={selectedYear}
            onChange={(e) => onSelectYear(e.target.value === 'all' ? 'all' : Number(e.target.value))}
          >
            <option value="all">全年度</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}年
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={onResetHistory}
          className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
        >
          履歴リセット
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <h2 className="font-bold">年度別演習</h2>
        <p className="mt-1 text-sm text-gray-500">
          年度を選んで番号順に開始できます。進捗は年度ごとにこのブラウザへ保存されます。
        </p>

        <button
          type="button"
          onClick={onStartAllRandom}
          className="mt-4 w-full rounded-lg border border-gray-300 bg-white py-3 text-center font-medium hover:bg-gray-50"
        >
          全年度ランダム
        </button>

        <div className="mt-3 space-y-3">
          {years.map((y) => {
            const stats = yearStatsMap[y];
            const isSelected = selectedYear === y;
            return (
              <button
                key={y}
                type="button"
                onClick={() => onStartYear(y)}
                className={`w-full rounded-lg border p-4 text-left transition ${
                  isSelected ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-white hover:bg-gray-50'
                }`}
              >
                <div className="font-bold">{y}年</div>
                <div className="mt-1 text-sm text-gray-500">
                  {stats.answeredCount}/{stats.total}問 回答済み
                </div>
                <div className="text-sm text-gray-500">
                  {stats.answeredCount === 0 ? '未演習' : `直近正答率 ${stats.recentAccuracy}%`}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
