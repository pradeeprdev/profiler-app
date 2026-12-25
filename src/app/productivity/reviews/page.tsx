'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import {
  formatMetricValue,
  getIsoWeekKeyClient,
  todayIsoDate,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  ProductivityReviewDto,
  ReviewPeriodType,
} from '../../../shared/types';
import { CardGridSkeleton } from '../../../shared/ui';

function defaultKeyForType(type: ReviewPeriodType): string {
  const today = todayIsoDate();
  if (type === ReviewPeriodType.DAILY) return today;
  if (type === ReviewPeriodType.MONTHLY) return today.slice(0, 7);
  if (type === ReviewPeriodType.YEARLY) return today.slice(0, 4);
  return getIsoWeekKeyClient();
}

function ReviewsContent() {
  const [periodType, setPeriodType] = useState<ReviewPeriodType>(
    ReviewPeriodType.WEEKLY,
  );
  const [periodKey, setPeriodKey] = useState(
    defaultKeyForType(ReviewPeriodType.WEEKLY),
  );
  const [review, setReview] = useState<ProductivityReviewDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [reflection, setReflection] = useState({
    biggestAchievement: '',
    wentWell: '',
    wentWrong: '',
    lessonsLearned: '',
    improvementsNext: '',
    notes: '',
  });

  const loadReview = useCallback(async () => {
    setLoading(true);
    setSavedNotice(null);
    try {
      const data = await apiFetch<ProductivityReviewDto>(
        `/productivity/reviews?periodType=${periodType}&periodKey=${encodeURIComponent(periodKey)}`,
      );
      setReview(data);
      setReflection({
        biggestAchievement: data.biggestAchievement ?? '',
        wentWell: data.wentWell ?? '',
        wentWrong: data.wentWrong ?? '',
        lessonsLearned: data.lessonsLearned ?? '',
        improvementsNext: data.improvementsNext ?? '',
        notes: data.notes ?? '',
      });
    } finally {
      setLoading(false);
    }
  }, [periodType, periodKey]);

  useEffect(() => {
    loadReview();
  }, [loadReview]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      const updated = await apiFetch<ProductivityReviewDto>(
        '/productivity/reviews',
        {
          method: 'PUT',
          body: JSON.stringify({
            periodType,
            periodKey,
            ...reflection,
          }),
        },
      );
      setReview(updated);
      setSavedNotice('Reflection saved.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Weekly, Monthly & Yearly Reviews
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Auto-generated performance summaries paired with structured reflection.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-0.5 text-xs">
            {Object.values(ReviewPeriodType).map((pt) => (
              <button
                key={pt}
                type="button"
                onClick={() => {
                  setPeriodType(pt);
                  setPeriodKey(defaultKeyForType(pt));
                }}
                className={`px-3 py-1.5 rounded-md font-medium capitalize ${
                  periodType === pt
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-zinc-300'
                }`}
              >
                {pt.toLowerCase()}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={periodKey}
            onChange={(e) => setPeriodKey(e.target.value)}
            className="w-32 rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-mono"
          />
        </div>
      </div>

      {loading || !review ? (
        <CardGridSkeleton count={4} />
      ) : (
        <div className="space-y-6">
          {/* Computed Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Planned Tasks
              </p>
              <p className="text-2xl font-bold mt-1">
                {review.computed.plannedTasks}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
              <p className="text-[11px] uppercase tracking-wider text-emerald-500">
                Completed
              </p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {review.computed.completedTasks} ({review.computed.completionPct}%)
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
              <p className="text-[11px] uppercase tracking-wider text-amber-500">
                Incomplete
              </p>
              <p className="text-2xl font-bold mt-1">
                {review.computed.incompleteTasks}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
              <p className="text-[11px] uppercase tracking-wider text-slate-400">
                Cancelled
              </p>
              <p className="text-2xl font-bold mt-1">
                {review.computed.cancelledTasks}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 col-span-2 lg:col-span-1">
              <p className="text-[11px] uppercase tracking-wider text-indigo-500">
                Top Day
              </p>
              <p className="text-lg font-bold mt-1.5">
                {review.computed.mostProductiveDay ?? '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
              <h2 className="text-sm font-semibold">
                Domain Breakdown ({review.periodKey})
              </h2>
              {review.computed.domainPerformance.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No domain tasks recorded in this window.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {review.computed.domainPerformance.map((d) => (
                    <div key={d.domainId} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium">{d.domainName}</span>
                        <span className="text-slate-500">
                          {d.completedTasks}/{d.totalTasks} ({d.completionPct}%)
                        </span>
                      </div>
                      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${d.completionPct}%`,
                            backgroundColor: d.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
              <h2 className="text-sm font-semibold">
                KPI & Metric Achievements
              </h2>
              {review.computed.metricAchievements.length === 0 ? (
                <p className="text-xs text-slate-400">
                  No KPI metrics configured yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {review.computed.metricAchievements.map((m) => (
                    <div
                      key={m.metricId}
                      className="flex items-center justify-between text-xs border-b border-slate-100 dark:border-zinc-800 pb-2"
                    >
                      <span className="font-medium">{m.name}</span>
                      <span>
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
                        )}{' '}
                        <span className="text-indigo-600 font-semibold">
                          ({m.achievementPct}%)
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Reflection Form */}
          <form
            onSubmit={handleSave}
            className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">
                Reflection Journal ({review.periodKey})
              </h2>
              <div className="flex items-center gap-3">
                {savedNotice ? (
                  <span className="text-xs text-emerald-600 dark:text-emerald-400">
                    {savedNotice}
                  </span>
                ) : null}
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save Review'}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-500 mb-1">
                Biggest Achievement
              </label>
              <input
                type="text"
                value={reflection.biggestAchievement}
                onChange={(e) =>
                  setReflection({
                    ...reflection,
                    biggestAchievement: e.target.value,
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  What went well?
                </label>
                <textarea
                  rows={3}
                  value={reflection.wentWell}
                  onChange={(e) =>
                    setReflection({ ...reflection, wentWell: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  What went wrong / missed?
                </label>
                <textarea
                  rows={3}
                  value={reflection.wentWrong}
                  onChange={(e) =>
                    setReflection({ ...reflection, wentWrong: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  What did I learn?
                </label>
                <textarea
                  rows={3}
                  value={reflection.lessonsLearned}
                  onChange={(e) =>
                    setReflection({
                      ...reflection,
                      lessonsLearned: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-500 mb-1">
                  What should I improve next period?
                </label>
                <textarea
                  rows={3}
                  value={reflection.improvementsNext}
                  onChange={(e) =>
                    setReflection({
                      ...reflection,
                      improvementsNext: e.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                />
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

export default function ReviewsPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <ReviewsContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
