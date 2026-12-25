'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import { domainGlyph } from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  ProductivityDomainDto,
  ProductivityDomainStatus,
} from '../../../shared/types';
import { CardGridSkeleton } from '../../../shared/ui';

function DomainsContent() {
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    color: '#4f46e5',
    icon: 'compass',
    description: '',
    annualObjective: '',
  });

  const loadDomains = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await apiFetch<ProductivityDomainDto[]>(
        `/productivity/domains?includeArchived=${showArchived ? 'true' : 'false'}`,
      );
      setDomains(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load domains');
    } finally {
      setLoading(false);
    }
  }, [showArchived]);

  useEffect(() => {
    loadDomains();
  }, [loadDomains]);

  async function handleInitDefaults() {
    await apiFetch('/productivity/domains/defaults', { method: 'POST' });
    await loadDomains();
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) return;
    setError(null);
    try {
      await apiFetch('/productivity/domains', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          color: form.color,
          icon: form.icon.trim() || 'compass',
          description: form.description.trim() || null,
          annualObjective: form.annualObjective.trim() || null,
        }),
      });
      setForm({
        name: '',
        color: '#4f46e5',
        icon: 'compass',
        description: '',
        annualObjective: '',
      });
      await loadDomains();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create domain');
    }
  }

  async function toggleArchive(domain: ProductivityDomainDto) {
    const nextStatus =
      domain.status === ProductivityDomainStatus.ACTIVE
        ? ProductivityDomainStatus.ARCHIVED
        : ProductivityDomainStatus.ACTIVE;
    await apiFetch(`/productivity/domains/${domain.id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status: nextStatus }),
    });
    await loadDomains();
  }

  async function handleDelete(id: string) {
    await apiFetch(`/productivity/domains/${id}`, { method: 'DELETE' });
    await loadDomains();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Life Domains
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Organize Career, Business, Freelancing, Trading, Learning, Health, Finance, and custom domains.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowArchived((v) => !v)}
            className="rounded-lg border border-slate-200 dark:border-zinc-700 px-3 py-2 text-xs font-medium"
          >
            {showArchived ? 'Hide Archived' : 'Show Archived'}
          </button>
          <button
            type="button"
            onClick={handleInitDefaults}
            className="rounded-lg bg-slate-900 dark:bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white"
          >
            Ensure 8 Default Domains
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-4 py-2 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={handleCreate}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3"
      >
        <input
          type="text"
          required
          placeholder="Custom domain name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Annual objective"
          value={form.annualObjective}
          onChange={(e) =>
            setForm({ ...form, annualObjective: e.target.value })
          }
          className="sm:col-span-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
        />
        <div className="flex items-center gap-2">
          <input
            type="color"
            value={form.color}
            onChange={(e) => setForm({ ...form, color: e.target.value })}
            className="h-9 w-12 rounded border border-slate-200 dark:border-zinc-700 bg-transparent cursor-pointer"
          />
          <input
            type="text"
            placeholder="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="flex-1 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
        >
          Add Custom Domain
        </button>
      </form>

      {loading ? (
        <CardGridSkeleton count={4} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {domains.map((dom) => (
            <div
              key={dom.id}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className="h-8 w-8 rounded-lg text-white text-xs font-bold flex items-center justify-center shrink-0"
                    style={{ backgroundColor: dom.color }}
                  >
                    {domainGlyph(dom.icon)}
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {dom.name}
                    </h2>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400">
                      {dom.status}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => toggleArchive(dom)}
                    className="text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200"
                  >
                    {dom.status === ProductivityDomainStatus.ACTIVE
                      ? 'Archive'
                      : 'Restore'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(dom.id)}
                    className="text-rose-500 hover:underline"
                  >
                    Del
                  </button>
                </div>
              </div>

              {dom.description ? (
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  {dom.description}
                </p>
              ) : null}

              {dom.annualObjective ? (
                <div className="rounded-lg bg-slate-50 dark:bg-zinc-950 p-2.5 text-xs">
                  <span className="font-semibold text-slate-700 dark:text-zinc-200">
                    Annual Objective:{' '}
                  </span>
                  <span className="text-slate-600 dark:text-zinc-300">
                    {dom.annualObjective}
                  </span>
                </div>
              ) : null}

              <div className="space-y-1.5 pt-1">
                <div className="flex justify-between text-xs text-slate-500">
                  <span>
                    {dom.stats?.completedTasks ?? 0}/{dom.stats?.totalTasks ?? 0}{' '}
                    tasks · {dom.stats?.activeGoals ?? 0} goals ·{' '}
                    {dom.stats?.activeProjects ?? 0} projects
                  </span>
                  <span className="font-semibold">
                    {dom.stats?.progressPct ?? 0}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${dom.stats?.progressPct ?? 0}%`,
                      backgroundColor: dom.color,
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function DomainsPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <DomainsContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
