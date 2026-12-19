'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { apiFetch } from '../../lib/api';
import { AuditLogEntry, PaginatedResponse } from '../../shared/types';

export default function UserDashboardPage() {
  const [activity, setActivity] = useState<AuditLogEntry[]>([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  useEffect(() => {
    apiFetch<PaginatedResponse<AuditLogEntry>>('/users/me/activity?pageSize=6')
      .then((res) => setActivity(res.items))
      .catch(() => setActivity([]))
      .finally(() => setLoadingActivity(false));
  }, []);

  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <h1 className="text-xl font-semibold tracking-tight">
                  Welcome back, {user.fullName}
                </h1>
                <p className="text-sm text-slate-500 dark:text-zinc-400">
                  Manage your profile, security, and workspace permissions.
                </p>
              </div>
              <Link
                href="/profile"
                className="inline-flex items-center justify-center rounded-md bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Edit Profile
              </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Role
                </p>
                <p className="mt-1.5 text-lg font-semibold">
                  {user.customRoleName || user.role}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Department
                </p>
                <p className="mt-1.5 text-lg font-semibold">
                  {user.department || 'Unassigned'}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Status
                </p>
                <p className="mt-1.5 text-lg font-semibold">{user.status}</p>
              </div>
              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
                <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-zinc-400">
                  Joined
                </p>
                <p className="mt-1.5 text-lg font-semibold">
                  {new Date(user.joiningDate).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
                <h2 className="text-sm font-semibold">Assigned Permissions</h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
                  Module and action permissions granted to your role.
                </p>
                {user.modulePermissions.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No module permissions assigned yet.
                  </p>
                ) : (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {user.modulePermissions.map((mp, idx) => (
                      <span
                        key={`${mp.module}-${mp.action}-${idx}`}
                        className="rounded border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-800 px-2 py-0.5 text-[11px] font-mono"
                      >
                        {mp.module}:{mp.action} ({mp.scope})
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">Recent Activity</h2>
                  <Link
                    href="/settings"
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
                  >
                    View all
                  </Link>
                </div>
                {loadingActivity ? (
                  <p className="mt-4 text-xs text-slate-500">
                    Loading activity...
                  </p>
                ) : activity.length === 0 ? (
                  <p className="mt-4 text-xs text-slate-500">
                    No recorded activity yet.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-slate-100 dark:divide-zinc-800">
                    {activity.map((item) => (
                      <li
                        key={item.id}
                        className="py-2 flex items-center justify-between text-xs"
                      >
                        <span className="font-medium">{item.action}</span>
                        <span className="text-slate-500 dark:text-zinc-400">
                          {new Date(item.createdAt).toLocaleString()}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
