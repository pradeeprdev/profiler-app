'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import { QuickTaskBar } from '../../../components/productivity/QuickTaskBar';
import { TaskDetailDrawer } from '../../../components/productivity/TaskDetailDrawer';
import {
  priorityBadgeClass,
  todayIsoDate,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  ProductivityDomainDto,
  ProductivityGoalDto,
  ProductivityProjectDto,
  ProductivityTaskDto,
} from '../../../shared/types';
import { TableSkeleton } from '../../../shared/ui';

function InboxContent() {
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [projects, setProjects] = useState<ProductivityProjectDto[]>([]);
  const [goals, setGoals] = useState<ProductivityGoalDto[]>([]);
  const [inboxTasks, setInboxTasks] = useState<ProductivityTaskDto[]>([]);
  const [overdueTasks, setOverdueTasks] = useState<ProductivityTaskDto[]>([]);
  const [selectedTask, setSelectedTask] = useState<ProductivityTaskDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [carrying, setCarrying] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    try {
      const [doms, projs, gls, inbox, overdue] = await Promise.all([
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
        apiFetch<ProductivityProjectDto[]>('/productivity/projects'),
        apiFetch<ProductivityGoalDto[]>('/productivity/goals'),
        apiFetch<ProductivityTaskDto[]>('/productivity/tasks?view=inbox'),
        apiFetch<ProductivityTaskDto[]>('/productivity/tasks?view=overdue'),
      ]);
      setDomains(doms);
      setProjects(projs);
      setGoals(gls);
      setInboxTasks(inbox);
      setOverdueTasks(overdue);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadInbox();
  }, [loadInbox]);

  async function handleCarryForward() {
    setCarrying(true);
    setMessage(null);
    try {
      const res = await apiFetch<{ updatedCount: number }>(
        '/productivity/tasks/carry-forward',
        {
          method: 'POST',
          body: JSON.stringify({ targetDate: todayIsoDate() }),
        },
      );
      setMessage(
        `Carried forward ${res.updatedCount} overdue task(s) to today (${todayIsoDate()}).`,
      );
      await loadInbox();
    } finally {
      setCarrying(false);
    }
  }

  async function scheduleForToday(taskId: string) {
    await apiFetch(`/productivity/tasks/${taskId}`, {
      method: 'PATCH',
      body: JSON.stringify({ dueDate: todayIsoDate() }),
    });
    await loadInbox();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Inbox & Overdue Triage
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Capture unscheduled thoughts rapidly and carry forward missed tasks cleanly.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCarryForward}
          disabled={carrying || overdueTasks.length === 0}
          className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-500 disabled:opacity-50"
        >
          {carrying
            ? 'Carrying Forward...'
            : `Carry Forward Overdue (${overdueTasks.length}) to Today`}
        </button>
      </div>

      {message ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30 px-4 py-2 text-xs text-emerald-700 dark:text-emerald-300">
          {message}
        </div>
      ) : null}

      <QuickTaskBar domains={domains} onCreated={loadInbox} />

      {loading ? (
        <TableSkeleton rows={6} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Unscheduled Inbox ({inboxTasks.length})
            </h2>
            {inboxTasks.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">
                Inbox zero! Unscheduled tasks appear here.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {inboxTasks.map((t) => (
                  <div
                    key={t.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTask(t)}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-sm font-medium text-slate-800 dark:text-zinc-100 truncate">
                        {t.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span
                          className={`rounded border px-1.5 py-0.5 text-[10px] ${priorityBadgeClass(t.priority)}`}
                        >
                          {t.priority}
                        </span>
                        {t.domain ? (
                          <span className="text-[11px] text-slate-500">
                            {t.domain.name}
                          </span>
                        ) : null}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => scheduleForToday(t.id)}
                      className="rounded-md border border-slate-200 dark:border-zinc-700 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800 shrink-0"
                    >
                      Move to Today
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-rose-200 dark:border-rose-900/50 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold text-rose-700 dark:text-rose-300">
              Overdue Tasks ({overdueTasks.length})
            </h2>
            {overdueTasks.length === 0 ? (
              <p className="text-xs text-slate-400 py-4">
                Zero overdue tasks right now.
              </p>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {overdueTasks.map((t) => (
                  <div
                    key={t.id}
                    className="py-3 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTask(t)}
                      className="text-left min-w-0 flex-1"
                    >
                      <p className="text-sm font-medium text-slate-800 dark:text-zinc-100 truncate">
                        {t.title}
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                        <span>Was due {t.dueDate?.slice(0, 10)}</span>
                        {t.domain ? <span>· {t.domain.name}</span> : null}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => scheduleForToday(t.id)}
                      className="rounded-md bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-2.5 py-1 text-xs font-medium text-rose-700 dark:text-rose-300 shrink-0"
                    >
                      Reschedule Today
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      <TaskDetailDrawer
        task={selectedTask}
        domains={domains}
        projects={projects}
        goals={goals}
        allTasks={[...inboxTasks, ...overdueTasks]}
        onClose={() => setSelectedTask(null)}
        onUpdated={(u) => {
          setSelectedTask(u);
          loadInbox();
        }}
        onDeleted={() => {
          setSelectedTask(null);
          loadInbox();
        }}
      />
    </div>
  );
}

export default function InboxPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <InboxContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
