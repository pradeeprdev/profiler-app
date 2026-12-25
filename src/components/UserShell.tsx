'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { apiFetch, clearUserSession } from '../lib/api';
import { AuthenticatedUser } from '../shared/types';
import { cn } from '../shared/ui';
import { ThemeMode, useTheme } from './ThemeProvider';

const USER_NAV: Array<{ href: string; label: string }> = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/templates', label: 'Template Gallery' },
  { href: '/portfolios', label: 'My Portfolios' },
  { href: '/profile', label: 'Profile & Avatar' },
  { href: '/resumes', label: 'Resumes' },
  { href: '/feed', label: 'Feed' },
  { href: '/network', label: 'Network' },
  { href: '/messages', label: 'Messages' },
  { href: '/notifications', label: 'Notifications' },
  { href: '/settings', label: 'Security & Activity' },
];

const PRODUCTIVITY_NAV: Array<{ href: string; label: string; exact?: boolean }> = [
  { href: '/productivity', label: 'Overview', exact: true },
  { href: '/productivity/my-day', label: 'My Day' },
  { href: '/productivity/inbox', label: 'Inbox' },
  { href: '/productivity/tasks', label: 'Tasks' },
  { href: '/productivity/calendar', label: 'Calendar' },
  { href: '/productivity/goals', label: 'Goals' },
  { href: '/productivity/projects', label: 'Projects' },
  { href: '/productivity/domains', label: 'Domains' },
  { href: '/productivity/habits', label: 'Habits' },
  { href: '/productivity/reviews', label: 'Reviews' },
  { href: '/productivity/analytics', label: 'Analytics' },
  { href: '/productivity/settings', label: 'Settings' },
];

export function UserShell({
  user,
  children,
}: {
  user: AuthenticatedUser;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prodExpanded, setProdExpanded] = useState(true);

  async function handleLogout() {
    await apiFetch('/auth/logout', { method: 'POST', body: '{}' }).catch(
      () => undefined,
    );
    clearUserSession();
    router.replace('/login');
  }

  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside
        className={cn(
          'md:w-60 shrink-0 border-b md:border-b-0 md:border-r border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 px-3 py-4 flex flex-col gap-5',
        )}
      >
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-md bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
              P
            </div>
            <span className="text-sm font-semibold tracking-tight">Profiler</span>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden rounded-md border border-slate-200 dark:border-zinc-700 px-2 py-1 text-xs"
          >
            Menu
          </button>
        </div>

        <nav
          className={cn(
            'flex-col gap-3 overflow-y-auto',
            mobileOpen ? 'flex' : 'hidden md:flex',
          )}
        >
          <div>
            <button
              type="button"
              onClick={() => setProdExpanded((v) => !v)}
              className="w-full flex items-center justify-between px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 hover:text-slate-600 dark:text-zinc-500 dark:hover:text-zinc-300"
            >
              <span>Productivity OS</span>
              <span>{prodExpanded ? '−' : '+'}</span>
            </button>
            {prodExpanded ? (
              <div className="mt-1 flex flex-col gap-0.5">
                {PRODUCTIVITY_NAV.map((item) => {
                  const active = item.exact
                    ? pathname === item.href
                    : pathname === item.href ||
                      pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors',
                        active
                          ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100',
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>

          <div>
            <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500">
              Identity & Network
            </div>
            <div className="mt-1 flex flex-col gap-0.5">
              {USER_NAV.map((item) => {
                const active =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'rounded-md px-2.5 py-1.5 text-sm font-medium transition-colors',
                      active
                        ? 'bg-slate-100 text-slate-900 dark:bg-zinc-800 dark:text-white'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-zinc-400 dark:hover:bg-zinc-800/50 dark:hover:text-zinc-100',
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        <div
          className={cn(
            'mt-auto px-2 pt-4 border-t border-slate-100 dark:border-zinc-800',
            mobileOpen ? 'block' : 'hidden md:block',
          )}
        >
          <div className="text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-zinc-500">
            Theme
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1 rounded-lg bg-slate-100 dark:bg-zinc-800 p-1">
            {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setTheme(mode)}
                className={cn(
                  'rounded px-1.5 py-1 text-[11px] font-medium capitalize transition-colors',
                  theme === mode
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-zinc-700 dark:text-white'
                    : 'text-slate-500 hover:text-slate-900 dark:text-zinc-400 dark:hover:text-white',
                )}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-slate-200 dark:border-zinc-800 bg-white/80 dark:bg-zinc-900/60 backdrop-blur px-4 sm:px-6 flex items-center justify-between gap-2">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-500 dark:text-zinc-400 min-w-0">
            <span className="truncate">{user.department || 'Workspace'}</span>
            {user.designation ? (
              <>
                <span>/</span>
                <span className="text-slate-700 dark:text-zinc-200 font-medium truncate">
                  {user.designation}
                </span>
              </>
            ) : null}
          </div>

          <div className="flex items-center gap-2 sm:gap-3 ml-auto">
            <span className="hidden sm:inline-flex items-center rounded-md border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:text-zinc-200">
              {user.customRoleName || user.role}
            </span>
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-md px-1.5 sm:px-2 py-1 hover:bg-slate-100 dark:hover:bg-zinc-800 min-w-0"
            >
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.fullName}
                  className="h-6 w-6 rounded-full object-cover border border-slate-200 dark:border-zinc-700 shrink-0"
                />
              ) : (
                <span className="h-6 w-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-[11px] font-semibold flex items-center justify-center shrink-0">
                  {initials || 'U'}
                </span>
              )}
              <span className="text-xs font-medium truncate max-w-[120px] sm:max-w-none">
                {user.fullName}
              </span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-md border border-slate-200 dark:border-zinc-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-800 shrink-0"
            >
              Sign out
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
