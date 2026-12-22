'use client';

import React, { useState } from 'react';
import { apiFetch } from '../lib/api';

export interface ImportedDraftPayload {
  sourceType?: 'file' | 'text' | 'url';
  sourceSummary?: string;
  fullName?: string;
  headline?: string | null;
  bio?: string | null;
  location?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
  socialLinks?: {
    github?: string;
    linkedin?: string;
    twitter?: string;
    website?: string;
  };
  skills: string[];
  experiences: Array<{
    organization: string;
    title: string;
    location?: string | null;
    startDate: string;
    endDate?: string | null;
    isCurrent?: boolean;
    description?: string | null;
  }>;
  educations: Array<{
    institution: string;
    degree: string;
    fieldOfStudy?: string | null;
    startYear: number;
    endYear?: number | null;
    description?: string | null;
  }>;
  projects: Array<{
    title: string;
    description: string;
    role?: string | null;
    technologies: string[];
    liveUrl?: string | null;
    githubUrl?: string | null;
  }>;
  certifications: Array<{
    name: string;
    issuer: string;
    issuedDate?: string | null;
    credentialUrl?: string | null;
  }>;
}

interface SmartImportModalProps {
  open: boolean;
  targetLabel: string;
  onClose: () => void;
  onApply: (payload: Omit<ImportedDraftPayload, 'sourceType' | 'sourceSummary'>) => Promise<void>;
}

