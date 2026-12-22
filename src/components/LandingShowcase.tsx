'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import { getUserSession } from '../lib/api';
import { useTheme } from './ThemeProvider';

type ShowcaseTab = 'portfolio' | 'resume' | 'import';

const PORTFOLIO_TEMPLATES = [
  {
    name: 'Editorial Minimal',
    category: 'Minimal Portfolio',
    accent: 'from-zinc-900 to-zinc-700',
    bg: 'bg-stone-50 dark:bg-zinc-900',
    tagline: 'Magazine serif typography & restrained whitespace',
  },
  {
    name: 'Modern Developer',
    category: 'Developer Portfolio',
    accent: 'from-emerald-500 to-sky-500',
    bg: 'bg-slate-950 text-white',
    tagline: 'Architecture highlights, stack matrix & engineering timeline',
  },
  {
    name: 'Creative Studio',
    category: 'Creative Professional',
    accent: 'from-orange-600 to-amber-500',
    bg: 'bg-amber-50/70 dark:bg-zinc-900',
    tagline: 'Asymmetric visual galleries & bold display headings',
  },
  {
    name: 'Swiss Grid',
    category: 'UI/UX Designer',
    accent: 'from-red-600 to-neutral-900',
    bg: 'bg-stone-100 dark:bg-zinc-900',
    tagline: 'Strict architectural grid lines & numbered sections',
  },
  {
    name: 'Dark Premium',
    category: 'Product Designer',
    accent: 'from-indigo-500 to-purple-500',
    bg: 'bg-zinc-950 text-white',
    tagline: 'Obsidian glass surfaces & luminous product case studies',
  },
  {
    name: 'Bento Portfolio',
    category: 'Software Engineer',
    accent: 'from-indigo-600 to-cyan-500',
    bg: 'bg-slate-100 dark:bg-zinc-900',
    tagline: 'Modular bento tiles balancing bio, stack & milestones',
  },
  {
    name: 'Personal Brand',
    category: 'Executive / Consultant',
    accent: 'from-emerald-800 to-amber-700',
    bg: 'bg-stone-50 dark:bg-zinc-900',
    tagline: 'Portrait-led executive narrative, testimonials & advisory',
  },
  {
    name: 'Academic / Fresher',
    category: 'Student / Fresher',
    accent: 'from-blue-600 to-teal-600',
    bg: 'bg-white dark:bg-zinc-900',
    tagline: 'Education-forward credentials, internships & CV banner',
  },
  {
    name: 'Chartered Accountant',
    category: 'Finance & CA Advisory',
    accent: 'from-slate-900 to-amber-600',
    bg: 'bg-stone-50 dark:bg-zinc-900',
    tagline: 'Statutory audit mandates, ICAI fellowships & CFO advisory',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Sign Up or Import in Seconds',
    description:
      'Create your account and skip manual typing: upload a PDF/Word resume, paste plain or LaTeX text, or paste your existing portfolio URL to automatically populate your entire profile.',
  },
  {
    step: '02',
    title: 'Pick a Portfolio & Resume Style',
    description:
      'Choose from 9 purpose-built portfolio websites (including Deedy-inspired developer layouts and Chartered Accountant advisory themes) and 5 ATS-ready resume templates.',
  },
  {
    step: '03',
    title: 'Customize Without Writing Code',
    description:
      'Reorder sections, toggle visibility, edit typography, spacing, and color presets in the live 3-pane studio with Desktop, Tablet, and Mobile previews plus undo/redo.',
  },
  {
    step: '04',
    title: 'Publish & Download Anywhere',
    description:
      'Publish a fast, SEO-ready portfolio at /p/username while keeping private contact details protected—and download resumes as PDF, Word (.docx), PNG, JPG, or LaTeX (.tex).',
  },
];

