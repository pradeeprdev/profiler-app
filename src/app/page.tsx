import Link from 'next/link';
import { Card } from '../shared/ui';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50 to-white">
      <header className="max-w-6xl mx-auto px-6 py-5 flex items-center justify-between">
        <span className="text-xl font-bold tracking-tight text-slate-900">
          Profiler
        </span>
        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="rounded-lg px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Sign in
          </Link>
          <Link
            href="/register"
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Create account
          </Link>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        <div className="max-w-3xl">
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
            Manage your professional identity, resumes, and network in one self-service platform.
          </h1>
          <p className="mt-4 text-lg text-slate-600">
            Build your verified professional profile, customize and export resumes to PDF and Word, control visibility, and connect with peers.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/register"
              className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              Get started
            </Link>
            <Link
              href="/dashboard"
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Open dashboard
            </Link>
          </div>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          <Card>
            <h2 className="font-semibold text-slate-900">Professional Profile</h2>
            <p className="mt-2 text-sm text-slate-600">
              Manage experience, education, skills, certifications, achievements, and granular privacy controls.
            </p>
          </Card>
          <Card>
            <h2 className="font-semibold text-slate-900">Resume Builder & Export</h2>
            <p className="mt-2 text-sm text-slate-600">
              Create multiple resumes, customize curated templates, and export to PDF or Word formats.
            </p>
          </Card>
          <Card>
            <h2 className="font-semibold text-slate-900">Social & Messaging</h2>
            <p className="mt-2 text-sm text-slate-600">
              Publish posts, grow connections, engage with your network, and exchange private messages.
            </p>
          </Card>
        </div>
      </main>
    </div>
  );
}
