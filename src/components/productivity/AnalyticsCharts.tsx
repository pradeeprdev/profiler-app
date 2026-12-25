'use client';

import React from 'react';
import { ProductivityAnalyticsDto } from '../../shared/types';
import { GOAL_STATUS_LABELS, HORIZON_LABELS } from './productivity-helpers';

function DualBarSvg({
  data,
  labelKey,
}: {
  data: Array<{ label: string; planned: number; completed: number }>;
  labelKey?: string;
}) {
  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.planned, d.completed]),
  );

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-4 text-[11px] text-slate-500 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-slate-300 dark:bg-zinc-700" />
          Planned
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-xs bg-indigo-600 dark:bg-indigo-400" />
          Completed
        </span>
        {labelKey ? <span className="ml-auto opacity-75">{labelKey}</span> : null}
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[420px] flex items-end gap-2 h-40 pt-4 border-b border-slate-200 dark:border-zinc-800 pb-1">
          {data.map((d) => {
            const plannedH = Math.round((d.planned / maxVal) * 100);
            const completedH = Math.round((d.completed / maxVal) * 100);
            return (
              <div
                key={d.label}
                className="flex-1 flex flex-col items-center gap-1 h-full justify-end group"
                title={`${d.label}: ${d.completed}/${d.planned} completed`}
              >
                <div className="w-full flex items-end justify-center gap-1 h-28">
                  <div
                    style={{ height: `${Math.max(4, plannedH)}%` }}
                    className="w-2.5 rounded-t bg-slate-200 dark:bg-zinc-700 transition-all"
                  />
                  <div
                    style={{ height: `${Math.max(4, completedH)}%` }}
                    className="w-2.5 rounded-t bg-indigo-600 dark:bg-indigo-400 transition-all"
                  />
                </div>
                <span className="text-[10px] text-slate-400 dark:text-zinc-500 truncate max-w-full">
                  {d.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function LineSparkSvg({
  points,
  colorClass = 'stroke-rose-500',
}: {
  points: Array<{ label: string; value: number }>;
  colorClass?: string;
}) {
  if (points.length === 0) {
    return <p className="text-xs text-slate-400">No data in range.</p>;
  }
  const w = 520;
  const h = 110;
  const pad = 12;
  const maxVal = Math.max(1, ...points.map((p) => p.value));
  const coords = points.map((p, idx) => {
    const x =
      points.length === 1
        ? w / 2
        : pad + (idx / (points.length - 1)) * (w - pad * 2);
    const y = h - pad - (p.value / maxVal) * (h - pad * 2);
    return { x, y, ...p };
  });
  const d = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ');

  return (
    <div className="space-y-1.5">
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-28 overflow-visible">
        <line
          x1={pad}
          y1={h - pad}
          x2={w - pad}
          y2={h - pad}
          className="stroke-slate-200 dark:stroke-zinc-800"
          strokeWidth="1"
        />
        <path
          d={d}
          fill="none"
          className={colorClass}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {coords.map((c) => (
          <circle
            key={c.label}
            cx={c.x}
            cy={c.y}
            r="3"
            className="fill-rose-500"
          >
            <title>{`${c.label}: ${c.value}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between text-[10px] text-slate-400 dark:text-zinc-500">
        <span>{points[0]?.label}</span>
        <span>Max overdue: {maxVal}</span>
        <span>{points[points.length - 1]?.label}</span>
      </div>
    </div>
  );
}

export function AnalyticsCharts({ data }: { data: ProductivityAnalyticsDto }) {
  const estHrs = (data.estimatedVsActualTime.estimatedMinutes / 60).toFixed(1);
  const actHrs = (data.estimatedVsActualTime.actualMinutes / 60).toFixed(1);
  const maxMins = Math.max(
    1,
    data.estimatedVsActualTime.estimatedMinutes,
    data.estimatedVsActualTime.actualMinutes,
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      {/* 1. Daily Completion Trend */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          1. Daily Task Completion Trend
        </h3>
        <DualBarSvg
          data={data.dailyCompletionTrend.map((d) => ({
            label: d.date.slice(5),
            planned: d.planned,
            completed: d.completed,
          }))}
          labelKey="MM-DD"
        />
      </div>

      {/* 2. Weekly Productivity Trend */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          2. Weekly Productivity Trend
        </h3>
        <DualBarSvg
          data={data.weeklyProductivityTrend.map((w) => ({
            label: w.week.slice(5),
            planned: w.planned,
            completed: w.completed,
          }))}
          labelKey="ISO Week"
        />
      </div>

      {/* 3. Monthly Completion Trend */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
          3. Monthly Completion Trend
        </h3>
        <DualBarSvg
          data={data.monthlyCompletionTrend.map((m) => ({
            label: m.month,
            planned: m.planned,
            completed: m.completed,
          }))}
        />
      </div>

      {/* 4. Domain-wise Performance */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          4. Domain-Wise Performance
        </h3>
        {data.domainPerformance.length === 0 ? (
          <p className="text-xs text-slate-400">No domain tasks recorded yet.</p>
        ) : (
          <div className="space-y-2.5">
            {data.domainPerformance.map((dom) => (
              <div key={dom.domainId} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-700 dark:text-zinc-200 flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: dom.color }}
                    />
                    {dom.name}
                  </span>
                  <span className="text-slate-500 dark:text-zinc-400">
                    {dom.completed}/{dom.total} ({dom.pct}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{ width: `${dom.pct}%`, backgroundColor: dom.color }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 5. Goal Achievement Rate */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            5. Goal Achievement Rate
          </h3>
          <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {data.goalAchievementRate.completedGoals}/
            {data.goalAchievementRate.totalGoals} completed ·{' '}
            {data.goalAchievementRate.avgProgressPct}% avg
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {data.goalAchievementRate.byHorizon.map((h) => (
            <div
              key={h.horizon}
              className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3"
            >
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                {HORIZON_LABELS[h.horizon]}
              </p>
              <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">
                {h.avgProgressPct}%
              </p>
              <p className="text-[11px] text-slate-500">{h.count} goals</p>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Planned vs Completed & 7. Estimated vs Actual Time */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-5">
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            6. Planned vs Completed Summary
          </h3>
          <div className="grid grid-cols-4 gap-2 text-center">
            <div className="rounded-lg bg-slate-50 dark:bg-zinc-800/70 p-2.5">
              <div className="text-lg font-bold">{data.plannedVsCompleted.planned}</div>
              <div className="text-[11px] text-slate-500">Planned</div>
            </div>
            <div className="rounded-lg bg-emerald-50 dark:bg-emerald-950/30 p-2.5">
              <div className="text-lg font-bold text-emerald-700 dark:text-emerald-300">
                {data.plannedVsCompleted.completed}
              </div>
              <div className="text-[11px] text-emerald-600 dark:text-emerald-400">
                Completed
              </div>
            </div>
            <div className="rounded-lg bg-rose-50 dark:bg-rose-950/30 p-2.5">
              <div className="text-lg font-bold text-rose-700 dark:text-rose-300">
                {data.plannedVsCompleted.overdue}
              </div>
              <div className="text-[11px] text-rose-600 dark:text-rose-400">
                Overdue
              </div>
            </div>
            <div className="rounded-lg bg-zinc-100 dark:bg-zinc-800 p-2.5">
              <div className="text-lg font-bold text-zinc-600 dark:text-zinc-300">
                {data.plannedVsCompleted.cancelled}
              </div>
              <div className="text-[11px] text-zinc-500">Cancelled</div>
            </div>
          </div>
        </div>

        <div className="space-y-2 border-t border-slate-100 dark:border-zinc-800 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              7. Estimated vs Actual Time
            </h3>
            <span className="text-xs text-slate-500">
              {data.estimatedVsActualTime.tasksTracked} timed tasks
            </span>
          </div>
          <div className="space-y-2 text-xs">
            <div>
              <div className="flex justify-between mb-1">
                <span>Estimated ({estHrs}h)</span>
                <span>{data.estimatedVsActualTime.estimatedMinutes} mins</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-sky-500 rounded-full"
                  style={{
                    width: `${Math.round((data.estimatedVsActualTime.estimatedMinutes / maxMins) * 100)}%`,
                  }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between mb-1">
                <span>Actual ({actHrs}h)</span>
                <span>{data.estimatedVsActualTime.actualMinutes} mins</span>
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{
                    width: `${Math.round((data.estimatedVsActualTime.actualMinutes / maxMins) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 8. Overdue Trend */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          8. Overdue Task Trend
        </h3>
        <LineSparkSvg
          points={data.overdueTrend.map((d) => ({
            label: d.date.slice(5),
            value: d.overdueCount,
          }))}
        />
      </div>

      {/* 9. Annual Target Progress */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          9. Annual Target Progress
        </h3>
        {data.annualTargetProgress.length === 0 ? (
          <p className="text-xs text-slate-400">
            Create Yearly goals in Goals to track annual target rollout.
          </p>
        ) : (
          <div className="space-y-2.5">
            {data.annualTargetProgress.map((g) => (
              <div key={g.id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-zinc-200 truncate">
                    {g.title}{' '}
                    <span className="text-slate-400 font-normal">
                      · {g.domainName}
                    </span>
                  </span>
                  <span className="text-slate-500 shrink-0">
                    {GOAL_STATUS_LABELS[g.status]} · {g.progressPct}%
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${g.progressPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 10. Project Performance */}
      <div className="lg:col-span-2 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
          10. Project Performance
        </h3>
        {data.projectPerformance.length === 0 ? (
          <p className="text-xs text-slate-400">No projects recorded yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {data.projectPerformance.map((p) => (
              <div
                key={p.id}
                className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3.5 space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {p.name}
                    </p>
                    <p className="text-[11px] text-slate-500">{p.domainName}</p>
                  </div>
                  <span className="rounded bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-medium">
                    {p.status}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>
                    {p.completedTasks}/{p.totalTasks} tasks
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-zinc-200">
                    {p.progressPct}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 rounded-full"
                    style={{ width: `${p.progressPct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
