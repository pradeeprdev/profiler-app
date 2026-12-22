'use client';

import React, { useEffect, useState } from 'react';
import { ThemeMode, useTheme } from '../../components/ThemeProvider';
import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { apiFetch } from '../../lib/api';
import { AuditLogEntry, PaginatedResponse } from '../../shared/types';
import { TableSkeleton } from '../../shared/ui';
import { changePasswordSchema } from '../../shared/validation';

export default function UserSettingsPage() {
  const { theme, setTheme } = useTheme();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [pwErr, setPwErr] = useState<string | null>(null);
  const [savingPw, setSavingPw] = useState(false);

  const [activity, setActivity] = useState<AuditLogEntry[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    setLoadingActivity(true);
    apiFetch<PaginatedResponse<AuditLogEntry>>(
      `/users/me/activity?page=${page}&pageSize=10`,
    )
      .then((res) => {
        setActivity(res.items);
        setTotal(res.total);
      })
      .catch(() => setActivity([]))
      .finally(() => setLoadingActivity(false));
  }, [page]);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwErr(null);
    setPwMsg(null);

    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
    });
    if (!parsed.success) {
      setPwErr('New password must be at least 8 characters.');
      return;
    }

    setSavingPw(true);
    try {
      await apiFetch('/users/me/change-password', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setCurrentPassword('');
      setNewPassword('');
      setPwMsg('Password changed successfully.');
    } catch (err) {
      setPwErr(err instanceof Error ? err.message : 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <div className="space-y-6">
            <div>
              <h1 className="text-xl font-semibold tracking-tight">
                Security &amp; Activity History
              </h1>
              <p className="text-sm text-slate-500 dark:text-zinc-400">
                Manage your password, theme preference, and inspect account activity.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <form
                onSubmit={handleChangePassword}
                className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4"
              >
                <h2 className="text-sm font-semibold">Change Password</h2>
                {pwErr ? (
                  <p className="text-xs text-rose-600 dark:text-rose-400">
                    {pwErr}
                  </p>
                ) : null}
                {pwMsg ? (
                  <p className="text-xs text-emerald-600 dark:text-emerald-400">
                    {pwMsg}
                  </p>
                ) : null}
                <div>
                  <label className="block text-xs font-medium">
                    Current password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium">
                    New password
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    minLength={8}
                    className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-1.5 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  disabled={savingPw}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {savingPw ? 'Updating...' : 'Update password'}
                </button>
              </form>

              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4">
                <h2 className="text-sm font-semibold">Appearance &amp; Account</h2>
                <div>
                  <label className="block text-xs font-medium mb-2">
                    Theme preference
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setTheme(mode)}
                        className={`rounded-md border px-3 py-2 text-xs font-medium capitalize ${
                          theme === mode
                            ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                            : 'border-slate-200 dark:border-zinc-700'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-3 pt-2 text-xs border-t border-slate-100 dark:border-zinc-800">
                  <div>
                    <dt className="text-slate-500 dark:text-zinc-400">Email</dt>
                    <dd className="font-medium mt-0.5">{user.email}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 dark:text-zinc-400">
                      Unique User ID
                    </dt>
                    <dd className="font-mono mt-0.5 truncate">{user.id}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold">Activity History</h2>
                <span className="text-xs text-slate-500">{total} events</span>
              </div>

              {loadingActivity ? (
                <TableSkeleton rows={5} columns={4} />
              ) : activity.length === 0 ? (
                <p className="text-xs text-slate-500">No events recorded yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 dark:border-zinc-800 text-slate-500 dark:text-zinc-400">
                      <tr>
                        <th className="py-2 pr-4 font-medium">Action</th>
                        <th className="py-2 pr-4 font-medium">Target</th>
                        <th className="py-2 pr-4 font-medium">Reason</th>
                        <th className="py-2 font-medium">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-zinc-800">
                      {activity.map((ev) => (
                        <tr key={ev.id}>
                          <td className="py-2 pr-4 font-mono">{ev.action}</td>
                          <td className="py-2 pr-4">{ev.targetType}</td>
                          <td className="py-2 pr-4 text-slate-500">
                            {ev.reason || '—'}
                          </td>
                          <td className="py-2 text-slate-500">
                            {new Date(ev.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {total > 10 ? (
                <div className="mt-4 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1 text-xs disabled:opacity-40"
                  >
                    Previous
                  </button>
                  <span className="text-xs text-slate-500">Page {page}</span>
                  <button
                    type="button"
                    disabled={page * 10 >= total}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1 text-xs disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
