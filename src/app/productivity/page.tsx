'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { QuickTaskBar } from '../../components/productivity/QuickTaskBar';
import {
  formatMetricValue,
  priorityBadgeClass,
  statusBadgeClass,
  TASK_STATUS_LABELS,
} from '../../components/productivity/productivity-helpers';
import { apiFetch } from '../../lib/api';
import {
  AuthenticatedUser,
  CommandCenterOverviewDto,
  ProductivityDomainDto,
  TaskStatus,
} from '../../shared/types';
import { CardGridSkeleton, Skeleton } from '../../shared/ui';

function CommandCenterContent({ user }: { user: AuthenticatedUser }) {
  const [overview, setOverview] = useState<CommandCenterOverviewDto | null>(null);
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [initializing, setInitializing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, doms] = await Promise.all([
        apiFetch<CommandCenterOverviewDto>('/productivity/analytics/command-center'),
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
      ]);
      setOverview(ov);
      setDomains(doms);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load command center',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleInitDefaultDomains() {
    setInitializing(true);
    setError(null);
    try {
      await apiFetch('/productivity/domains/defaults', { method: 'POST' });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize domains');
    } finally {
      setInitializing(false);
    }
  }

  async function handleQuickComplete(taskId: string) {
    try {
      await apiFetch(`/productivity/tasks/${taskId}/complete`, {
        method: 'POST',
        body: JSON.stringify({}),
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete task');
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <CardGridSkeleton count={4} />
        <CardGridSkeleton count={2} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
            Personal Operating System · {overview?.todayDate}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white mt-0.5">
            Command Center
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Plan, execute, track measurable KPIs, and review weekly progress for{' '}
            {user.fullName}.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            href="/productivity/my-day"
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-500"
          >
            Open My Day
          </Link>
          <Link
            href="/productivity/reviews"
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800"
          >
            Weekly Review
          </Link>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {domains.length === 0 ? (
        <div className="rounded-xl border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/70 dark:bg-indigo-950/25 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-indigo-950 dark:text-indigo-200">
              Start by initializing your 8 core Life Domains
            </h2>
            <p className="text-xs text-indigo-700 dark:text-indigo-300 mt-1">
              Career / Job, Business, Freelancing, Trading / Investing, Learning &
              Development, Personal, Health & Fitness, and Finance. You can also
              create custom domains anytime.
            </p>
          </div>
          <button
            type="button"
            onClick={handleInitDefaultDomains}
            disabled={initializing}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50 shrink-0"
          >
            {initializing ? 'Initializing...' : 'Initialize 8 Default Domains'}
          </button>
        </div>
      ) : null}

      <QuickTaskBar domains={domains} onCreated={loadData} />

      {/* Top Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Today Completion
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
            {overview?.todayCompletionPct ?? 0}%
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {overview?.todayCompletedTasks ?? 0} of {overview?.todayTotalTasks ?? 0}{' '}
            tasks done
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Pending Tasks
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
            {overview?.pendingTasks ?? 0}
          </p>
          <Link
            href="/productivity/tasks"
            className="text-xs text-indigo-600 dark:text-indigo-400 mt-1 inline-block hover:underline"
          >
            View all tasks
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-500">
            Overdue Tasks
          </p>
          <p className="text-2xl font-bold text-rose-600 dark:text-rose-400 mt-1.5">
            {overview?.overdueTasks ?? 0}
          </p>
          <Link
            href="/productivity/inbox"
            className="text-xs text-rose-600 dark:text-rose-400 mt-1 inline-block hover:underline"
          >
            Triage / carry forward
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Weekly Execution
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
            {overview?.weeklyProgressPct ?? 0}%
          </p>
          <Link
            href="/productivity/calendar"
            className="text-xs text-slate-500 mt-1 inline-block hover:underline"
          >
            Weekly planner
          </Link>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 col-span-2 lg:col-span-1">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Monthly Execution
          </p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1.5">
            {overview?.monthlyProgressPct ?? 0}%
          </p>
          <Link
            href="/productivity/analytics"
            className="text-xs text-slate-500 mt-1 inline-block hover:underline"
          >
            10 Analytics charts
          </Link>
        </div>
      </div>

      {/* Main 2-column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 cols: Upcoming Deadlines + Active Goals + Measurable KPIs */}
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Upcoming Deadlines
              </h2>
              <Link
                href="/productivity/tasks"
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage Tasks →
              </Link>
            </div>
            {!overview?.upcomingDeadlines.length ? (
              <p className="text-xs text-slate-400 py-4">
                No upcoming dated tasks. Add one above using natural language!
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {overview.upcomingDeadlines.map((t) => (
                  <div
                    key={t.id}
                    className="py-2.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <button
                        type="button"
                        onClick={() => handleQuickComplete(t.id)}
                        title="Mark completed"
                        className="h-4 w-4 rounded border border-slate-300 dark:border-zinc-600 hover:border-indigo-500 shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-800 dark:text-zinc-100 truncate">
                          {t.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                          {t.domain ? (
                            <span className="inline-flex items-center gap-1">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: t.domain.color }}
                              />
                              {t.domain.name}
                            </span>
                          ) : null}
                          {t.dueDate ? <span>Due {t.dueDate.slice(0, 10)}</span> : null}
                          {t.startTime ? <span>{t.startTime}</span> : null}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${priorityBadgeClass(t.priority)}`}
                      >
                        {t.priority}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${statusBadgeClass(t.status)}`}
                      >
                        {TASK_STATUS_LABELS[t.status as TaskStatus]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Measurable Targets & KPI Pace
              </h2>
              <Link
                href="/productivity/goals"
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Update KPIs →
              </Link>
            </div>
            {!overview?.metricsHighlights.length ? (
              <p className="text-xs text-slate-400 py-3">
                No KPIs defined yet. Create numeric targets (e.g. Jobs Applied,
                Sales ₹, DSA count) in Goals & KPIs.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {overview.metricsHighlights.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3.5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-800 dark:text-zinc-100 truncate">
                        {m.name}
                      </p>
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                        {m.achievementPct}%
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 dark:text-zinc-300">
                      {formatMetricValue(
                        m.currentValue,
                        m.measurementType,
                        m.unit,
                      )}{' '}
                      /{' '}
                      {formatMetricValue(
                        m.targetValue,
                        m.measurementType,
                        m.unit,
                      )}
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600"
                        style={{ width: `${m.achievementPct}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[11px] text-slate-400">
                      <span>
                        Rem:{' '}
                        {formatMetricValue(
                          m.remainingValue,
                          m.measurementType,
                          m.unit,
                        )}
                      </span>
                      {m.dailyAverageRequired !== null ? (
                        <span>
                          Pace: {m.dailyAverageRequired}/day
                        </span>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right col: Smart Suggestions, Domain Performance, Active Goals */}
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Smart Priorities & Alerts
            </h2>
            <div className="space-y-2.5">
              {overview?.smartSuggestions.map((s, idx) => (
                <div
                  key={`${s.kind}-${idx}`}
                  className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-3"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                    {s.kind.replace('_', ' ')}
                  </p>
                  <p className="text-xs font-semibold text-slate-800 dark:text-zinc-100 mt-0.5">
                    {s.title}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-zinc-400 mt-0.5">
                    {s.subtitle}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Domain Performance
              </h2>
              <Link
                href="/productivity/domains"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Domains →
              </Link>
            </div>
            {!overview?.domainPerformance.length ? (
              <p className="text-xs text-slate-400">No active domains yet.</p>
            ) : (
              <div className="space-y-2.5">
                {overview.domainPerformance.map((dom) => (
                  <div key={dom.id} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700 dark:text-zinc-200 flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: dom.color }}
                        />
                        {dom.name}
                      </span>
                      <span className="text-slate-500">
                        {dom.completedTasks}/{dom.totalTasks} ({dom.progressPct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${dom.progressPct}%`,
                          backgroundColor: dom.color,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                Active Goals
              </h2>
              <Link
                href="/productivity/goals"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                All Goals →
              </Link>
            </div>
            {!overview?.activeGoals.length ? (
              <p className="text-xs text-slate-400">
                No active goals yet. Start with a Yearly or Monthly goal.
              </p>
            ) : (
              <div className="space-y-2.5">
                {overview.activeGoals.slice(0, 5).map((g) => (
                  <div
                    key={g.id}
                    className="rounded-lg border border-slate-200 dark:border-zinc-800 p-2.5 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-medium text-slate-800 dark:text-zinc-100 truncate">
                        {g.title}
                      </span>
                      <span className="font-semibold text-indigo-600 dark:text-indigo-400 shrink-0">
                        {g.effectiveProgress}%
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${g.effectiveProgress}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function ProductivityOverviewPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <CommandCenterContent user={user} />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