export function SmartImportModal({
  open,
  targetLabel,
  onClose,
  onApply,
}: SmartImportModalProps) {
  const [tab, setTab] = useState<'file' | 'text' | 'url'>('file');
  const [pastedText, setPastedText] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [applying, setApplying] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState<ImportedDraftPayload | null>(null);

  if (!open) return null;

  async function handleExtract(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setExtracting(true);
    try {
      let body: Record<string, unknown>;
      if (tab === 'file') {
        if (!selectedFile) {
          throw new Error('Please choose a PDF, DOCX, TXT, MD, or TEX file.');
        }
        if (selectedFile.size > 5 * 1024 * 1024) {
          throw new Error('Resume file must be 5 MB or smaller.');
        }
        const dataBase64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result));
          reader.onerror = () => reject(new Error('Failed to read selected file'));
          reader.readAsDataURL(selectedFile);
        });
        body = {
          sourceType: 'file',
          filename: selectedFile.name,
          contentType: selectedFile.type || 'application/octet-stream',
          dataBase64,
        };
      } else if (tab === 'text') {
        if (pastedText.trim().length < 20) {
          throw new Error('Paste at least 20 characters of resume or bio text.');
        }
        body = {
          sourceType: 'text',
          text: pastedText,
        };
      } else {
        if (!websiteUrl.trim()) {
          throw new Error('Enter a public portfolio or website URL (https://...).');
        }
        body = {
          sourceType: 'url',
          url: websiteUrl.trim(),
        };
      }

      const extracted = await apiFetch<ImportedDraftPayload>(
        '/profiles/me/import/extract',
        {
          method: 'POST',
          body: JSON.stringify(body),
        },
      );
      setDraft(extracted);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Extraction failed');
    } finally {
      setExtracting(false);
    }
  }

  async function handleConfirmApply() {
    if (!draft) return;
    setApplying(true);
    setError(null);
    try {
      await onApply({
        fullName: draft.fullName?.trim() || undefined,
        headline: draft.headline ?? null,
        bio: draft.bio ?? null,
        location: draft.location ?? null,
        email: draft.email ?? null,
        phone: draft.phone ?? null,
        website: draft.website ?? null,
        socialLinks: draft.socialLinks,
        skills: draft.skills,
        experiences: draft.experiences,
        educations: draft.educations,
        projects: draft.projects,
        certifications: draft.certifications,
      });
      setDraft(null);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to apply imported data');
    } finally {
      setApplying(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold">
              Auto-Fill {targetLabel}
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              Upload a resume, paste text/LaTeX, or scrape an existing portfolio website.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1 text-xs font-medium"
          >
            Close
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          {error ? (
            <div className="rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-3 py-2 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          ) : null}

          {!draft ? (
            <form onSubmit={handleExtract} className="space-y-4">
              <div className="flex gap-1.5 border-b border-slate-200 dark:border-zinc-800 pb-2 text-xs">
                {(
                  [
                    ['file', 'Upload Resume (PDF/Word)'],
                    ['text', 'Paste Text / LaTeX'],
                    ['url', 'Scrape Portfolio URL'],
                  ] as const
                ).map(([k, label]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => {
                      setTab(k);
                      setError(null);
                    }}
                    className={`rounded-md px-3 py-1.5 font-medium ${
                      tab === k
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {tab === 'file' ? (
                <div className="rounded-lg border border-dashed border-slate-300 dark:border-zinc-700 p-6 text-center space-y-2">
                  <p className="text-xs font-medium">
                    Select a PDF, Word (.docx), TXT, Markdown, or LaTeX (.tex) resume
                  </p>
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt,.md,.tex,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="mx-auto block text-xs"
                  />
                  {selectedFile ? (
                    <p className="text-xs text-indigo-600 font-medium">
                      Selected: {selectedFile.name} ({Math.round(selectedFile.size / 1024)} KB)
                    </p>
                  ) : null}
                </div>
              ) : null}

              {tab === 'text' ? (
                <label className="block space-y-1 text-xs">
                  <span className="font-medium">
                    Paste resume text, LinkedIn profile copy, or LaTeX (.tex)
                  </span>
                  <textarea
                    rows={8}
                    value={pastedText}
                    onChange={(e) => setPastedText(e.target.value)}
                    placeholder="Paste your full resume or \documentclass{deedy-resume-openfont} source here..."
                    className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-xs"
                  />
                </label>
              ) : null}

              {tab === 'url' ? (
                <label className="block space-y-1 text-xs">
                  <span className="font-medium">
                    Existing Portfolio or Personal Website URL
                  </span>
                  <input
                    type="url"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    placeholder="https://example.com"
                    className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
                  />
                  <span className="block text-[11px] text-slate-500">
                    Fetches public HTML, meta/OpenGraph tags, JSON-LD person data, social links, and page text safely.
                  </span>
                </label>
              ) : null}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={extracting}
                  className="rounded-md bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  {extracting ? 'Extracting details...' : 'Extract & Preview'}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                  Extracted from {draft.sourceSummary || 'source'} — review before applying
                </span>
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="text-indigo-600 hover:underline"
                >
                  ← Try another source
                </button>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <label className="block space-y-1">
                  <span className="font-medium">Full Name</span>
                  <input
                    value={draft.fullName || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, fullName: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium">Headline / Role</span>
                  <input
                    value={draft.headline || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, headline: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium">Location</span>
                  <input
                    value={draft.location || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, location: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium">Website</span>
                  <input
                    value={draft.website || ''}
                    onChange={(e) =>
                      setDraft({ ...draft, website: e.target.value })
                    }
                    className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs">
                <span className="font-medium">Bio / Summary</span>
                <textarea
                  rows={3}
                  value={draft.bio || ''}
                  onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                  className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                />
              </label>

              <div className="grid gap-3 sm:grid-cols-2 text-xs">
                <div className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-1.5">
                  <p className="font-semibold">
                    Skills ({draft.skills.length})
                  </p>
                  <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto">
                    {draft.skills.map((s) => (
                      <span
                        key={s}
                        className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 text-[11px]"
                      >
                        {s}
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              skills: draft.skills.filter((x) => x !== s),
                            })
                          }
                          className="text-slate-400 hover:text-rose-500"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-1">
                  <p className="font-semibold">Structured Records Detected</p>
                  <ul className="text-[11px] text-slate-600 dark:text-zinc-400 space-y-0.5">
                    <li>• Experience entries: {draft.experiences.length}</li>
                    <li>• Education entries: {draft.educations.length}</li>
                    <li>• Projects / Mandates: {draft.projects.length}</li>
                    <li>• Certifications: {draft.certifications.length}</li>
                  </ul>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-md border border-slate-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={applying}
                  onClick={handleConfirmApply}
                  className="rounded-md bg-emerald-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
                >
                  {applying ? 'Applying...' : `Apply to ${targetLabel}`}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
