'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import React, { useState } from 'react';
import { apiFetch, setUserSession } from '../../lib/api';
import { AuthResponse } from '../../shared/types';
import { Spinner } from '../../shared/ui';
import { loginSchema } from '../../shared/validation';

const DEFAULT_EMAIL = 'member@profiler.local';
const DEFAULT_PASSWORD = 'Member@12345!';

export default function UserLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(DEFAULT_EMAIL);
  const [password, setPassword] = useState(DEFAULT_PASSWORD);
  const [showPassword, setShowPassword] = useState(false);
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

  function handleFillDemo() {
    setEmail(DEFAULT_EMAIL);
    setPassword(DEFAULT_PASSWORD);
    setError(null);
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-white dark:bg-zinc-950 text-slate-900 dark:text-zinc-100">
      {/* Left Brand Showcase Panel */}
      <aside className="hidden lg:flex lg:col-span-6 relative overflow-hidden bg-slate-950 text-white p-12 flex-col justify-between">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(99,102,241,0.28),_transparent_55%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.18),_transparent_50%)]" />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-sky-500 text-white font-bold text-sm flex items-center justify-center shadow-lg shadow-indigo-500/30">
              P
            </span>
            <span className="text-lg font-bold tracking-tight">Profiler</span>
          </Link>
          <Link
            href="/"
            className="text-xs font-medium text-slate-400 hover:text-white transition-colors"
          >
            ← Back to Home
          </Link>
        </div>

        <div className="relative z-10 max-w-lg space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs font-medium text-indigo-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Self-Service Career &amp; Portfolio Studio
          </div>

          <h2 className="text-4xl font-bold tracking-tight leading-[1.12]">
            One workspace for your portfolio site, LaTeX CV, and network.
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed">
            Auto-fill your profile from an existing resume or website URL, customize 9 bespoke portfolio layouts, and download resumes in PDF, Word (.docx), PNG, JPG, or LaTeX (.tex).
          </p>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {[
              ['9 Portfolio Designs', 'Editorial, CA, Developer & Bento'],
              ['5 Export Formats', 'PDF, Word, PNG, JPG & .tex'],
              ['Smart Importer', 'Upload PDF/DOCX or scrape URL'],
              ['Privacy Controls', 'Opt-in public email & phone'],
            ].map(([title, sub]) => (
              <div
                key={title}
                className="rounded-xl border border-white/10 bg-white/5 p-3.5 backdrop-blur-xs"
              >
                <p className="text-xs font-semibold text-white">{title}</p>
                <p className="mt-0.5 text-[11px] text-slate-400">{sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-6">
          <span>Trusted identity isolation · Cloudflare R2 media</span>
          <Link href="/templates" className="text-indigo-300 hover:text-indigo-200">
            Preview Templates →
          </Link>
        </div>
      </aside>

      {/* Right Sign-In Form */}
      <main className="lg:col-span-6 flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md space-y-6">
          {/* Mobile Brand Header */}
          <div className="flex lg:hidden items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2">
              <span className="h-8 w-8 rounded-lg bg-indigo-600 text-white text-xs font-bold flex items-center justify-center">
                P
              </span>
              <span className="text-base font-bold">Profiler</span>
            </Link>
            <Link
              href="/"
              className="text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              ← Home
            </Link>
          </div>

          <div className="space-y-1.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Welcome back
            </h1>
            <p className="text-sm text-slate-500 dark:text-zinc-400">
              Sign in to manage your profile, portfolios, resumes, and messages.
            </p>
          </div>

          {/* Demo Credential Banner */}
          <div className="rounded-xl border border-indigo-200/80 dark:border-indigo-900/70 bg-indigo-50/70 dark:bg-indigo-950/30 px-3.5 py-2.5 flex items-center justify-between gap-3">
            <div className="text-xs">
              <p className="font-semibold text-indigo-900 dark:text-indigo-200">
                Demo Member Ready
              </p>
              <p className="text-[11px] text-indigo-700/80 dark:text-indigo-300/80 font-mono">
                {DEFAULT_EMAIL}
              </p>
            </div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="rounded-lg border border-indigo-300 dark:border-indigo-800 bg-white dark:bg-zinc-900 px-2.5 py-1 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-50 shrink-0"
            >
              Refill Demo
            </button>
          </div>

          {error ? (
            <div className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="user-email"
                className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
              >
                Email address
              </label>
              <input
                id="user-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="user-password"
                  className="block text-xs font-semibold text-slate-700 dark:text-zinc-300"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="user-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2.5 pr-16 text-sm transition-shadow focus:outline-none focus:ring-2 focus:ring-indigo-500/70 focus:border-indigo-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-2.5 my-auto h-7 rounded-md px-2 text-[11px] font-medium text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-600/20 hover:bg-indigo-700 transition-colors disabled:opacity-50"
            >
              {loading ? (
                <span className="inline-flex items-center justify-center gap-2">
                  <Spinner size="sm" /> Signing in...
                </span>
              ) : (
                'Sign in to Workspace'
              )}
            </button>
          </form>

          <div className="pt-2 border-t border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-zinc-400">
            <p>
              New to Profiler?{' '}
              <Link
                href="/register"
                className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
              >
                Create free account
              </Link>
            </p>
            <Link
              href="/accept-invite"
              className="font-medium text-slate-600 dark:text-zinc-300 hover:underline"
            >
              Accept invitation →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
