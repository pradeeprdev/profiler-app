'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import {
  formatMetricValue,
  GOAL_STATUS_LABELS,
  HORIZON_LABELS,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  GoalHorizon,
  GoalStatus,
  MeasurementType,
  ProductivityDomainDto,
  ProductivityGoalDto,
  ProductivityProjectDto,
  TargetMetricDto,
} from '../../../shared/types';
import { CardGridSkeleton } from '../../../shared/ui';

function GoalsAndMetricsContent() {
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [projects, setProjects] = useState<ProductivityProjectDto[]>([]);
  const [goals, setGoals] = useState<ProductivityGoalDto[]>([]);
  const [metrics, setMetrics] = useState<TargetMetricDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [goalForm, setGoalForm] = useState({
    title: '',
    domainId: '',
    projectId: '',
    parentGoalId: '',
    horizon: GoalHorizon.YEARLY,
    measurementType: MeasurementType.BINARY,
    targetValue: '',
    unit: '',
    deadline: '',
  });

  const [metricForm, setMetricForm] = useState({
    name: '',
    domainId: '',
    goalId: '',
    measurementType: MeasurementType.COUNT,
    targetValue: '100',
    currentValue: '0',
    unit: '',
    periodLabel: 'Weekly',
    deadline: '',
    isFinancial: false,
  });

  const [entryValues, setEntryValues] = useState<Record<string, string>>({});
  const [milestoneInputs, setMilestoneInputs] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [doms, projs, gls, mts] = await Promise.all([
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
        apiFetch<ProductivityProjectDto[]>('/productivity/projects'),
        apiFetch<ProductivityGoalDto[]>('/productivity/goals'),
        apiFetch<TargetMetricDto[]>('/productivity/metrics'),
      ]);
      setDomains(doms);
      setProjects(projs);
      setGoals(gls);
      setMetrics(mts);
      if (doms.length > 0) {
        setGoalForm((prev) => ({ ...prev, domainId: prev.domainId || doms[0].id }));
        setMetricForm((prev) => ({
          ...prev,
          domainId: prev.domainId || doms[0].id,
        }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load goals & KPIs');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleCreateGoal(e: React.FormEvent) {
    e.preventDefault();
    if (!goalForm.title.trim() || !goalForm.domainId) return;
    setError(null);
    try {
      await apiFetch('/productivity/goals', {
        method: 'POST',
        body: JSON.stringify({
          domainId: goalForm.domainId,
          projectId: goalForm.projectId || null,
          parentGoalId: goalForm.parentGoalId || null,
          horizon: goalForm.horizon,
          title: goalForm.title.trim(),
          measurementType: goalForm.measurementType,
          targetValue: goalForm.targetValue ? Number(goalForm.targetValue) : null,
          unit: goalForm.unit.trim() || null,
          deadline: goalForm.deadline || null,
          status: GoalStatus.IN_PROGRESS,
        }),
      });
      setGoalForm((prev) => ({ ...prev, title: '', targetValue: '', unit: '' }));
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create goal');
    }
  }

  async function handleAddMilestone(goalId: string) {
    const title = (milestoneInputs[goalId] ?? '').trim();
    if (!title) return;
    await apiFetch(`/productivity/goals/${goalId}/milestones`, {
      method: 'POST',
      body: JSON.stringify({ title }),
    });
    setMilestoneInputs((prev) => ({ ...prev, [goalId]: '' }));
    await loadAll();
  }

  async function handleToggleMilestone(msId: string, isCompleted: boolean) {
    await apiFetch(`/productivity/goals/milestones/${msId}`, {
      method: 'PATCH',
      body: JSON.stringify({ isCompleted: !isCompleted }),
    });
    await loadAll();
  }

  async function handleOverrideProgress(goalId: string, raw: string) {
    const val = raw.trim() === '' ? null : Math.min(100, Math.max(0, Number(raw)));
    await apiFetch(`/productivity/goals/${goalId}`, {
      method: 'PATCH',
      body: JSON.stringify({ manualProgressOverride: val }),
    });
    await loadAll();
  }

  async function handleCreateMetric(e: React.FormEvent) {
    e.preventDefault();
    if (!metricForm.name.trim()) return;
    setError(null);
    try {
      await apiFetch('/productivity/metrics', {
        method: 'POST',
        body: JSON.stringify({
          domainId: metricForm.domainId || null,
          goalId: metricForm.goalId || null,
          name: metricForm.name.trim(),
          measurementType: metricForm.measurementType,
          targetValue: Number(metricForm.targetValue),
          currentValue: Number(metricForm.currentValue) || 0,
          unit: metricForm.unit.trim() || null,
          periodLabel: metricForm.periodLabel.trim() || 'Weekly',
          deadline: metricForm.deadline || null,
          isFinancial: metricForm.isFinancial,
        }),
      });
      setMetricForm((prev) => ({ ...prev, name: '', unit: '', currentValue: '0' }));
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create metric');
    }
  }

  async function handleAddMetricEntry(metricId: string, mode: 'ADD' | 'SET') {
    const raw = entryValues[metricId];
    if (raw === undefined || raw.trim() === '') return;
    await apiFetch(`/productivity/metrics/${metricId}/entries`, {
      method: 'POST',
      body: JSON.stringify({ value: Number(raw), mode }),
    });
    setEntryValues((prev) => ({ ...prev, [metricId]: '' }));
    await loadAll();
  }

  function renderGoalNode(goal: ProductivityGoalDto, depth = 0) {
    const children = goals.filter((g) => g.parentGoalId === goal.id);
    return (
      <div
        key={goal.id}
        style={{ marginLeft: `${depth * 18}px` }}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 px-2 py-0.5 text-[10px] font-semibold uppercase">
                {HORIZON_LABELS[goal.horizon]}
              </span>
              {goal.domain ? (
                <span className="text-[11px] text-slate-500">
                  {goal.domain.name}
                </span>
              ) : null}
              <span className="text-[11px] text-slate-400">
                {GOAL_STATUS_LABELS[goal.status]}
              </span>
              {goal.deadline ? (
                <span className="text-[11px] text-slate-400">
                  Due {goal.deadline.slice(0, 10)}
                </span>
              ) : null}
            </div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mt-1">
              {goal.title}
            </h3>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                {goal.effectiveProgress}%
              </span>
              <p className="text-[10px] text-slate-400">
                Auto: {goal.autoProgress}%
              </p>
            </div>
            <input
              type="number"
              min={0}
              max={100}
              placeholder="Override %"
              defaultValue={goal.manualProgressOverride ?? ''}
              onBlur={(e) => handleOverrideProgress(goal.id, e.target.value)}
              className="w-24 rounded border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1 text-xs"
            />
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
          <div
            className="h-full bg-indigo-600 rounded-full"
            style={{ width: `${goal.effectiveProgress}%` }}
          />
        </div>

        {/* Milestones */}
        <div className="space-y-1.5 pt-1">
          {(goal.milestones ?? []).map((ms) => (
            <label
              key={ms.id}
              className="flex items-center gap-2 text-xs text-slate-700 dark:text-zinc-300 cursor-pointer"
            >
              <input
                type="checkbox"
                checked={ms.isCompleted}
                onChange={() => handleToggleMilestone(ms.id, ms.isCompleted)}
                className="rounded border-slate-300"
              />
              <span className={ms.isCompleted ? 'line-through text-slate-400' : ''}>
                {ms.title}
              </span>
            </label>
          ))}
          <div className="flex gap-2 pt-1">
            <input
              type="text"
              value={milestoneInputs[goal.id] ?? ''}
              onChange={(e) =>
                setMilestoneInputs((prev) => ({
                  ...prev,
                  [goal.id]: e.target.value,
                }))
              }
              placeholder="+ Add milestone..."
              className="flex-1 rounded border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1 text-xs"
            />
            <button
              type="button"
              onClick={() => handleAddMilestone(goal.id)}
              className="rounded bg-slate-900 dark:bg-zinc-700 px-3 py-1 text-xs text-white"
            >
              Add
            </button>
          </div>
        </div>

        {children.length > 0 ? (
          <div className="space-y-3 pt-2">
            {children.map((c) => renderGoalNode(c, depth + 1))}
          </div>
        ) : null}
      </div>
    );
  }

  const rootGoals = goals.filter((g) => !g.parentGoalId);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Goals Hierarchy & Measurable KPIs
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          Connect Yearly ambitions → Quarterly → Monthly → Weekly milestones, and track numerical KPIs with pace projections.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-4 py-2 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Create Goal Form */}
      <form
        onSubmit={handleCreateGoal}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3"
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Create Goal
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Goal title (e.g. Solve 150 DSA problems)"
            value={goalForm.title}
            onChange={(e) => setGoalForm({ ...goalForm, title: e.target.value })}
            className="sm:col-span-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <select
            required
            value={goalForm.domainId}
            onChange={(e) => setGoalForm({ ...goalForm, domainId: e.target.value })}
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
          >
            <option value="">Select Domain...</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <select
            value={goalForm.horizon}
            onChange={(e) =>
              setGoalForm({ ...goalForm, horizon: e.target.value as GoalHorizon })
            }
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
          >
            {Object.values(GoalHorizon).map((h) => (
              <option key={h} value={h}>
                {HORIZON_LABELS[h]}
              </option>
            ))}
          </select>
          <select
            value={goalForm.parentGoalId}
            onChange={(e) =>
              setGoalForm({ ...goalForm, parentGoalId: e.target.value })
            }
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
          >
            <option value="">Top-Level Goal (No Parent)</option>
            {goals.map((g) => (
              <option key={g.id} value={g.id}>
                Child of: {g.title}
              </option>
            ))}
          </select>
          <select
            value={goalForm.projectId}
            onChange={(e) => setGoalForm({ ...goalForm, projectId: e.target.value })}
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
          >
            <option value="">Optional Project...</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input
            type="date"
            value={goalForm.deadline}
            onChange={(e) => setGoalForm({ ...goalForm, deadline: e.target.value })}
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={!goalForm.domainId}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            Add Goal
          </button>
        </div>
      </form>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : (
        <div className="space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Goal Hierarchy Tree ({goals.length})
          </h2>
          {rootGoals.length === 0 ? (
            <p className="text-xs text-slate-400">No goals created yet.</p>
          ) : (
            <div className="space-y-4">
              {rootGoals.map((g) => renderGoalNode(g, 0))}
            </div>
          )}
        </div>
      )}

      {/* Measurable Targets & KPI Tracking */}
      <section className="space-y-4 pt-4 border-t border-slate-200 dark:border-zinc-800">
        <div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Measurable Targets & KPI Tracker
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Track numerical metrics (Currency, Count, Percentage, Hours). Financial targets record actual realized numbers vs your target with no automated advice.
          </p>
        </div>

        <form
          onSubmit={handleCreateMetric}
          className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Metric name (e.g. Business Sales)"
            value={metricForm.name}
            onChange={(e) => setMetricForm({ ...metricForm, name: e.target.value })}
            className="sm:col-span-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <select
            value={metricForm.measurementType}
            onChange={(e) =>
              setMetricForm({
                ...metricForm,
                measurementType: e.target.value as MeasurementType,
              })
            }
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
          >
            {Object.values(MeasurementType).map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <input
            type="number"
            step="any"
            required
            placeholder="Target"
            value={metricForm.targetValue}
            onChange={(e) =>
              setMetricForm({ ...metricForm, targetValue: e.target.value })
            }
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Unit (₹, jobs, hrs)"
            value={metricForm.unit}
            onChange={(e) => setMetricForm({ ...metricForm, unit: e.target.value })}
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <input
            type="date"
            value={metricForm.deadline}
            onChange={(e) =>
              setMetricForm({ ...metricForm, deadline: e.target.value })
            }
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <select
            value={metricForm.domainId}
            onChange={(e) =>
              setMetricForm({ ...metricForm, domainId: e.target.value })
            }
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
          >
            <option value="">All / No Domain</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Period label (Weekly / Q1)"
            value={metricForm.periodLabel}
            onChange={(e) =>
              setMetricForm({ ...metricForm, periodLabel: e.target.value })
            }
            className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
          />
          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={metricForm.isFinancial}
              onChange={(e) =>
                setMetricForm({ ...metricForm, isFinancial: e.target.checked })
              }
            />
            Financial actuals log
          </label>
          <button
            type="submit"
            className="sm:col-span-3 lg:col-span-1 rounded-lg bg-slate-900 dark:bg-indigo-600 px-4 py-2 text-xs font-semibold text-white"
          >
            Create KPI
          </button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {metrics.map((m) => (
            <div
              key={m.id}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {m.periodLabel}
                    {m.domain ? ` · ${m.domain.name}` : ''}
                  </span>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {m.name}
                  </h3>
                </div>
                <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
                  {m.achievementPct}%
                </span>
              </div>

              <div className="text-sm font-medium text-slate-700 dark:text-zinc-200">
                {formatMetricValue(m.currentValue, m.measurementType, m.unit)} /{' '}
                {formatMetricValue(m.targetValue, m.measurementType, m.unit)}
              </div>

              <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full"
                  style={{ width: `${m.achievementPct}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-1 text-[11px] text-slate-500">
                <span>
                  Remaining:{' '}
                  {formatMetricValue(m.remainingValue, m.measurementType, m.unit)}
                </span>
                <span>
                  Daily req:{' '}
                  {m.dailyAverageRequired !== null
                    ? m.dailyAverageRequired
                    : '—'}
                </span>
                <span>
                  Weekly req:{' '}
                  {m.weeklyAverageRequired !== null
                    ? m.weeklyAverageRequired
                    : '—'}
                </span>
                <span>
                  Proj: {m.projectedCompletionDate ?? '—'}
                </span>
              </div>

              <div className="flex gap-1.5 pt-1">
                <input
                  type="number"
                  step="any"
                  placeholder="Value"
                  value={entryValues[m.id] ?? ''}
                  onChange={(e) =>
                    setEntryValues((prev) => ({
                      ...prev,
                      [m.id]: e.target.value,
                    }))
                  }
                  className="flex-1 rounded-md border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddMetricEntry(m.id, 'ADD')}
                  className="rounded-md bg-indigo-600 px-2.5 py-1 text-xs font-medium text-white"
                >
                  + Add
                </button>
                <button
                  type="button"
                  onClick={() => handleAddMetricEntry(m.id, 'SET')}
                  className="rounded-md border border-slate-200 dark:border-zinc-700 px-2.5 py-1 text-xs"
                >
                  Set
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function GoalsPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <GoalsAndMetricsContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
