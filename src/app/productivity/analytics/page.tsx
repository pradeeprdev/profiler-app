'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import { AnalyticsCharts } from '../../../components/productivity/AnalyticsCharts';
import {
  PRIORITY_LABELS,
  shiftIsoDate,
  TASK_STATUS_LABELS,
  todayIsoDate,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  ProductivityAnalyticsDto,
  ProductivityDomainDto,
  ProductivityProjectDto,
  TaskPriority,
  TaskStatus,
} from '../../../shared/types';
import { CardGridSkeleton } from '../../../shared/ui';

function AnalyticsContent() {
  const today = todayIsoDate();
  const [from, setFrom] = useState(shiftIsoDate(today, -13));
  const [to, setTo] = useState(today);
  const [domainId, setDomainId] = useState('');
  const [projectId, setProjectId] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');

  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [projects, setProjects] = useState<ProductivityProjectDto[]>([]);
  const [data, setData] = useState<ProductivityAnalyticsDto | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      if (domainId) qs.set('domainId', domainId);
      if (projectId) qs.set('projectId', projectId);
      if (status) qs.set('status', status);
      if (priority) qs.set('priority', priority);

      const [doms, projs, overview] = await Promise.all([
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
        apiFetch<ProductivityProjectDto[]>('/productivity/projects'),
        apiFetch<ProductivityAnalyticsDto>(
          `/productivity/analytics/overview?${qs.toString()}`,
        ),
      ]);
      setDomains(doms);
      setProjects(projs);
      setData(overview);
    } finally {
      setLoading(false);
    }
  }, [from, to, domainId, projectId, status, priority]);

  useEffect(() => {
    loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Productivity Analytics
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          Real-time metrics computed directly from your PostgreSQL tasks, goals, projects, and completion history.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
        <div>
          <label className="block text-[10px] uppercase text-slate-400 mb-1">
            From
          </label>
          <input
            type="date"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-slate-400 mb-1">
            To
          </label>
          <input
            type="date"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5 text-xs"
          />
        </div>
        <div>
          <label className="block text-[10px] uppercase text-slate-400 mb-1">
            Domain
          </label>
          <select
            value={domainId}
            onChange={(e) => setDomainId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1.5 text-xs"
          >
            <option value="">All Domains</option>
            {domains.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] uppercase text-slate-400 mb-1">
            Project
          </label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1.5 text-xs"
          >
            <option value="">All Projects</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] uppercase text-slate-400 mb-1">
            Status
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1.5 text-xs"
          >
            <option value="">All Statuses</option>
            {Object.values(TaskStatus).map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] uppercase text-slate-400 mb-1">
            Priority
          </label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2 py-1.5 text-xs"
          >
            <option value="">All Priorities</option>
            {Object.values(TaskPriority).map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABELS[p]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading || !data ? (
        <CardGridSkeleton count={4} />
      ) : (
        <AnalyticsCharts data={data} />
      )}
    </div>
  );
}

export default function AnalyticsPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <AnalyticsContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
