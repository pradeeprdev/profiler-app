'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import {
  shiftIsoDate,
  todayIsoDate,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import { HabitDto, ProductivityDomainDto } from '../../../shared/types';
import { TableSkeleton } from '../../../shared/ui';

function HabitsContent() {
  const [habits, setHabits] = useState<HabitDto[]>([]);
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState('');
  const [domainId, setDomainId] = useState('');
  const [color, setColor] = useState('#10b981');

  const today = todayIsoDate();
  const rollingDays = Array.from({ length: 7 }, (_, i) =>
    shiftIsoDate(today, i - 6),
  );

  const loadHabits = useCallback(async () => {
    setLoading(true);
    try {
      const [hbs, doms] = await Promise.all([
        apiFetch<HabitDto[]>('/productivity/habits'),
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
      ]);
      setHabits(hbs);
      setDomains(doms);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadHabits();
  }, [loadHabits]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    await apiFetch('/productivity/habits', {
      method: 'POST',
      body: JSON.stringify({
        title: title.trim(),
        domainId: domainId || null,
        color,
        targetFrequency: 'DAILY',
      }),
    });
    setTitle('');
    await loadHabits();
  }

  async function toggleDay(habit: HabitDto, logDate: string) {
    const existing = habit.logs.find((l) => l.logDate === logDate);
    const nextCompleted = !(existing?.completed ?? false);
    await apiFetch(`/productivity/habits/${habit.id}/toggle`, {
      method: 'POST',
      body: JSON.stringify({ logDate, completed: nextCompleted }),
    });
    await loadHabits();
  }

  async function handleDelete(habitId: string) {
    await apiFetch(`/productivity/habits/${habitId}`, { method: 'DELETE' });
    await loadHabits();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Habits & Recurring Routines
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          Build daily consistency across domains with streak tracking and rolling 7-day check-ins.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 flex flex-col sm:flex-row gap-3"
      >
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="New daily habit (e.g. Trading Journal Entry, 30m Workout)"
          className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
        />
        <select
          value={domainId}
          onChange={(e) => setDomainId(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
        >
          <option value="">Any Domain</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <input
          type="color"
          value={color}
          onChange={(e) => setColor(e.target.value)}
          className="h-9 w-12 rounded border border-slate-200 dark:border-zinc-700 bg-transparent cursor-pointer"
        />
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          Add Habit
        </button>
      </form>

      {loading ? (
        <TableSkeleton rows={5} />
      ) : habits.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center text-sm text-slate-400">
          No habits created yet. Add one above to start tracking streaks.
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-100 dark:border-zinc-800 text-xs text-slate-500">
              <tr>
                <th className="p-4">Habit</th>
                <th className="p-4">Streak</th>
                {rollingDays.map((d) => (
                  <th key={d} className="p-3 text-center font-mono text-[11px]">
                    {d.slice(5)}
                  </th>
                ))}
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
              {habits.map((h) => (
                <tr key={h.id}>
                  <td className="p-4">
                    <div className="font-medium text-slate-900 dark:text-white">
                      {h.title}
                    </div>
                    {h.domain ? (
                      <div className="text-[11px] text-slate-500">
                        {h.domain.name}
                      </div>
                    ) : null}
                  </td>
                  <td className="p-4 text-xs text-slate-600 dark:text-zinc-300 whitespace-nowrap">
                    <span className="font-bold">{h.currentStreak}d</span>{' '}
                    <span className="text-slate-400">(best {h.longestStreak}d)</span>
                  </td>
                  {rollingDays.map((day) => {
                    const done = h.logs.some(
                      (l) => l.logDate === day && l.completed,
                    );
                    return (
                      <td key={day} className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => toggleDay(h, day)}
                          className={`h-7 w-7 rounded-md border text-xs font-bold transition-colors ${
                            done
                              ? 'text-white border-transparent'
                              : 'border-slate-200 dark:border-zinc-700 text-slate-400 hover:border-indigo-400'
                          }`}
                          style={done ? { backgroundColor: h.color } : undefined}
                        >
                          {done ? '✓' : '·'}
                        </button>
                      </td>
                    );
                  })}
                  <td className="p-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(h.id)}
                      className="text-xs text-rose-500 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function HabitsPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <HabitsContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
