'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { apiFetch, setUserSession } from '../../lib/api';
import { AuthResponse } from '../../shared/types';
import { loginSchema } from '../../shared/validation';

const IS_DEV = process.env.NODE_ENV !== 'production';

export default function UserLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(IS_DEV ? 'member@profiler.local' : '');
  const [password, setPassword] = useState(IS_DEV ? 'Member@12345!' : '');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError('Please enter a valid email and password.');
      return;
    }

    setLoading(true);
    try {
      const session = await apiFetch<AuthResponse>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setUserSession(session);
      router.replace('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 px-4">
      <div className="w-full max-w-sm rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
            P
          </div>
          <h1 className="text-lg font-semibold tracking-tight">
            Sign in to Profiler
          </h1>
        </div>
        <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
          Workspace &amp; Professional Identity Portal
        </p>
        {IS_DEV ? (
          <p className="mt-2 rounded bg-slate-100 dark:bg-zinc-800 px-2.5 py-1.5 text-[11px] text-slate-600 dark:text-zinc-300">
            Dev default credentials pre-filled for quick sign-in.
          </p>
        ) : null}

        {error ? (
          <div className="mt-4 rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div>
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-700 dark:text-zinc-300">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="mt-1 w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="mt-5 space-y-1.5 text-center text-xs text-slate-500 dark:text-zinc-400">
          <p>
            New to Profiler?{' '}
            <Link
              href="/register"
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Create account
            </Link>
          </p>
          <p>
            Have an invitation token?{' '}
            <Link
              href="/accept-invite"
              className="text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Accept invite
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
