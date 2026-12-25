'use client';

import React, { useState } from 'react';
import { apiFetch } from '../../lib/api';
import {
  ProductivityDomainDto,
  ProductivityTaskDto,
  TaskPriority,
  TaskStatus,
} from '../../shared/types';
import { PRIORITY_LABELS } from './productivity-helpers';

interface ParsedDraft {
  title: string;
  domainId: string | null;
  dueDate: string | null;
  priority: TaskPriority;
  estimatedMinutes: number | null;
  tags: string[];
}

export function QuickTaskBar({
  domains,
  defaultDomainId,
  defaultDueDate,
  onCreated,
  placeholder = 'Quick add: e.g. "Apply to 10 jobs tomorrow 45m high priority under Career #outreach"',
}: {
  domains: ProductivityDomainDto[];
  defaultDomainId?: string | null;
  defaultDueDate?: string | null;
  onCreated?: (task: ProductivityTaskDto) => void;
  placeholder?: string;
}) {
  const [input, setInput] = useState('');
  const [parsing, setParsing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ParsedDraft | null>(null);

  async function handleParse(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim()) return;
    setError(null);
    setParsing(true);
    try {
      const parsed = await apiFetch<ParsedDraft>('/productivity/tasks/parse-natural', {
        method: 'POST',
        body: JSON.stringify({ input: input.trim() }),
      });
      setDraft({
        ...parsed,
        domainId: parsed.domainId ?? defaultDomainId ?? null,
        dueDate: parsed.dueDate ?? defaultDueDate ?? null,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to parse task');
    } finally {
      setParsing(false);
    }
  }

  async function handleConfirmCreate() {
    if (!draft || !draft.title.trim()) return;
    setError(null);
    setSaving(true);
    try {
      const created = await apiFetch<ProductivityTaskDto>('/productivity/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: draft.title.trim(),
          domainId: draft.domainId,
          dueDate: draft.dueDate || null,
          priority: draft.priority,
          status: TaskStatus.TODO,
          estimatedMinutes: draft.estimatedMinutes,
          tags: draft.tags,
        }),
      });
      setInput('');
      setDraft(null);
      onCreated?.(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save task');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-3">
      <form onSubmit={handleParse} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={placeholder}
          className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={parsing || !input.trim()}
          className="rounded-lg bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-slate-800 dark:hover:bg-indigo-500 disabled:opacity-50 whitespace-nowrap"
        >
          {parsing ? 'Parsing...' : 'Parse & Review'}
        </button>
      </form>

      {error ? (
        <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
      ) : null}

      {draft ? (
        <div className="rounded-lg border border-indigo-200 dark:border-indigo-800/60 bg-indigo-50/50 dark:bg-indigo-950/20 p-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Confirm Parsed Task
            </span>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="text-xs text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              Dismiss
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                Title
              </label>
              <input
                type="text"
                value={draft.title}
                onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                Domain
              </label>
              <select
                value={draft.domainId ?? ''}
                onChange={(e) =>
                  setDraft({ ...draft, domainId: e.target.value || null })
                }
                className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-sm"
              >
                <option value="">Inbox (No domain)</option>
                {domains.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={draft.dueDate ? draft.dueDate.slice(0, 10) : ''}
                onChange={(e) =>
                  setDraft({ ...draft, dueDate: e.target.value || null })
                }
                className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-slate-500 dark:text-zinc-400 mb-1">
                Priority
              </label>
              <select
                value={draft.priority}
                onChange={(e) =>
                  setDraft({ ...draft, priority: e.target.value as TaskPriority })
                }
                className="w-full rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2.5 py-1.5 text-sm"
              >
                {Object.values(TaskPriority).map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_LABELS[p]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-zinc-300">
              {draft.estimatedMinutes ? (
                <span className="rounded bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-2 py-0.5">
                  Est: {draft.estimatedMinutes}m
                </span>
              ) : null}
              {draft.tags.map((t) => (
                <span
                  key={t}
                  className="rounded bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 px-2 py-0.5"
                >
                  #{t}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={handleConfirmCreate}
              disabled={saving || !draft.title.trim()}
              className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Confirm & Save Task'}
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
