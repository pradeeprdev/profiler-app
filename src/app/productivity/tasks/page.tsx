'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import { QuickTaskBar } from '../../../components/productivity/QuickTaskBar';
import { TaskDetailDrawer } from '../../../components/productivity/TaskDetailDrawer';
import {
  isTaskDueToday,
  isTaskOverdue,
  PRIORITY_LABELS,
  priorityBadgeClass,
  statusBadgeClass,
  TASK_STATUS_LABELS,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  ProductivityDomainDto,
  ProductivityGoalDto,
  ProductivityProjectDto,
  ProductivityTaskDto,
  TaskPriority,
  TaskStatus,
} from '../../../shared/types';
import { TableSkeleton } from '../../../shared/ui';

const KANBAN_STATUSES: TaskStatus[] = [
  TaskStatus.BACKLOG,
  TaskStatus.TODO,
  TaskStatus.IN_PROGRESS,
  TaskStatus.BLOCKED,
  TaskStatus.COMPLETED,
];

function TasksContent() {
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [projects, setProjects] = useState<ProductivityProjectDto[]>([]);
  const [goals, setGoals] = useState<ProductivityGoalDto[]>([]);
  const [tasks, setTasks] = useState<ProductivityTaskDto[]>([]);
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [search, setSearch] = useState('');
  const [domainFilter, setDomainFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedTask, setSelectedTask] = useState<ProductivityTaskDto | null>(null);
  const [dragTaskId, setDragTaskId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (search.trim()) qs.set('search', search.trim());
      if (domainFilter) qs.set('domainId', domainFilter);
      if (priorityFilter) qs.set('priority', priorityFilter);
      if (statusFilter) qs.set('status', statusFilter);

      const [doms, projs, gls, tsks] = await Promise.all([
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
        apiFetch<ProductivityProjectDto[]>('/productivity/projects'),
        apiFetch<ProductivityGoalDto[]>('/productivity/goals'),
        apiFetch<ProductivityTaskDto[]>(`/productivity/tasks?${qs.toString()}`),
      ]);
      setDomains(doms);
      setProjects(projs);
      setGoals(gls);
      setTasks(tsks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load tasks');
    } finally {
      setLoading(false);
    }
  }, [search, domainFilter, priorityFilter, statusFilter]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function toggleComplete(task: ProductivityTaskDto) {
    try {
      if (task.status === TaskStatus.COMPLETED) {
        await apiFetch(`/productivity/tasks/${task.id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: TaskStatus.TODO, progress: 0 }),
        });
      } else {
        await apiFetch(`/productivity/tasks/${task.id}/complete`, {
          method: 'POST',
          body: JSON.stringify({}),
        });
      }
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update task');
    }
  }

  async function moveTaskToStatus(taskId: string, nextStatus: TaskStatus) {
    try {
      if (nextStatus === TaskStatus.COMPLETED) {
        await apiFetch(`/productivity/tasks/${taskId}/complete`, {
          method: 'POST',
          body: JSON.stringify({}),
        });
      } else {
        await apiFetch(`/productivity/tasks/${taskId}`, {
          method: 'PATCH',
          body: JSON.stringify({ status: nextStatus }),
        });
      }
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to change status');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Tasks Workspace
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Manage recurring tasks, nested subtasks, dependencies, and measurable KPI targets.
          </p>
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`px-3 py-1.5 rounded-md font-medium ${
              viewMode === 'list'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-zinc-300'
            }`}
          >
            List View
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            className={`px-3 py-1.5 rounded-md font-medium ${
              viewMode === 'kanban'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-zinc-300'
            }`}
          >
            Kanban Board
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-4 py-2 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <QuickTaskBar
        domains={domains}
        defaultDomainId={domainFilter || null}
        onCreated={loadAll}
      />

      {/* Filter Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tasks..."
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-1.5 text-sm"
        />
        <select
          value={domainFilter}
          onChange={(e) => setDomainFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
        >
          <option value="">All Domains</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
        >
          <option value="">All Priorities</option>
          {Object.values(TaskPriority).map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
        >
          <option value="">All Statuses</option>
          {Object.values(TaskStatus).map((s) => (
            <option key={s} value={s}>
              {TASK_STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={6} />
      ) : viewMode === 'list' ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden">
          {tasks.length === 0 ? (
            <p className="p-8 text-center text-sm text-slate-400">
              No tasks match your current filters.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {tasks.map((t) => {
                const overdue = isTaskOverdue(t);
                const dueToday = isTaskDueToday(t);
                return (
                  <div
                    key={t.id}
                    className={`p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition-colors ${
                      overdue
                        ? 'bg-rose-50/40 dark:bg-rose-950/15'
                        : dueToday
                          ? 'bg-amber-50/40 dark:bg-amber-950/15'
                          : ''
                    }`}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      <input
                        type="checkbox"
                        checked={t.status === TaskStatus.COMPLETED}
                        onChange={() => toggleComplete(t)}
                        className="mt-1 rounded border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() => setSelectedTask(t)}
                        className="text-left min-w-0"
                      >
                        <p
                          className={`text-sm font-medium ${
                            t.status === TaskStatus.COMPLETED
                              ? 'line-through text-slate-400'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {t.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-1 text-[11px] text-slate-500">
                          {t.domain ? (
                            <span className="inline-flex items-center gap-1">
                              <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: t.domain.color }}
                              />
                              {t.domain.name}
                            </span>
                          ) : null}
                          {t.project ? <span>· {t.project.name}</span> : null}
                          {t.dueDate ? (
                            <span
                              className={
                                overdue
                                  ? 'text-rose-600 dark:text-rose-400 font-medium'
                                  : dueToday
                                    ? 'text-amber-700 dark:text-amber-400 font-medium'
                                    : ''
                              }
                            >
                              {overdue
                                ? `Overdue (${t.dueDate.slice(0, 10)})`
                                : dueToday
                                  ? 'Due Today'
                                  : `Due ${t.dueDate.slice(0, 10)}`}
                            </span>
                          ) : null}
                          {t.recurrenceFrequency !== 'NONE' ? (
                            <span className="rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-300 px-1.5 py-0.5">
                              Repeats {t.recurrenceFrequency}
                            </span>
                          ) : null}
                          {t.isBlockedByDependencies ? (
                            <span className="rounded bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-300 px-1.5 py-0.5">
                              Blocked by prerequisite
                            </span>
                          ) : null}
                        </div>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 pl-7 sm:pl-0">
                      {t.subtasks && t.subtasks.length > 0 ? (
                        <span className="text-[11px] text-slate-400">
                          {t.subtasks.filter((s) => s.isCompleted).length}/
                          {t.subtasks.length} sub
                        </span>
                      ) : null}
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${priorityBadgeClass(t.priority)}`}
                      >
                        {t.priority}
                      </span>
                      <span
                        className={`rounded border px-2 py-0.5 text-[10px] font-medium ${statusBadgeClass(t.status)}`}
                      >
                        {TASK_STATUS_LABELS[t.status]}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="min-w-[960px] grid grid-cols-5 gap-3">
            {KANBAN_STATUSES.map((status) => {
              const colTasks = tasks.filter((t) => t.status === status);
              return (
                <div
                  key={status}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragTaskId) {
                      moveTaskToStatus(dragTaskId, status);
                      setDragTaskId(null);
                    }
                  }}
                  className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/60 p-3 flex flex-col gap-2.5 min-h-[380px]"
                >
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-semibold text-slate-700 dark:text-zinc-200">
                      {TASK_STATUS_LABELS[status]}
                    </span>
                    <span className="text-xs text-slate-400">{colTasks.length}</span>
                  </div>

                  <div className="space-y-2">
                    {colTasks.map((t) => (
                      <div
                        key={t.id}
                        draggable
                        onDragStart={() => setDragTaskId(t.id)}
                        onClick={() => setSelectedTask(t)}
                        className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-3 space-y-1.5 cursor-grab hover:border-indigo-400"
                      >
                        <p className="text-xs font-medium text-slate-900 dark:text-white">
                          {t.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] ${priorityBadgeClass(t.priority)}`}
                          >
                            {t.priority}
                          </span>
                          {t.dueDate ? (
                            <span className="text-[10px] text-slate-500">
                              {t.dueDate.slice(0, 10)}
                            </span>
                          ) : null}
                        </div>
                        {t.domain ? (
                          <p className="text-[10px] text-slate-400 flex items-center gap-1">
                            <span
                              className="h-1.5 w-1.5 rounded-full"
                              style={{ backgroundColor: t.domain.color }}
                            />
                            {t.domain.name}
                          </p>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <TaskDetailDrawer
        task={selectedTask}
        domains={domains}
        projects={projects}
        goals={goals}
        allTasks={tasks}
        onClose={() => setSelectedTask(null)}
        onUpdated={(u) => {
          setSelectedTask(u);
          loadAll();
        }}
        onDeleted={() => {
          setSelectedTask(null);
          loadAll();
        }}
      />
    </div>
  );
}

export default function TasksPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <TasksContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
