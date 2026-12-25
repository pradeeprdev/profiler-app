'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import {
  formatMetricValue,
  shiftIsoDate,
  todayIsoDate,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  GoalHorizon,
  ProductivityDomainDto,
  ProductivityGoalDto,
  ProductivityTaskDto,
  TargetMetricDto,
  TaskStatus,
} from '../../../shared/types';
import { CardGridSkeleton } from '../../../shared/ui';

function getMondayOfWeek(isoDate: string): string {
  const d = new Date(`${isoDate}T00:00:00.000Z`);
  const dow = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() - (dow - 1));
  return d.toISOString().slice(0, 10);
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function CalendarContent() {
  const [tab, setTab] = useState<'weekly' | 'monthly' | 'yearly'>('weekly');
  const [anchorDate, setAnchorDate] = useState(todayIsoDate());
  const [tasks, setTasks] = useState<ProductivityTaskDto[]>([]);
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [goals, setGoals] = useState<ProductivityGoalDto[]>([]);
  const [metrics, setMetrics] = useState<TargetMetricDto[]>([]);
  const [loading, setLoading] = useState(true);

  const loadPlanner = useCallback(async () => {
    setLoading(true);
    try {
      const [tsks, doms, gls, mts] = await Promise.all([
        apiFetch<ProductivityTaskDto[]>('/productivity/tasks'),
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
        apiFetch<ProductivityGoalDto[]>('/productivity/goals'),
        apiFetch<TargetMetricDto[]>('/productivity/metrics'),
      ]);
      setTasks(tsks);
      setDomains(doms);
      setGoals(gls);
      setMetrics(mts);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPlanner();
  }, [loadPlanner]);

  const weekMonday = getMondayOfWeek(anchorDate);
  const weekDays = Array.from({ length: 7 }, (_, i) =>
    shiftIsoDate(weekMonday, i),
  );

  const anchorYear = Number(anchorDate.slice(0, 4));
  const anchorMonthIndex = Number(anchorDate.slice(5, 7)) - 1;
  const daysInMonth = new Date(
    Date.UTC(anchorYear, anchorMonthIndex + 1, 0),
  ).getUTCDate();
  const firstDow =
    (new Date(Date.UTC(anchorYear, anchorMonthIndex, 1)).getUTCDay() + 6) % 7;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Planning Calendar
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Weekly Mon–Sun domain execution, Monthly calendar overview, and 12-month Annual roadmap.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5 text-xs">
            {(['weekly', 'monthly', 'yearly'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`px-3 py-1.5 rounded-md font-medium capitalize ${
                  tab === t
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-zinc-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <input
            type="date"
            value={anchorDate}
            onChange={(e) => e.target.value && setAnchorDate(e.target.value)}
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-xs"
          />
        </div>
      </div>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : tab === 'weekly' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-7 gap-3">
            {weekDays.map((day) => {
              const dayTasks = tasks.filter(
                (t) => t.dueDate && t.dueDate.slice(0, 10) === day,
              );
              const label = new Date(`${day}T00:00:00.000Z`).toLocaleDateString(
                undefined,
                { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' },
              );
              return (
                <div
                  key={day}
                  className={`rounded-xl border p-3 space-y-2.5 ${
                    day === todayIsoDate()
                      ? 'border-indigo-400 bg-indigo-50/30 dark:bg-indigo-950/20'
                      : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900'
                  }`}
                >
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-1.5">
                    <span className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
                      {label}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {dayTasks.filter((t) => t.status === TaskStatus.COMPLETED).length}/
                      {dayTasks.length}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    {dayTasks.length === 0 ? (
                      <p className="text-[11px] text-slate-400">No tasks</p>
                    ) : (
                      dayTasks.map((t) => (
                        <div
                          key={t.id}
                          className="rounded-md border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950 p-2 text-[11px]"
                        >
                          <p
                            className={
                              t.status === TaskStatus.COMPLETED
                                ? 'line-through text-slate-400'
                                : 'font-medium text-slate-800 dark:text-zinc-100'
                            }
                          >
                            {t.title}
                          </p>
                          {t.domain ? (
                            <p className="text-[10px] text-slate-500 mt-0.5">
                              {t.domain.name}
                            </p>
                          ) : null}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Weekly Targets */}
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Weekly Targets & Measurable KPIs
            </h2>
            {metrics.length === 0 ? (
              <p className="text-xs text-slate-400">
                Add measurable targets (Jobs Applied, Client Outreach, Sales, etc.) in Goals & KPIs.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                {metrics.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold truncate">{m.name}</span>
                      <span className="text-indigo-600 dark:text-indigo-400 font-bold">
                        {m.achievementPct}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-300">
                      {formatMetricValue(m.currentValue, m.measurementType, m.unit)}{' '}
                      / {formatMetricValue(m.targetValue, m.measurementType, m.unit)}
                    </p>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${m.achievementPct}%` }}
                      />
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Remaining:{' '}
                      {formatMetricValue(
                        m.remainingValue,
                        m.measurementType,
                        m.unit,
                      )}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : tab === 'monthly' ? (
        <div className="space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
              {MONTH_NAMES[anchorMonthIndex]} {anchorYear}
            </h2>
            <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold text-slate-400 mb-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDow }).map((_, i) => (
                <div key={`pad-${i}`} className="min-h-[78px]" />
              ))}
              {Array.from({ length: daysInMonth }, (_, idx) => {
                const dayNum = idx + 1;
                const iso = `${anchorYear}-${String(anchorMonthIndex + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const dayTasks = tasks.filter(
                  (t) => t.dueDate && t.dueDate.slice(0, 10) === iso,
                );
                return (
                  <div
                    key={iso}
                    className={`min-h-[82px] rounded-lg border p-2 space-y-1 ${
                      iso === todayIsoDate()
                        ? 'border-indigo-400 bg-indigo-50/30 dark:bg-indigo-950/20'
                        : 'border-slate-200 dark:border-zinc-800'
                    }`}
                  >
                    <div className="flex justify-between text-[11px] font-semibold">
                      <span>{dayNum}</span>
                      {dayTasks.length > 0 ? (
                        <span className="text-slate-400">{dayTasks.length}</span>
                      ) : null}
                    </div>
                    <div className="space-y-0.5">
                      {dayTasks.slice(0, 2).map((t) => (
                        <div
                          key={t.id}
                          className="truncate text-[10px] rounded bg-slate-100 dark:bg-zinc-800 px-1 py-0.5"
                        >
                          {t.title}
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h3 className="text-sm font-semibold">Monthly Goals</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {goals
                .filter((g) => g.horizon === GoalHorizon.MONTHLY)
                .map((g) => (
                  <div
                    key={g.id}
                    className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-1.5"
                  >
                    <p className="text-xs font-semibold">{g.title}</p>
                    <p className="text-[11px] text-slate-500">
                      {g.domain?.name} · {g.effectiveProgress}%
                    </p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {MONTH_NAMES.map((mName, idx) => {
              const monthKey = `${anchorYear}-${String(idx + 1).padStart(2, '0')}`;
              const monthTasks = tasks.filter(
                (t) => t.dueDate && t.dueDate.slice(0, 7) === monthKey,
              );
              const done = monthTasks.filter(
                (t) => t.status === TaskStatus.COMPLETED,
              ).length;
              const pct =
                monthTasks.length > 0
                  ? Math.round((done / monthTasks.length) * 100)
                  : 0;
              return (
                <div
                  key={mName}
                  className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">{mName}</h3>
                    <span className="text-xs text-slate-500">{pct}%</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    {done}/{monthTasks.length} planned tasks
                  </p>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold">
              Annual Objectives & Yearly Goals ({anchorYear})
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {domains.map((d) => (
                <div
                  key={d.id}
                  className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3"
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: d.color }}
                    />
                    <span>{d.name}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {d.annualObjective || 'No annual objective set yet.'}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function CalendarPlannerPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <CalendarContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
