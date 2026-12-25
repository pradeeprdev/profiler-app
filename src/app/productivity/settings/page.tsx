'use client';

import Link from 'next/link';
import React, { useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import { apiFetch } from '../../../lib/api';

interface ReminderSyncResponse {
  created: number;
  notifications: Array<{
    id: string;
    type: string;
    title: string;
    body: string;
    createdAt: string;
  }>;
}

function ProductivitySettingsContent() {
  const [syncing, setSyncing] = useState(false);
  const [initializing, setInitializing] = useState(false);
  const [syncResult, setSyncResult] = useState<ReminderSyncResponse | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleSyncReminders() {
    setSyncing(true);
    setStatusMessage(null);
    try {
      const res = await apiFetch<ReminderSyncResponse>(
        '/productivity/analytics/reminders/sync',
        { method: 'POST' },
      );
      setSyncResult(res);
      setStatusMessage(
        `Reminder scan complete: ${res.created} new reminder notification(s) generated.`,
      );
    } finally {
      setSyncing(false);
    }
  }

  async function handleInitDomains() {
    setInitializing(true);
    setStatusMessage(null);
    try {
      await apiFetch('/productivity/domains/defaults', { method: 'POST' });
      setStatusMessage('Verified all 8 default Life Domains exist.');
    } finally {
      setInitializing(false);
    }
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Personal OS Settings & Reminders
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          Manage in-app deadline reminders, default Life Domains, and notification triggers.
        </p>
      </div>

      {statusMessage ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30 px-4 py-2.5 text-xs text-emerald-700 dark:text-emerald-300">
          {statusMessage}
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            In-App Reminder Engine
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Scans tasks due today, overdue tasks, upcoming goal deadlines (7d), and milestones (3d) and writes deduplicated alerts to your Notifications center.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleSyncReminders}
              disabled={syncing}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              {syncing ? 'Scanning...' : 'Scan & Sync Reminders Now'}
            </button>
            <Link
              href="/notifications"
              className="rounded-lg border border-slate-200 dark:border-zinc-700 px-3.5 py-2 text-xs font-medium"
            >
              Open Notifications
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Default Life Domains
          </h2>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            Ensure the 8 default life domains (Career, Business, Freelancing, Trading / Investing, Learning, Personal, Health, Finance) are provisioned without duplicating existing ones.
          </p>
          <button
            type="button"
            onClick={handleInitDomains}
            disabled={initializing}
            className="rounded-lg bg-slate-900 dark:bg-zinc-700 px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {initializing ? 'Checking...' : 'Provision Missing Default Domains'}
          </button>
        </div>
      </div>

      {syncResult ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-3">
          <h3 className="text-sm font-semibold">Recent Productivity Alerts</h3>
          {syncResult.notifications.length === 0 ? (
            <p className="text-xs text-slate-400">
              No active due or overdue alerts right now.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-zinc-800">
              {syncResult.notifications.map((n) => (
                <div key={n.id} className="py-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-800 dark:text-zinc-100">
                      {n.title}
                    </p>
                    <span className="text-[10px] rounded bg-slate-100 dark:bg-zinc-800 px-2 py-0.5">
                      {n.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{n.body}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}

export default function ProductivitySettingsPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <ProductivitySettingsContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