const FAQS = [
  {
    q: 'Can I import my existing PDF/Word resume or portfolio website automatically?',
    a: 'Yes. Open Profile or Portfolio Builder and click Auto-Fill from Resume / Website. You can upload a PDF, Word (.docx), TXT, Markdown, or LaTeX (.tex) file, paste raw text, or enter any public portfolio URL. Profiler previews every extracted field—name, headline, bio, skills, experience, education, projects, and certifications—before saving.',
  },
  {
    q: 'What file formats can I download my resume in?',
    a: 'Every resume created in the Resume Studio can be downloaded in one click as a high-resolution A4 PDF, editable Microsoft Word (.docx), crisp PNG or JPG image, or compilable LaTeX (.tex) source (using the Deedy OpenFont structure), alongside browser vector printing.',
  },
  {
    q: 'Will publishing my portfolio expose my private email or phone number?',
    a: 'No. Profiler strictly separates private account fields from public portfolio and profile visibility. Email and phone numbers remain hidden on /p/username and /u/username unless you explicitly opt in to display them.',
  },
  {
    q: 'Can I switch templates or edit content after publishing?',
    a: 'Yes. All portfolio sections, experiences, projects, and theme settings persist independently in PostgreSQL and are version-pinned so template updates never break your live site. You can switch presets, reorder sections, save drafts, and republish anytime.',
  },
  {
    q: 'Is Profiler suited for non-tech professionals like Chartered Accountants?',
    a: 'Yes. Alongside engineering and design layouts (Deedy Two-Column LaTeX, Modern Developer, Swiss Grid, Dark Premium), Profiler includes dedicated Chartered Accountant portfolio and resume templates built around ICAI fellowships, statutory audit mandates, taxation domains, and consultation CTAs.',
  },
];

