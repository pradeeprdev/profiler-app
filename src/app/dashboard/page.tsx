'use client';

import Link from 'next/link';
import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { apiFetch } from '../../lib/api';
import {
  AuditLogEntry,
  AuthenticatedUser,
  PaginatedResponse,
  PortfolioDto,
  PortfolioStatus,
  ProfileVisibility,
} from '../../shared/types';
import { Skeleton, TableSkeleton } from '../../shared/ui';

interface ProfileSnapshot {
  headline: string | null;
  bio: string | null;
  location: string | null;
  website: string | null;
  visibility: ProfileVisibility;
  experiences?: Array<{ id: string }>;
  educations?: Array<{ id: string }>;
  skills?: Array<{ id: string }>;
}

interface ResumeSnapshot {
  id: string;
  title: string;
  exportCount: number;
  updatedAt: string;
  template?: { name: string; slug: string };
}

function DashboardContent({ user }: { user: AuthenticatedUser }) {
  const [profile, setProfile] = useState<ProfileSnapshot | null>(null);
  const [portfolios, setPortfolios] = useState<PortfolioDto[]>([]);
  const [resumes, setResumes] = useState<ResumeSnapshot[]>([]);
  const [activity, setActivity] = useState<AuditLogEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    const [profRes, portRes, resumeRes, actRes] = await Promise.all([
      apiFetch<ProfileSnapshot>('/profiles/me').catch(() => null),
      apiFetch<PortfolioDto[]>('/portfolios/me').catch(() => []),
      apiFetch<ResumeSnapshot[]>('/resumes').catch(() => []),
      apiFetch<PaginatedResponse<AuditLogEntry>>(
        '/users/me/activity?pageSize=6',
      ).catch(() => ({ items: [] })),
    ]);

    setProfile(profRes);
    setPortfolios(portRes);
    setResumes(resumeRes);
    setActivity(actRes.items || []);
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadWorkspace();
  }, [loadWorkspace]);

  const checklist = [
    { label: 'Upload profile photo', done: Boolean(user.avatarUrl), href: '/profile' },
    { label: 'Set headline & bio', done: Boolean(profile?.headline && profile?.bio), href: '/profile' },
    { label: 'Add experience or education', done: Boolean((profile?.experiences?.length || 0) > 0 || (profile?.educations?.length || 0) > 0), href: '/profile' },
    { label: 'Add skills', done: Boolean((profile?.skills?.length || 0) > 0), href: '/profile' },
    { label: 'Create a portfolio website', done: portfolios.length > 0, href: '/templates' },
    { label: 'Build an export-ready resume', done: resumes.length > 0, href: '/resumes' },
  ];
  const completedCount = checklist.filter((c) => c.done).length;
  const completenessPct = Math.round((completedCount / checklist.length) * 100);

  const publishedCount = portfolios.filter(
    (p) => p.status === PortfolioStatus.PUBLISHED,
  ).length;
  const totalExports = resumes.reduce((sum, r) => sum + (r.exportCount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
              Welcome back, {user.fullName}
            </h1>
            <span className="rounded-full bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-900 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              {user.customRoleName || user.role}
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Manage your public portfolio websites, LaTeX &amp; CA resumes, imported credentials, and account security.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 shrink-0">
          <Link
            href="/profile"
            className="rounded-lg border border-slate-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800"
          >
            Import Resume / Site
          </Link>
          <Link
            href="/resumes"
            className="rounded-lg border border-slate-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800"
          >
            Resume Studio
          </Link>
          <Link
            href="/templates"
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
          >
            + New Portfolio
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            <span>Profile Completeness</span>
            <span className="font-mono text-indigo-600 dark:text-indigo-400">
              {loading ? '—' : `${completenessPct}%`}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all duration-300"
              style={{ width: `${loading ? 0 : completenessPct}%` }}
            />
          </div>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            {completedCount} of {checklist.length} milestones completed
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Portfolios
          </p>
          <p className="mt-1.5 text-2xl font-bold">
            {loading ? '—' : portfolios.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            {publishedCount} published · {portfolios.length - publishedCount} drafts
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Resumes &amp; Exports
          </p>
          <p className="mt-1.5 text-2xl font-bold">
            {loading ? '—' : resumes.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            {totalExports} tracked PDF / Word exports
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
            Visibility &amp; Status
          </p>
          <p className="mt-1.5 text-lg font-bold">
            {profile?.visibility || 'PUBLIC'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
            Account: {user.status} · Joined {new Date(user.joiningDate).toLocaleDateString()}
          </p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Portfolios & Resumes Quick Access */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">My Portfolio Websites</h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Launch the visual builder or open your live public URL.
                </p>
              </div>
              <Link
                href="/portfolios"
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Manage all →
              </Link>
            </div>

            {loading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ) : portfolios.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 dark:border-zinc-800 p-6 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  You haven&apos;t created a portfolio website yet.
                </p>
                <Link
                  href="/templates"
                  className="inline-block rounded-md bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700"
                >
                  Choose from 9 Templates
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {portfolios.slice(0, 4).map((p) => (
                  <div
                    key={p.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{p.title}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            p.status === PortfolioStatus.PUBLISHED
                              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-400'
                          }`}
                        >
                          {p.status}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        /p/{p.slug} · {p.template?.name || 'Custom'}
                      </p>
                    </div>
                    <div className="flex gap-2 text-xs">
                      <Link
                        href={`/portfolios/${p.id}/builder`}
                        className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1 hover:bg-slate-50 dark:hover:bg-zinc-800"
                      >
                        Builder
                      </Link>
                      {p.status === PortfolioStatus.PUBLISHED ? (
                        <Link
                          href={`/p/${p.slug}`}
                          target="_blank"
                          className="rounded bg-indigo-50 dark:bg-indigo-950/50 px-2.5 py-1 text-indigo-700 dark:text-indigo-300 hover:underline"
                        >
                          View Live ↗
                        </Link>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold">Saved Resumes</h2>
                <p className="text-xs text-slate-500 dark:text-zinc-400">
                  Export to A4 PDF, Word (.docx), PNG, JPG, or LaTeX (.tex).
                </p>
              </div>
              <Link
                href="/resumes"
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Open Studio →
              </Link>
            </div>

            {loading ? (
              <div className="space-y-2.5">
                <Skeleton className="h-11 w-full" />
                <Skeleton className="h-11 w-full" />
              </div>
            ) : resumes.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-200 dark:border-zinc-800 p-6 text-center space-y-2">
                <p className="text-xs text-slate-500">
                  Start with Deedy LaTeX, Chartered Accountant, or Executive Classic.
                </p>
                <Link
                  href="/resumes"
                  className="inline-block rounded-md border border-slate-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800"
                >
                  Create Resume
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-zinc-800">
                {resumes.slice(0, 4).map((r) => (
                  <div
                    key={r.id}
                    className="py-2.5 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <p className="font-medium text-sm">{r.title}</p>
                      <p className="text-[11px] text-slate-500">
                        {r.template?.name || 'Template'} · {r.exportCount} exports
                      </p>
                    </div>
                    <Link
                      href="/resumes"
                      className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1 hover:bg-slate-50 dark:hover:bg-zinc-800"
                    >
                      Edit / Export
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Setup Checklist, Recent Activity & Permissions */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
            <h2 className="text-sm font-semibold">Quick Setup Checklist</h2>
            <ul className="space-y-2 text-xs">
              {checklist.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="flex items-center justify-between rounded-lg border border-slate-100 dark:border-zinc-800 px-3 py-2 hover:bg-slate-50 dark:hover:bg-zinc-800/60"
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-bold ${
                          item.done
                            ? 'bg-emerald-500 text-white'
                            : 'border border-slate-300 dark:border-zinc-600 text-slate-400'
                        }`}
                      >
                        {item.done ? '✓' : ''}
                      </span>
                      <span className={item.done ? 'line-through opacity-60' : 'font-medium'}>
                        {item.label}
                      </span>
                    </span>
                    <span className="text-[11px] text-indigo-600 dark:text-indigo-400">
                      {item.done ? 'Done' : 'Start →'}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold">Recent Activity</h2>
              <Link
                href="/settings"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Security →
              </Link>
            </div>
            {loading ? (
              <TableSkeleton rows={4} columns={2} />
            ) : activity.length === 0 ? (
              <p className="mt-4 text-xs text-slate-500">
                No recorded activity yet.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-slate-100 dark:divide-zinc-800">
                {activity.map((item) => (
                  <li
                    key={item.id}
                    className="py-2 flex items-center justify-between text-xs gap-2"
                  >
                    <span className="font-mono text-[11px] truncate">
                      {item.action}
                    </span>
                    <span className="text-slate-500 dark:text-zinc-400 shrink-0">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
            <h2 className="text-sm font-semibold">Workspace Permissions</h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              {user.department ? `Department: ${user.department} · ` : ''}
              {user.modulePermissions.length} active grants
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {user.modulePermissions.slice(0, 12).map((mp, idx) => (
                <span
                  key={`${mp.module}-${mp.action}-${idx}`}
                  className="rounded border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-2 py-0.5 text-[10px] font-mono"
                >
                  {mp.module}:{mp.action}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function UserDashboardPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <DashboardContent user={user} />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
