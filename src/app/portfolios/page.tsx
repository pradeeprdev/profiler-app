'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { apiFetch } from '../../lib/api';
import { PortfolioDto, PortfolioStatus } from '../../shared/types';
import { CardGridSkeleton } from '../../shared/ui';

function MyPortfoliosContent() {
  const [portfolios, setPortfolios] = useState<PortfolioDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await apiFetch<PortfolioDto[]>('/portfolios/me');
      setPortfolios(list);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolios');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function togglePublish(p: PortfolioDto) {
    try {
      const action =
        p.status === PortfolioStatus.PUBLISHED ? 'unpublish' : 'publish';
      await apiFetch(`/portfolios/${p.id}/${action}`, { method: 'POST' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Action failed');
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/portfolios/${id}`, { method: 'DELETE' });
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Portfolios</h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Manage drafts, launch the visual builder, and publish your public portfolio URL.
          </p>
        </div>
        <Link
          href="/templates"
          className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
        >
          + New from Template
        </Link>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-xs text-rose-700">
          {error}
        </div>
      ) : null}

      {loading ? (
        <CardGridSkeleton count={4} columns={2} />
      ) : portfolios.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center space-y-3">
          <h2 className="text-base font-semibold">No portfolios created yet</h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-md mx-auto">
            Pick one of our 8 crafted portfolio templates to build and publish your personal website.
          </p>
          <Link
            href="/templates"
            className="inline-block rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700"
          >
            Browse Template Gallery
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {portfolios.map((p) => (
            <div
              key={p.id}
              className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold">{p.title}</h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                      p.status === PortfolioStatus.PUBLISHED
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {p.status}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Template: {p.template?.name} (v{p.templateVersion?.version ?? 1})
                </p>
                <p className="text-xs font-mono text-indigo-600 dark:text-indigo-400">
                  /p/{p.slug}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-zinc-800 text-xs">
                <div className="flex gap-2">
                  <Link
                    href={`/portfolios/${p.id}/builder`}
                    className="rounded-md bg-indigo-600 px-3 py-1.5 font-medium text-white hover:bg-indigo-700"
                  >
                    Open Builder
                  </Link>
                  {p.status === PortfolioStatus.PUBLISHED && !p.isPrivate ? (
                    <Link
                      href={`/p/${p.slug}`}
                      target="_blank"
                      className="rounded-md border border-slate-300 dark:border-zinc-700 px-3 py-1.5 font-medium"
                    >
                      View Live ↗
                    </Link>
                  ) : null}
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => togglePublish(p)}
                    className="font-medium hover:underline"
                  >
                    {p.status === PortfolioStatus.PUBLISHED
                      ? 'Unpublish'
                      : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p.id)}
                    className="text-rose-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function MyPortfoliosPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <MyPortfoliosContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