export function LandingShowcase() {
  const { theme, setTheme } = useTheme();
  const [isSignedIn, setIsSignedIn] = useState(false);
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('portfolio');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    setIsSignedIn(Boolean(getUserSession()));
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-slate-900 dark:bg-zinc-950 dark:text-zinc-100 selection:bg-indigo-600 selection:text-white">
      {/* Sticky Navigation */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-zinc-800/80 bg-white/85 dark:bg-zinc-950/85 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <span className="h-8 w-8 rounded-lg bg-gradient-to-br from-indigo-600 to-slate-900 dark:from-indigo-500 dark:to-sky-500 text-white font-bold text-sm flex items-center justify-center shadow-xs">
              P
            </span>
            <span className="text-base sm:text-lg font-bold tracking-tight">Profiler</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-600 dark:text-zinc-400">
            <a href="#features" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Features
            </a>
            <a href="#templates" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Portfolio Templates
            </a>
            <a href="#resumes" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Resume Studio
            </a>
            <a href="#how-it-works" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#faq" className="hover:text-slate-950 dark:hover:text-white transition-colors">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle color theme"
              className="rounded-lg border border-slate-200 dark:border-zinc-800 px-2 sm:px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-zinc-300 hover:bg-slate-100 dark:hover:bg-zinc-900"
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>

            {isSignedIn ? (
              <Link
                href="/dashboard"
                className="rounded-lg bg-indigo-600 px-3 sm:px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                Dashboard →
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-2.5 sm:px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-900 transition-colors whitespace-nowrap"
                >
                  Sign in
                </Link>
                <Link
                  href="/register"
                  className="rounded-lg bg-slate-900 dark:bg-white px-3 sm:px-4 py-2 text-xs font-semibold text-white dark:text-slate-950 hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-zinc-800/80">
          <div className="pointer-events-none absolute inset-x-0 -top-40 -z-10 flex justify-center overflow-hidden blur-3xl">
            <div className="h-80 w-[46rem] rounded-full bg-gradient-to-tr from-indigo-500/20 via-sky-400/15 to-emerald-400/15 dark:from-indigo-500/15 dark:via-purple-500/10 dark:to-sky-500/10" />
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-14 pb-20 sm:pt-20 sm:pb-24">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200/80 dark:border-indigo-900/80 bg-indigo-50/70 dark:bg-indigo-950/50 px-3.5 py-1 text-xs font-medium text-indigo-700 dark:text-indigo-300">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-600 dark:bg-indigo-400" />
                Self-Service Identity · Portfolio Websites · LaTeX-Grade Resumes
              </div>

              <h1 className="text-4xl sm:text-6xl font-bold tracking-tight leading-[1.06] text-slate-950 dark:text-white">
                Your entire professional identity,{' '}
                <span className="bg-gradient-to-r from-indigo-600 via-sky-600 to-emerald-600 dark:from-indigo-400 dark:via-sky-400 dark:to-emerald-400 bg-clip-text text-transparent">
                  built once and published everywhere.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-zinc-400 max-w-2xl mx-auto leading-relaxed">
                Upload an existing resume or paste any portfolio URL to auto-fill your profile. Launch bespoke personal websites at{' '}
                <code className="rounded bg-slate-100 dark:bg-zinc-800 px-1.5 py-0.5 text-xs font-mono text-slate-800 dark:text-zinc-200">
                  /p/username
                </code>
                , export Deedy LaTeX, Word, PDF &amp; PNG resumes, and connect on your own privacy terms.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href={isSignedIn ? '/dashboard' : '/register'}
                  className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 transition-colors"
                >
                  {isSignedIn ? 'Go to Workspace' : 'Create Free Account'}
                </Link>
                <Link
                  href="/templates"
                  className="rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-6 py-3 text-sm font-semibold text-slate-800 dark:text-zinc-200 hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  Explore Portfolio Templates
                </Link>
                {!isSignedIn ? (
                  <Link
                    href="/login"
                    className="rounded-lg px-4 py-3 text-sm font-semibold text-slate-600 dark:text-zinc-400 hover:text-slate-950 dark:hover:text-white"
                  >
                    Try Demo Account →
                  </Link>
                ) : null}
              </div>

              <div className="pt-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-slate-500 dark:text-zinc-400">
                <span>✓ 9 Custom Portfolio Layouts</span>
                <span>✓ 5 Resume Templates incl. Deedy &amp; CA</span>
                <span>✓ PDF, Word (.docx), PNG, JPG &amp; .tex</span>
                <span>✓ Resume &amp; Website Scraper Auto-Fill</span>
              </div>
            </div>

            {/* Interactive Product Preview Window */}
            <div className="mt-14 max-w-5xl mx-auto rounded-2xl border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/70 shadow-2xl shadow-slate-900/5 dark:shadow-black/40 overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  <span className="ml-2 text-[11px] font-mono text-slate-400">
                    profiler.app/{activeTab === 'portfolio' ? 'p/rohan-fca' : activeTab === 'resume' ? 'resumes' : 'profile/import'}
                  </span>
                </div>

                <div className="flex gap-1 rounded-lg bg-slate-100 dark:bg-zinc-800 p-1 text-xs">
                  {(
                    [
                      ['portfolio', '3-Pane Portfolio Builder'],
                      ['resume', 'LaTeX & Word Resume Studio'],
                      ['import', 'Resume & Website Importer'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setActiveTab(key)}
                      className={`rounded-md px-3 py-1 font-medium transition-colors ${
                        activeTab === key
                          ? 'bg-white dark:bg-zinc-950 text-slate-950 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Showcase Tab Contents */}
              <div className="p-5 sm:p-8">
                {activeTab === 'portfolio' ? (
                  <div className="grid gap-4 lg:grid-cols-12 items-stretch">
                    {/* Left Panel Mock */}
                    <div className="lg:col-span-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 space-y-3 text-xs">
                      <p className="font-semibold uppercase tracking-wider text-[10px] text-slate-400">
                        Sections &amp; Order
                      </p>
                      {[
                        ['Practice Masthead', true],
                        ['Practice Overview', true],
                        ['Advisory Services', true],
                        ['ICAI Fellowships', true],
                        ['Representative Mandates', true],
                        ['Tax Alerts & Articles', false],
                      ].map(([sec, on]) => (
                        <div
                          key={String(sec)}
                          className="flex items-center justify-between rounded-md border border-slate-100 dark:border-zinc-800 px-2.5 py-1.5"
                        >
                          <span className="truncate font-medium">{sec}</span>
                          <span
                            className={`h-2 w-2 rounded-full ${
                              on ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-zinc-700'
                            }`}
                          />
                        </div>
                      ))}
                    </div>

                    {/* Center Live Site Preview Mock */}
                    <div className="lg:col-span-6 rounded-xl border border-slate-200 dark:border-zinc-800 bg-[#f8f7f4] text-slate-900 p-6 space-y-4">
                      <div className="flex items-center justify-between border-y border-slate-300/80 py-2 text-[10px] uppercase tracking-widest text-slate-600">
                        <span>Chartered Accountancy · Advisory</span>
                        <span>Mumbai · Remote</span>
                      </div>
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold uppercase tracking-widest text-amber-700">
                          Managing Partner · Statutory Audit &amp; CFO Advisory
                        </p>
                        <h3 className="font-serif text-2xl font-semibold text-[#0f2942]">
                          CA Rohan Deshmukh, FCA
                        </h3>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          Advising venture-backed startups and listed subsidiaries on Ind AS reporting, cross-border tax structuring, and M&amp;A diligence.
                        </p>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-1">
                        {['Statutory Audit', 'Transfer Pricing', 'Virtual CFO'].map((srv) => (
                          <div
                            key={srv}
                            className="rounded border border-slate-200 bg-white p-2.5 text-[11px] font-semibold text-[#0f2942]"
                          >
                            {srv}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Right Theme Inspector Mock */}
                    <div className="lg:col-span-3 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 space-y-3 text-xs">
                      <p className="font-semibold uppercase tracking-wider text-[10px] text-slate-400">
                        Design Controls
                      </p>
                      <div className="space-y-1.5">
                        <p className="text-[11px] text-slate-500">Theme Preset</p>
                        <div className="grid grid-cols-2 gap-1.5">
                          <span className="rounded border border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 text-[11px] font-medium text-indigo-700 dark:text-indigo-300">
                            Sovereign Navy
                          </span>
                          <span className="rounded border border-slate-200 dark:border-zinc-800 px-2 py-1 text-[11px]">
                            Boardroom
                          </span>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <p className="text-[11px] text-slate-500">Typography &amp; Width</p>
                        <div className="rounded bg-slate-100 dark:bg-zinc-900 p-2 text-[11px] space-y-1">
                          <div className="flex justify-between">
                            <span>Headings</span>
                            <span className="font-mono">Serif XL</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Viewport</span>
                            <span className="font-mono">Desktop / Mobile</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeTab === 'resume' ? (
                  <div className="grid gap-6 md:grid-cols-12 items-center">
                    <div className="md:col-span-5 space-y-3 text-xs">
                      <span className="inline-block rounded-full bg-indigo-100 dark:bg-indigo-950 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 dark:text-indigo-300">
                        5 Export Formats Included
                      </span>
                      <h3 className="text-lg font-bold">
                        Deedy LaTeX &amp; Executive Resumes — Exported Cleanly
                      </h3>
                      <p className="text-slate-600 dark:text-zinc-400 leading-relaxed">
                        Edit grouped technical skills, metric-driven experience bullets, projects, and ICAI/academic credentials with instant live preview. Download in the format any recruiter or client asks for:
                      </p>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {['PDF (A4)', 'Word (.docx)', 'PNG Image', 'JPG Image', 'LaTeX (.tex)'].map(
                          (fmt) => (
                            <span
                              key={fmt}
                              className="rounded-md border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1 font-medium"
                            >
                              {fmt}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                    <div className="md:col-span-7 rounded-xl border border-slate-200 bg-white text-slate-900 p-5 shadow-sm space-y-3">
                      <div className="text-center border-b border-slate-200 pb-2">
                        <p className="text-xl tracking-tight">
                          <span className="font-extralight">Aarav </span>
                          <span className="font-bold">Mehta</span>
                        </p>
                        <p className="text-[10px] text-blue-700">
                          aarav@profiler.dev | +91-9876543210 | Portfolio | GitHub | LinkedIn
                        </p>
                      </div>
                      <div className="grid grid-cols-12 gap-4 text-[10px]">
                        <div className="col-span-4 border-r border-slate-200 pr-3 space-y-2">
                          <p className="uppercase tracking-wider text-slate-400 font-semibold">
                            Technical Skills
                          </p>
                          <p>
                            <strong>Front-End</strong>
                            <br />
                            React.js • Next.js • TypeScript
                          </p>
                          <p>
                            <strong>Back-End</strong>
                            <br />
                            Node.js • NestJS • FastAPI
                          </p>
                        </div>
                        <div className="col-span-8 space-y-2">
                          <p className="uppercase tracking-wider text-slate-400 font-semibold">
                            Experience
                          </p>
                          <div>
                            <p className="font-bold">
                              NORTHSTAR SYSTEMS | Staff Software Engineer
                            </p>
                            <p className="text-slate-600 mt-0.5">
                              • Engineered streaming pipeline serving <strong>10,000+ assets</strong>; improved search speed by <strong>40%</strong>.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : null}

                {activeTab === 'import' ? (
                  <div className="grid gap-6 md:grid-cols-12 items-center">
                    <div className="md:col-span-5 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                        Zero Manual Re-Entry
                      </p>
                      <h3 className="text-lg font-bold">
                        Feed Your Profile from a File, Pasted Text, or Live Website
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                        Already have a resume PDF, a Word CV, LaTeX source, or an existing personal site? Import it once, inspect extracted structured sections, and apply directly to your Profile or Portfolio.
                      </p>
                    </div>
                    <div className="md:col-span-7 grid sm:grid-cols-3 gap-3 text-xs">
                      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 space-y-1.5">
                        <p className="font-semibold">1. Upload Resume</p>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                          PDF, Word (.docx), TXT, Markdown, or .tex files up to 5 MB.
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 space-y-1.5">
                        <p className="font-semibold">2. Paste Content</p>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                          Paste LinkedIn summary, plain CV text, or Deedy LaTeX source.
                        </p>
                      </div>
                      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 p-4 space-y-1.5">
                        <p className="font-semibold">3. Scrape URL</p>
                        <p className="text-[11px] text-slate-500 dark:text-zinc-400">
                          SSRF-protected scraper reads HTML, OpenGraph, JSON-LD &amp; links.
                        </p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </section>

        {/* CORE VALUE STATS STRIP */}
        <section className="border-b border-slate-200/80 dark:border-zinc-800/80 bg-slate-50/60 dark:bg-zinc-900/30">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center sm:text-left">
            {[
              ['9 Templates', 'Editorial, Developer, Bento, Swiss Grid, Dark & Chartered Accountant'],
              ['5 Export Formats', 'PDF, Word (.docx), PNG Image, JPG Image & LaTeX (.tex)'],
              ['3 Import Sources', 'Upload PDF/DOCX, Paste Text/LaTeX, or Scrape Any Public Portfolio URL'],
              ['Privacy-First', 'Granular Public / Connections / Private visibility & opt-in contact sharing'],
            ].map(([stat, desc]) => (
              <div key={stat} className="space-y-1">
                <p className="text-xl sm:text-2xl font-bold tracking-tight">{stat}</p>
                <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* DETAILED FEATURE DEEP DIVES */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 space-y-20">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
              Platform Capabilities
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
              Everything you need to present your career—without juggling five different tools.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed">
              Most professionals keep an outdated PDF on their laptop, a half-finished bio on social networks, and an expensive domain builder they rarely update. Profiler unifies your identity in one structured workspace.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 p-7 space-y-3 bg-white dark:bg-zinc-900/60">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-sm font-bold">
                01
              </span>
              <h3 className="text-lg font-semibold">Visual 3-Pane Portfolio Builder</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Manage Hero, About, Experience, Education, Skills, Projects, Certifications, Publications, Services, Testimonials, and Resume Download from the left panel while watching Desktop, Tablet, and Mobile previews update in real time.
              </p>
              <ul className="text-xs text-slate-500 dark:text-zinc-400 space-y-1 pt-2">
                <li>• Drag-free instant section reordering &amp; visibility toggles</li>
                <li>• Light/Dark mode, fonts, spacing, radius &amp; preset switcher</li>
                <li>• Draft autosave, Undo/Redo history &amp; SEO OpenGraph tags</li>
              </ul>
            </div>

            <div
              id="resumes"
              className="rounded-2xl border border-slate-200 dark:border-zinc-800 p-7 space-y-3 bg-white dark:bg-zinc-900/60"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 text-sm font-bold">
                02
              </span>
              <h3 className="text-lg font-semibold">LaTeX-Grade Resume Studio</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Build multiple role-tailored resumes using our Deedy Two-Column (LaTeX), Chartered Accountant, Executive Classic, Modern Minimal, or Creative Studio templates with automatic inline <strong>bold metric highlighting</strong>.
              </p>
              <ul className="text-xs text-slate-500 dark:text-zinc-400 space-y-1 pt-2">
                <li>• Download instant A4 PDF or editable Word (.docx)</li>
                <li>• Export crisp 2.5x high-DPI PNG or JPG images for sharing</li>
                <li>• Download raw compilable LaTeX (.tex) source anytime</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 p-7 space-y-3 bg-white dark:bg-zinc-900/60">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 dark:bg-amber-950 text-amber-600 dark:text-amber-400 text-sm font-bold">
                03
              </span>
              <h3 className="text-lg font-semibold">Smart Resume &amp; Website Scraper</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Never re-type 10 years of work history. Upload a PDF or Word document, paste LaTeX/resume text, or enter an existing portfolio URL. Review extracted fields and fill your Profile or Portfolio in one click.
              </p>
              <ul className="text-xs text-slate-500 dark:text-zinc-400 space-y-1 pt-2">
                <li>• Extracts Contact, Bio, Skills, Experience, Education &amp; Projects</li>
                <li>• Reads OpenGraph metadata, JSON-LD schemas &amp; social links</li>
                <li>• Smart deduplication prevents duplicate entries on re-import</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 p-7 space-y-3 bg-white dark:bg-zinc-900/60">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-sky-50 dark:bg-sky-950 text-sky-600 dark:text-sky-400 text-sm font-bold">
                04
              </span>
              <h3 className="text-lg font-semibold">Public URLs Without Privacy Leaks</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Publish server-rendered portfolio sites to <code className="text-xs font-mono">/p/your-name</code> and public profiles to <code className="text-xs font-mono">/u/username</code> while keeping private account emails, phones, and drafts completely isolated.
              </p>
              <ul className="text-xs text-slate-500 dark:text-zinc-400 space-y-1 pt-2">
                <li>• Choose Public, Connections Only, or Private per profile</li>
                <li>• Independent toggles to show or hide email and phone</li>
                <li>• Version-pinned templates protect live sites from breaking changes</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 p-7 space-y-3 bg-white dark:bg-zinc-900/60">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-purple-50 dark:bg-purple-950 text-purple-600 dark:text-purple-400 text-sm font-bold">
                05
              </span>
              <h3 className="text-lg font-semibold">Professional Feed &amp; Direct Messaging</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Share updates, publish career milestones, connect with peers, like, comment, and share posts, and hold private 1-on-1 conversations with real-time notification tracking.
              </p>
              <ul className="text-xs text-slate-500 dark:text-zinc-400 space-y-1 pt-2">
                <li>• Follower &amp; connection network management</li>
                <li>• Private messaging gated by your connection preferences</li>
                <li>• Unified notification feed &amp; activity audit history</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 p-7 space-y-3 bg-white dark:bg-zinc-900/60">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-rose-50 dark:bg-rose-950 text-rose-600 dark:text-rose-400 text-sm font-bold">
                06
              </span>
              <h3 className="text-lg font-semibold">Cloudflare R2 Media &amp; Security</h3>
              <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                Profile photos, portfolio covers, project galleries, and resume attachments are validated for MIME type and file size and stored securely in Cloudflare R2 with strict per-user access control.
              </p>
              <ul className="text-xs text-slate-500 dark:text-zinc-400 space-y-1 pt-2">
                <li>• Safe URL sanitization blocks XSS/script links everywhere</li>
                <li>• Owner-verified edits and deletes across every endpoint</li>
                <li>• Password reset, session rotation &amp; account security controls</li>
              </ul>
            </div>
          </div>
        </section>

        {/* PORTFOLIO TEMPLATE GALLERY PREVIEW */}
        <section
          id="templates"
          className="border-y border-slate-200/80 dark:border-zinc-800/80 bg-slate-50/70 dark:bg-zinc-900/30 py-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                  9 Distinct Portfolio Designs
                </p>
                <h2 className="text-3xl font-bold tracking-tight">
                  Designed like bespoke websites, not generic profile cards.
                </h2>
                <p className="text-sm text-slate-600 dark:text-zinc-400">
                  Switch between Desktop and Mobile live previews, save favorites, and tailor every color, font, and layout section.
                </p>
              </div>
              <Link
                href="/templates"
                className="rounded-lg bg-slate-900 dark:bg-white px-4 py-2.5 text-xs font-semibold text-white dark:text-slate-950 hover:opacity-90 shrink-0"
              >
                Open Full Template Gallery →
              </Link>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {PORTFOLIO_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.name}
                  className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden flex flex-col justify-between hover:border-indigo-500/60 transition-colors"
                >
                  <div className={`h-32 p-5 flex flex-col justify-between ${tpl.bg} border-b border-slate-200/70 dark:border-zinc-800`}>
                    <div className="flex items-center justify-between">
                      <span
                        className={`h-2.5 w-14 rounded-full bg-gradient-to-r ${tpl.accent}`}
                      />
                      <span className="text-[10px] font-medium uppercase tracking-wider opacity-70">
                        {tpl.category}
                      </span>
                    </div>
                    <p className="text-lg font-bold tracking-tight">{tpl.name}</p>
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-600 dark:text-zinc-400">
                      {tpl.tagline}
                    </p>
                    <Link
                      href="/templates"
                      className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 shrink-0 hover:underline"
                    >
                      Preview
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* STEP-BY-STEP HOW IT WORKS */}
        <section id="how-it-works" className="max-w-7xl mx-auto px-4 sm:px-6 py-20 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
              Step-by-Step Guide
            </p>
            <h2 className="text-3xl font-bold tracking-tight">
              Go from raw resume to published website in under 5 minutes.
            </h2>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-6 space-y-3"
              >
                <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400">
                  STEP {item.step}
                </span>
                <h3 className="text-base font-semibold">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* DISCIPLINE PLAYBOOKS */}
        <section className="border-t border-slate-200/80 dark:border-zinc-800/80 bg-slate-50/50 dark:bg-zinc-900/20 py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
                Built For Every Profession
              </p>
              <h2 className="text-3xl font-bold tracking-tight">
                Tailored workflows across engineering, finance, and design.
              </h2>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
                <h3 className="text-base font-semibold">
                  Software Engineers &amp; Developers
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Pair the <strong>Modern Developer</strong> or <strong>Bento</strong> portfolio with the <strong>Deedy Two-Column (LaTeX)</strong> resume. Highlight LeetCode/GitHub links, system architectures, and export compilable <code className="text-xs">.tex</code> or A4 PDFs.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
                <h3 className="text-base font-semibold">
                  Chartered Accountants &amp; Advisors
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Present your practice with the <strong>Chartered Accountant</strong> portfolio and matching executive CV. Spotlight ICAI/DISA/IBBI registrations, statutory audit mandates, transfer pricing work, and consultation CTAs.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-3">
                <h3 className="text-base font-semibold">
                  Designers, Students &amp; Consultants
                </h3>
                <p className="text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                  Showcase case studies in <strong>Editorial Minimal</strong>, <strong>Swiss Grid</strong>, <strong>Creative Studio</strong>, or <strong>Academic / Fresher</strong> with custom color presets, typography controls, and instant resume downloads.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ ACCORDION */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 py-20 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600 dark:text-indigo-400">
              Frequently Asked Questions
            </p>
            <h2 className="text-3xl font-bold tracking-tight">
              Clear answers before you start.
            </h2>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-zinc-800 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="p-5 sm:p-6">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-4 text-left"
                  >
                    <span className="text-sm sm:text-base font-semibold">
                      {item.q}
                    </span>
                    <span className="text-lg font-mono text-slate-400 shrink-0">
                      {isOpen ? '−' : '+'}
                    </span>
                  </button>
                  {isOpen ? (
                    <p className="mt-3 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {item.a}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>

        {/* FINAL CTA BANNER */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
          <div className="rounded-3xl bg-slate-900 dark:bg-zinc-900 border border-slate-800 text-white px-6 py-12 sm:px-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-3">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-400">
                Ready in Minutes
              </p>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
                Launch your portfolio website and export-ready CV today.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed">
                Start from an uploaded PDF/Word resume, an existing portfolio URL, or one of 9 bespoke templates.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href={isSignedIn ? '/dashboard' : '/register'}
                className="rounded-lg bg-indigo-500 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-400 transition-colors"
              >
                {isSignedIn ? 'Open Workspace' : 'Create Free Account'}
              </Link>
              {!isSignedIn ? (
                <Link
                  href="/login"
                  className="rounded-lg border border-slate-700 bg-slate-800 px-6 py-3 text-sm font-semibold text-slate-100 hover:bg-slate-700 transition-colors"
                >
                  Sign In
                </Link>
              ) : null}
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-slate-200 dark:border-zinc-800 py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900 dark:text-zinc-100">
              Profiler
            </span>
            <span>· Self-Service Professional Identity, Portfolio &amp; Resume Studio</span>
          </div>
          <div className="flex flex-wrap gap-5">
            <Link href="/templates" className="hover:text-slate-900 dark:hover:text-white">
              Portfolio Gallery
            </Link>
            <Link href="/resumes" className="hover:text-slate-900 dark:hover:text-white">
              Resume Studio
            </Link>
            <Link href="/login" className="hover:text-slate-900 dark:hover:text-white">
              Sign In
            </Link>
            <Link href="/register" className="hover:text-slate-900 dark:hover:text-white">
              Register
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
