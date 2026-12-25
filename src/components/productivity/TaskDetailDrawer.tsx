'use client';

import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import {
  MeasurementType,
  ProductivityDomainDto,
  ProductivityGoalDto,
  ProductivityProjectDto,
  ProductivityTaskDto,
  RecurrenceFrequency,
  TaskPriority,
  TaskStatus,
  TaskSubtaskDto,
} from '../../shared/types';
import { PRIORITY_LABELS, TASK_STATUS_LABELS } from './productivity-helpers';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function TaskDetailDrawer({
  task,
  domains,
  projects,
  goals,
  allTasks,
  onClose,
  onUpdated,
  onDeleted,
}: {
  task: ProductivityTaskDto | null;
  domains: ProductivityDomainDto[];
  projects: ProductivityProjectDto[];
  goals: ProductivityGoalDto[];
  allTasks: ProductivityTaskDto[];
  onClose: () => void;
  onUpdated: (updated: ProductivityTaskDto) => void;
  onDeleted: (taskId: string) => void;
}) {
  const [form, setForm] = useState<any>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [replyParentId, setReplyParentId] = useState<string | null>(null);
  const [childSubtaskTitle, setChildSubtaskTitle] = useState('');
  const [dependencyId, setDependencyId] = useState('');

  useEffect(() => {
    if (!task) {
      setForm(null);
      return;
    }
    setForm({
      title: task.title,
      description: task.description ?? '',
      domainId: task.domainId ?? '',
      projectId: task.projectId ?? '',
      goalId: task.goalId ?? '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      startDate: task.startDate ? task.startDate.slice(0, 10) : '',
      startTime: task.startTime ?? '',
      endTime: task.endTime ?? '',
      estimatedMinutes: task.estimatedMinutes ?? '',
      actualMinutes: task.actualMinutes ?? '',
      priority: task.priority,
      status: task.status,
      tagsText: (task.tags ?? []).join(', '),
      notes: task.notes ?? '',
      recurrenceFrequency: task.recurrenceFrequency,
      recurrenceInterval: task.recurrenceInterval ?? 1,
      recurrenceWeekdays: task.recurrenceWeekdays ?? [],
      recurrenceUntil: task.recurrenceUntil ? task.recurrenceUntil.slice(0, 10) : '',
      reminderAt: task.reminderAt ? task.reminderAt.slice(0, 16) : '',
      progress: task.progress ?? 0,
      measurementType: task.measurementType ?? MeasurementType.BINARY,
      targetValue: task.targetValue ?? '',
      achievedValue: task.achievedValue ?? '',
      unit: task.unit ?? '',
    });
    setError(null);
  }, [task]);

  if (!task || !form) return null;

  async function saveChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!task) return;
    setSaving(true);
    setError(null);
    try {
      const payload = {
        title: form.title.trim(),
        description: form.description.trim() || null,
        domainId: form.domainId || null,
        projectId: form.projectId || null,
        goalId: form.goalId || null,
        dueDate: form.dueDate || null,
        startDate: form.startDate || null,
        startTime: form.startTime || null,
        endTime: form.endTime || null,
        estimatedMinutes: form.estimatedMinutes ? Number(form.estimatedMinutes) : null,
        actualMinutes: form.actualMinutes !== '' ? Number(form.actualMinutes) : null,
        priority: form.priority,
        status: form.status,
        tags: form.tagsText
          .split(',')
          .map((s: string) => s.trim())
          .filter(Boolean),
        notes: form.notes.trim() || null,
        recurrenceFrequency: form.recurrenceFrequency,
        recurrenceInterval: Number(form.recurrenceInterval) || 1,
        recurrenceWeekdays: form.recurrenceWeekdays,
        recurrenceUntil: form.recurrenceUntil || null,
        reminderAt: form.reminderAt ? new Date(form.reminderAt).toISOString() : null,
        progress: Number(form.progress) || 0,
        measurementType: form.measurementType,
        targetValue: form.targetValue !== '' ? Number(form.targetValue) : null,
        achievedValue: form.achievedValue !== '' ? Number(form.achievedValue) : null,
        unit: form.unit.trim() || null,
      };
      const updated = await apiFetch<ProductivityTaskDto>(
        `/productivity/tasks/${task.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify(payload),
        },
      );
      onUpdated(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save task');
    } finally {
      setSaving(false);
    }
  }

  async function refreshSingleTask() {
    if (!task) return;
    const list = await apiFetch<ProductivityTaskDto[]>('/productivity/tasks');
    const latest = list.find((t) => t.id === task.id);
    if (latest) onUpdated(latest);
  }

  async function handleAddSubtask(parentSubtaskId: string | null) {
    if (!task) return;
    const title = (parentSubtaskId ? childSubtaskTitle : newSubtaskTitle).trim();
    if (!title) return;
    setError(null);
    try {
      await apiFetch(`/productivity/tasks/${task.id}/subtasks`, {
        method: 'POST',
        body: JSON.stringify({ title, parentSubtaskId }),
      });
      if (parentSubtaskId) {
        setChildSubtaskTitle('');
        setReplyParentId(null);
      } else {
        setNewSubtaskTitle('');
      }
      await refreshSingleTask();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to add subtask');
    }
  }

  async function handleToggleSubtask(sub: TaskSubtaskDto) {
    try {
      await apiFetch(`/productivity/tasks/subtasks/${sub.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ isCompleted: !sub.isCompleted }),
      });
      await refreshSingleTask();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update subtask');
    }
  }

  async function handleDeleteSubtask(subId: string) {
    try {
      await apiFetch(`/productivity/tasks/subtasks/${subId}`, {
        method: 'DELETE',
      });
      await refreshSingleTask();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove subtask');
    }
  }

  async function handleAddDependency() {
    if (!task || !dependencyId) return;
    setError(null);
    try {
      await apiFetch(`/productivity/tasks/${task.id}/dependencies`, {
        method: 'POST',
        body: JSON.stringify({ dependsOnTaskId: dependencyId }),
      });
      setDependencyId('');
      await refreshSingleTask();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to link dependency');
    }
  }

  async function handleRemoveDependency(depId: string) {
    try {
      await apiFetch(`/productivity/tasks/dependencies/${depId}`, {
        method: 'DELETE',
      });
      await refreshSingleTask();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to remove dependency');
    }
  }

  async function handleDeleteTask() {
    if (!task) return;
    try {
      await apiFetch(`/productivity/tasks/${task.id}`, { method: 'DELETE' });
      onDeleted(task.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to delete task');
    }
  }

  function renderSubtaskTree(items: TaskSubtaskDto[], depth = 0) {
    return items.map((sub) => (
      <div
        key={sub.id}
        style={{ marginLeft: `${depth * 16}px` }}
        className="space-y-1.5 border-l border-slate-200 dark:border-zinc-800 pl-2.5 py-1"
      >
        <div className="flex items-center justify-between gap-2 text-sm">
          <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
            <input
              type="checkbox"
              checked={sub.isCompleted}
              onChange={() => handleToggleSubtask(sub)}
              className="rounded border-slate-300"
            />
            <span
              className={
                sub.isCompleted
                  ? 'line-through text-slate-400 dark:text-zinc-500 truncate'
                  : 'text-slate-800 dark:text-zinc-200 truncate'
              }
            >
              {sub.title}
            </span>
          </label>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                setReplyParentId((prev) => (prev === sub.id ? null : sub.id))
              }
              className="text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              + Sub
            </button>
            <button
              type="button"
              onClick={() => handleDeleteSubtask(sub.id)}
              className="text-[11px] text-rose-500 hover:underline"
            >
              Del
            </button>
          </div>
        </div>
        {replyParentId === sub.id ? (
          <div className="flex gap-1.5 pl-4">
            <input
              type="text"
              value={childSubtaskTitle}
              onChange={(e) => setChildSubtaskTitle(e.target.value)}
              placeholder="Nested subtask..."
              className="flex-1 rounded border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => handleAddSubtask(sub.id)}
              className="rounded bg-indigo-600 px-2.5 py-1 text-xs text-white"
            >
              Add
            </button>
          </div>
        ) : null}
        {sub.childSubtasks && sub.childSubtasks.length > 0
          ? renderSubtaskTree(sub.childSubtasks, depth + 1)
          : null}
      </div>
    ));
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/45 backdrop-blur-xs">
      <div className="w-full max-w-2xl bg-white dark:bg-zinc-900 border-l border-slate-200 dark:border-zinc-800 h-full overflow-y-auto p-6 space-y-6">
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-zinc-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Task Workspace
            </p>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mt-0.5">
              {task.title}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDeleteTask}
              className="rounded-md border border-rose-200 dark:border-rose-800 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-slate-200 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-50 dark:hover:bg-zinc-800"
            >
              Close
            </button>
          </div>
        </div>

        {error ? (
          <div className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        <form onSubmit={saveChanges} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
              Task Title
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-2 text-sm"
              >
                {Object.values(TaskStatus).map((s) => (
                  <option key={s} value={s}>
                    {TASK_STATUS_LABELS[s]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Priority
              </label>
              <select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-2 text-sm"
              >
                {Object.values(TaskPriority).map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Progress ({form.progress}%)
              </label>
              <input
                type="range"
                min={0}
                max={100}
                value={form.progress}
                onChange={(e) =>
                  setForm({ ...form, progress: Number(e.target.value) })
                }
                className="w-full mt-2"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Domain
              </label>
              <select
                value={form.domainId}
                onChange={(e) => setForm({ ...form, domainId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-2 text-sm"
              >
                <option value="">None (Inbox)</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Project
              </label>
              <select
                value={form.projectId}
                onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-2 text-sm"
              >
                <option value="">None</option>
                {projects
                  .filter((p) => !form.domainId || p.domainId === form.domainId)
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Linked Goal
              </label>
              <select
                value={form.goalId}
                onChange={(e) => setForm({ ...form, goalId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-2 text-sm"
              >
                <option value="">None</option>
                {goals
                  .filter((g) => !form.domainId || g.domainId === form.domainId)
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title}
                    </option>
                  ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={form.dueDate}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Start Time
              </label>
              <input
                type="time"
                value={form.startTime}
                onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                End Time
              </label>
              <input
                type="time"
                value={form.endTime}
                onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Est / Actual (m)
              </label>
              <div className="flex gap-1">
                <input
                  type="number"
                  placeholder="Est"
                  value={form.estimatedMinutes}
                  onChange={(e) =>
                    setForm({ ...form, estimatedMinutes: e.target.value })
                  }
                  className="w-1/2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1.5 text-sm"
                />
                <input
                  type="number"
                  placeholder="Act"
                  value={form.actualMinutes}
                  onChange={(e) =>
                    setForm({ ...form, actualMinutes: e.target.value })
                  }
                  className="w-1/2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1.5 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Numeric Target + Recurrence */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-3">
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                Measurement
              </label>
              <select
                value={form.measurementType}
                onChange={(e) =>
                  setForm({ ...form, measurementType: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1.5 text-xs"
              >
                {Object.values(MeasurementType).map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                Target Value
              </label>
              <input
                type="number"
                step="any"
                value={form.targetValue}
                onChange={(e) =>
                  setForm({ ...form, targetValue: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                Achieved Value
              </label>
              <input
                type="number"
                step="any"
                value={form.achievedValue}
                onChange={(e) =>
                  setForm({ ...form, achievedValue: e.target.value })
                }
                className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                Unit
              </label>
              <input
                type="text"
                placeholder="jobs, ₹, hrs"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Recurrence
              </label>
              <select
                value={form.recurrenceFrequency}
                onChange={(e) =>
                  setForm({ ...form, recurrenceFrequency: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
              >
                {Object.values(RecurrenceFrequency).map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Repeat Every (N)
              </label>
              <input
                type="number"
                min={1}
                value={form.recurrenceInterval}
                onChange={(e) =>
                  setForm({ ...form, recurrenceInterval: Number(e.target.value) })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Repeat Until
              </label>
              <input
                type="date"
                value={form.recurrenceUntil}
                onChange={(e) =>
                  setForm({ ...form, recurrenceUntil: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
              />
            </div>
          </div>

          {form.recurrenceFrequency === RecurrenceFrequency.WEEKLY ||
          form.recurrenceFrequency === RecurrenceFrequency.CUSTOM ? (
            <div className="flex flex-wrap gap-1.5">
              {WEEKDAYS.map((day, idx) => {
                const selected = (form.recurrenceWeekdays as number[]).includes(idx);
                return (
                  <button
                    key={day}
                    type="button"
                    onClick={() => {
                      const next = selected
                        ? (form.recurrenceWeekdays as number[]).filter((d) => d !== idx)
                        : [...(form.recurrenceWeekdays as number[]), idx];
                      setForm({ ...form, recurrenceWeekdays: next });
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs border ${
                      selected
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white dark:bg-zinc-950 border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
                Reminder
              </label>
              <input
                type="datetime-local"
                value={form.reminderAt}
                onChange={(e) => setForm({ ...form, reminderAt: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-zinc-400 mb-1">
              Description & Notes
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Context, criteria, links..."
              className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save Task Details'}
            </button>
          </div>
        </form>

        {/* Subtasks */}
        <section className="space-y-2.5 border-t border-slate-200 dark:border-zinc-800 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Subtasks & Checklist
          </h3>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSubtaskTitle}
              onChange={(e) => setNewSubtaskTitle(e.target.value)}
              placeholder="Add subtask..."
              className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
            />
            <button
              type="button"
              onClick={() => handleAddSubtask(null)}
              className="rounded-lg bg-slate-900 dark:bg-zinc-700 px-3 py-1.5 text-xs font-medium text-white"
            >
              Add
            </button>
          </div>
          <div className="space-y-1">
            {task.subtasks && task.subtasks.length > 0 ? (
              renderSubtaskTree(task.subtasks)
            ) : (
              <p className="text-xs text-slate-400">No subtasks yet.</p>
            )}
          </div>
        </section>

        {/* Dependencies */}
        <section className="space-y-2.5 border-t border-slate-200 dark:border-zinc-800 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Blocked By / Prerequisites
          </h3>
          <div className="flex gap-2">
            <select
              value={dependencyId}
              onChange={(e) => setDependencyId(e.target.value)}
              className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5 text-sm"
            >
              <option value="">Select prerequisite task...</option>
              {allTasks
                .filter((t) => t.id !== task.id)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({TASK_STATUS_LABELS[t.status]})
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={handleAddDependency}
              disabled={!dependencyId}
              className="rounded-lg bg-slate-900 dark:bg-zinc-700 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            >
              Link
            </button>
          </div>
          <div className="space-y-1.5">
            {task.dependencies && task.dependencies.length > 0 ? (
              task.dependencies.map((dep) => (
                <div
                  key={dep.id}
                  className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-2 text-xs"
                >
                  <div>
                    <span className="font-medium text-slate-800 dark:text-zinc-200">
                      {dep.dependsOn.title}
                    </span>{' '}
                    <span className="text-slate-400">
                      ({TASK_STATUS_LABELS[dep.dependsOn.status]})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveDependency(dep.id)}
                    className="text-rose-500 hover:underline"
                  >
                    Unlink
                  </button>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400">No blocking dependencies.</p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
