'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import { QuickTaskBar } from '../../../components/productivity/QuickTaskBar';
import { TaskDetailDrawer } from '../../../components/productivity/TaskDetailDrawer';
import {
  isTaskOverdue,
  priorityBadgeClass,
  shiftIsoDate,
  todayIsoDate,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  ProductivityDomainDto,
  ProductivityGoalDto,
  ProductivityProjectDto,
  ProductivityReviewDto,
  ProductivityTaskDto,
  ReviewPeriodType,
  TaskStatus,
} from '../../../shared/types';
import { CardGridSkeleton, Skeleton } from '../../../shared/ui';

function MyDayContent() {
  const [selectedDate, setSelectedDate] = useState(todayIsoDate());
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [projects, setProjects] = useState<ProductivityProjectDto[]>([]);
  const [goals, setGoals] = useState<ProductivityGoalDto[]>([]);
  const [tasks, setTasks] = useState<ProductivityTaskDto[]>([]);
  const [viewMode, setViewMode] = useState<'domains' | 'timeline'>('domains');
  const [selectedTask, setSelectedTask] = useState<ProductivityTaskDto | null>(null);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);
  const [inlineDomainDrafts, setInlineDomainDrafts] = useState<Record<string, string>>({});
  const [dailyNotes, setDailyNotes] = useState('');
  const [dailyAchievement, setDailyAchievement] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDay = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [doms, projs, gls, dayTasks, dailyRev] = await Promise.all([
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
        apiFetch<ProductivityProjectDto[]>('/productivity/projects'),
        apiFetch<ProductivityGoalDto[]>('/productivity/goals'),
        apiFetch<ProductivityTaskDto[]>(
          `/productivity/tasks?dueFrom=${selectedDate}&dueTo=${selectedDate}`,
        ),
        apiFetch<ProductivityReviewDto>(
          `/productivity/reviews?periodType=${ReviewPeriodType.DAILY}&periodKey=${selectedDate}`,
        ),
      ]);
      setDomains(doms);
      setProjects(projs);
      setGoals(gls);
      setTasks(dayTasks);
      setDailyNotes(dailyRev.notes || '');
      setDailyAchievement(dailyRev.biggestAchievement || '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load daily planner');
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useEffect(() => {
    loadDay();
  }, [loadDay]);

  async function toggleTaskComplete(task: ProductivityTaskDto) {
    try {
      if (task.status === TaskStatus.COMPLETED) {
        await apiFetch(`/productivity/tasks/${task.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: TaskStatus.TODO, progress: 0 }),
        });
      } else {
        await apiFetch(`/productivity/tasks/${task.id}/complete`, {
          method: 'POST',
          body: JSON.stringify({ completedForDate: selectedDate }),
        });
      }
      await loadDay();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update task');
    }
  }

  async function handleInlineCreate(domainId: string | null) {
    const key = domainId ?? '__general';
    const title = (inlineDomainDrafts[key] ?? '').trim();
    if (!title) return;
    try {
      await apiFetch('/productivity/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title,
          domainId,
          dueDate: selectedDate,
          status: TaskStatus.TODO,
        }),
      });
      setInlineDomainDrafts((prev) => ({ ...prev, [key]: '' }));
      await loadDay();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add task');
    }
  }

  async function handleDropOnDomain(targetDomainId: string | null) {
    if (!dragTaskId) return;
    try {
      await apiFetch(`/productivity/tasks/${dragTaskId}`, {
        method: 'PATCH',
        body: JSON.stringify({ domainId: targetDomainId }),
      });
      setDragTaskId(null);
      await loadDay();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to move task');
    }
  }

  async function handleSaveDailyJournal() {
    setSavingNotes(true);
    try {
      await apiFetch('/productivity/reviews', {
        method: 'PUT',
        body: JSON.stringify({
          periodType: ReviewPeriodType.DAILY,
          periodKey: selectedDate,
          biggestAchievement: dailyAchievement,
          notes: dailyNotes,
        }),
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save daily notes');
    } finally {
      setSavingNotes(false);
    }
  }

  const completedCount = tasks.filter(
    (t) => t.status === TaskStatus.COMPLETED,
  ).length;

  const columns: Array<{ id: string | null; name: string; color: string }> = [
    ...domains.map((d) => ({ id: d.id, name: d.name, color: d.color })),
    ...(tasks.some((t) => !t.domainId)
      ? [{ id: null, name: 'General / Unassigned', color: '#64748b' }]
      : []),
  ];

  const timeBlockedTasks = [...tasks]
    .filter((t) => t.startTime)
    .sort((a, b) => (a.startTime ?? '').localeCompare(b.startTime ?? ''));
  const unscheduledDayTasks = tasks.filter((t) => !t.startTime);

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            My Day — Daily Planner
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            {completedCount}/{tasks.length} tasks completed on {selectedDate}. Drag
            tasks across domains or switch to Time-Blocking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setSelectedDate(shiftIsoDate(selectedDate, -1))}
              className="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-md"
            >
              ← Prev
            </button>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="bg-transparent px-2 py-1 text-xs font-medium focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setSelectedDate(todayIsoDate())}
              className="px-2.5 py-1.5 text-indigo-600 dark:text-indigo-400 font-medium hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-md"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setSelectedDate(shiftIsoDate(selectedDate, 1))}
              className="px-2.5 py-1.5 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-md"
            >
              Next →
            </button>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('domains')}
              className={`px-3 py-1.5 rounded-md font-medium ${
                viewMode === 'domains'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-zinc-300'
              }`}
            >
              By Domain
            </button>
            <button
              type="button"
              onClick={() => setViewMode('timeline')}
              className={`px-3 py-1.5 rounded-md font-medium ${
                viewMode === 'timeline'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 dark:text-zinc-300'
              }`}
            >
              Time Blocking
            </button>
          </div>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-4 py-2 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <QuickTaskBar
        domains={domains}
        defaultDueDate={selectedDate}
        onCreated={loadDay}
      />

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-48" />
          <CardGridSkeleton count={4} />
        </div>
      ) : viewMode === 'domains' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {columns.map((col) => {
            const colKey = col.id ?? '__general';
            const colTasks = tasks.filter((t) => (t.domainId ?? null) === col.id);
            return (
              <div
                key={colKey}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDropOnDomain(col.id)}
                className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col gap-3 min-h-[260px]"
              >
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-zinc-800 pb-2.5">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="h-2.5 w-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: col.color }}
                    />
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {col.name}
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">{colTasks.length}</span>
                </div>

                <div className="flex-1 space-y-2">
                  {colTasks.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3">
                      Drop or add a task for {col.name}
                    </p>
                  ) : (
                    colTasks.map((t) => {
                      const overdue = isTaskOverdue(t);
                      return (
                        <div
                          key={t.id}
                          draggable
                          onDragStart={() => setDragTaskId(t.id)}
                          className={`rounded-lg border p-2.5 transition-colors cursor-grab ${
                            t.status === TaskStatus.COMPLETED
                              ? 'border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/40 opacity-70'
                              : overdue
                                ? 'border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20'
                                : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 hover:border-indigo-300 dark:hover:border-indigo-700'
                          }`}
                        >
                          <div className="flex items-start gap-2">
                            <input
                              type="checkbox"
                              checked={t.status === TaskStatus.COMPLETED}
                              onChange={() => toggleTaskComplete(t)}
                              className="mt-1 rounded border-slate-300"
                            />
                            <button
                              type="button"
                              onClick={() => setSelectedTask(t)}
                              className="text-left flex-1 min-w-0"
                            >
                              <p
                                className={`text-xs font-medium ${
                                  t.status === TaskStatus.COMPLETED
                                    ? 'line-through text-slate-400'
                                    : 'text-slate-800 dark:text-zinc-100'
                                }`}
                              >
                                {t.title}
                              </p>
                              <div className="flex flex-wrap items-center gap-1.5 mt-1">
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[10px] ${priorityBadgeClass(t.priority)}`}
                                >
                                  {t.priority}
                                </span>
                                {t.startTime ? (
                                  <span className="text-[10px] text-slate-500">
                                    {t.startTime}
                                    {t.endTime ? `–${t.endTime}` : ''}
                                  </span>
                                ) : null}
                                {t.targetValue ? (
                                  <span className="text-[10px] text-indigo-600 dark:text-indigo-400">
                                    {t.achievedValue ?? 0}/{t.targetValue}
                                    {t.unit ? ` ${t.unit}` : ''}
                                  </span>
                                ) : null}
                              </div>
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="flex gap-1.5 pt-2 border-t border-slate-100 dark:border-zinc-800">
                  <input
                    type="text"
                    value={inlineDomainDrafts[colKey] ?? ''}
                    onChange={(e) =>
                      setInlineDomainDrafts((prev) => ({
                        ...prev,
                        [colKey]: e.target.value,
                      }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleInlineCreate(col.id);
                      }
                    }}
                    placeholder={`+ Add to ${col.name}`}
                    className="flex-1 rounded-md border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1 text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleInlineCreate(col.id)}
                    className="rounded-md bg-slate-900 dark:bg-zinc-700 px-2.5 py-1 text-xs text-white"
                  >
                    Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Time-Blocked Schedule
            </h2>
            {timeBlockedTasks.length === 0 ? (
              <p className="text-xs text-slate-400">
                No time-blocked tasks yet. Click any task to assign Start & End
                times.
              </p>
            ) : (
              <div className="space-y-2">
                {timeBlockedTasks.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTask(t)}
                    className="w-full text-left rounded-lg border border-slate-200 dark:border-zinc-800 p-3 flex items-center justify-between hover:border-indigo-400"
                  >
                    <div className="flex items-center gap-3">
                      <span className="rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 px-2 py-1 text-xs font-mono">
                        {t.startTime}
                        {t.endTime ? `–${t.endTime}` : ''}
                      </span>
                      <span className="text-sm font-medium">{t.title}</span>
                    </div>
                    {t.domain ? (
                      <span className="text-xs text-slate-500">{t.domain.name}</span>
                    ) : null}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Unscheduled Time Slots ({unscheduledDayTasks.length})
            </h2>
            <div className="space-y-2">
              {unscheduledDayTasks.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTask(t)}
                  className="w-full text-left rounded-lg border border-slate-200 dark:border-zinc-800 p-3 flex items-center justify-between hover:border-indigo-400"
                >
                  <span className="text-sm font-medium">{t.title}</span>
                  <span className="text-xs text-indigo-600 dark:text-indigo-400">
                    Assign time →
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Daily Journal & Achievement */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Daily Achievements & Notes ({selectedDate})
          </h2>
          <button
            type="button"
            onClick={handleSaveDailyJournal}
            disabled={savingNotes}
            className="rounded-lg bg-slate-900 dark:bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white disabled:opacity-50"
          >
            {savingNotes ? 'Saving...' : 'Save Daily Log'}
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-zinc-400 mb-1">
              Biggest Daily Achievement / Win
            </label>
            <input
              type="text"
              value={dailyAchievement}
              onChange={(e) => setDailyAchievement(e.target.value)}
              placeholder="e.g. Completed system design mock + shipped checkout fix"
              className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-zinc-400 mb-1">
              Daily Notes & Blockers
            </label>
            <input
              type="text"
              value={dailyNotes}
              onChange={(e) => setDailyNotes(e.target.value)}
              placeholder="Key observations or energy notes..."
              className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>
        </div>
      </div>

      <TaskDetailDrawer
        task={selectedTask}
        domains={domains}
        projects={projects}
        goals={goals}
        allTasks={tasks}
        onClose={() => setSelectedTask(null)}
        onUpdated={(u) => {
          setSelectedTask(u);
          loadDay();
        }}
        onDeleted={() => {
          setSelectedTask(null);
          loadDay();
        }}
      />
    </div>
  );
}

export default function MyDayPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <MyDayContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
