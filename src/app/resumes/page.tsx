'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  downloadResumeAsDocx,
  downloadResumeAsJpg,
  downloadResumeAsPdf,
  downloadResumeAsPng,
  safeFileSlug,
} from '../../components/resume-templates/exporters';
import { generateDeedyLatex } from '../../components/resume-templates/latexExport';
import { ResumeRenderer } from '../../components/resume-templates/ResumeRenderer';
import {
  getDefaultResumeContent,
  getDefaultResumeCustomization,
  ResumeContentData,
  ResumeCustomizationData,
  ResumeRecordDto,
  ResumeTemplateDto,
} from '../../components/resume-templates/types';
import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { apiFetch } from '../../lib/api';
import { AuthenticatedUser, ExportFormat } from '../../shared/types';
import { Button, Card, CardGridSkeleton, Spinner } from '../../shared/ui';

type EditorTab = 'profile' | 'experience' | 'projects' | 'skills';

function ResumeWorkspace({ user }: { user: AuthenticatedUser }) {
  const [templates, setTemplates] = useState<ResumeTemplateDto[]>([]);
  const [resumes, setResumes] = useState<ResumeRecordDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [previewTpl, setPreviewTpl] = useState<ResumeTemplateDto | null>(null);
  const [activeResume, setActiveResume] = useState<ResumeRecordDto | null>(null);
  const [editorTab, setEditorTab] = useState<EditorTab>('profile');

  const [title, setTitle] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [content, setContent] = useState<ResumeContentData>(() =>
    getDefaultResumeContent('deedy-resume', user),
  );
  const [customization, setCustomization] = useState<ResumeCustomizationData>(() =>
    getDefaultResumeCustomization('deedy-resume'),
  );
  const [saving, setSaving] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const resumePreviewRef = useRef<HTMLDivElement | null>(null);
  const modalPreviewRef = useRef<HTMLDivElement | null>(null);

  const selectResumeForEditing = useCallback(
    (resume: ResumeRecordDto, availableTemplates: ResumeTemplateDto[]) => {
      const tplSlug =
        resume.template?.slug ||
        availableTemplates.find((t) => t.id === resume.templateId)?.slug ||
        'deedy-resume';
      const fallbackContent = getDefaultResumeContent(tplSlug, user);
      const fallbackCustom = getDefaultResumeCustomization(tplSlug);

      setActiveResume(resume);
      setTitle(resume.title);
      setSelectedTemplateId(resume.templateId);
      setContent({
        ...fallbackContent,
        ...(resume.contentJson || {}),
        coreCompetencies:
          resume.contentJson?.coreCompetencies ?? fallbackContent.coreCompetencies,
        skillGroups:
          resume.contentJson?.skillGroups ?? fallbackContent.skillGroups,
        softSkills: resume.contentJson?.softSkills ?? fallbackContent.softSkills,
        profileLinks:
          resume.contentJson?.profileLinks ?? fallbackContent.profileLinks,
        experiences:
          resume.contentJson?.experiences ?? fallbackContent.experiences,
        engagements:
          resume.contentJson?.engagements ?? fallbackContent.engagements,
        educations:
          resume.contentJson?.educations ?? fallbackContent.educations,
        certifications:
          resume.contentJson?.certifications ?? fallbackContent.certifications,
      });
      setCustomization({
        ...fallbackCustom,
        ...(resume.customizationJson || {}),
      });
    },
    [user],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [tpls, myResumes] = await Promise.all([
        apiFetch<ResumeTemplateDto[]>('/resumes/templates'),
        apiFetch<ResumeRecordDto[]>('/resumes'),
      ]);
      setTemplates(tpls);
      setResumes(myResumes);
      if (myResumes.length > 0 && !activeResume) {
        selectResumeForEditing(myResumes[0], tpls);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load resumes');
    } finally {
      setLoading(false);
    }
  }, [activeResume, selectResumeForEditing]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  async function handleCreateFromTemplate(tpl: ResumeTemplateDto) {
    setError(null);
    setStatusMsg(null);
    setSaving(true);
    try {
      const defaultContent = getDefaultResumeContent(tpl.slug, user);
      const defaultCustom = getDefaultResumeCustomization(tpl.slug);
      const created = await apiFetch<ResumeRecordDto>('/resumes', {
        method: 'POST',
        body: JSON.stringify({
          title: `${tpl.name} Resume`,
          templateId: tpl.id,
          content: defaultContent,
          customization: defaultCustom,
        }),
      });
      const hydrated = { ...created, template: tpl };
      setResumes((prev) => [hydrated, ...prev]);
      selectResumeForEditing(hydrated, templates);
      setPreviewTpl(null);
      setStatusMsg(`Created resume using "${tpl.name}".`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create resume');
    } finally {
      setSaving(false);
    }
  }

  async function handleSaveChanges(e: React.FormEvent) {
    e.preventDefault();
    if (!activeResume) return;
    setSaving(true);
    setError(null);
    setStatusMsg(null);
    try {
      const updated = await apiFetch<ResumeRecordDto>(
        `/resumes/${activeResume.id}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            title: title.trim() || 'Untitled Resume',
            templateId: selectedTemplateId,
            content,
            customization,
          }),
        },
      );
      const matchedTpl = templates.find((t) => t.id === selectedTemplateId);
      const hydrated = { ...updated, template: matchedTpl };
      setResumes((prev) =>
        prev.map((r) => (r.id === hydrated.id ? hydrated : r)),
      );
      setActiveResume(hydrated);
      setStatusMsg('Resume saved.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save resume');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteResume(id: string) {
    setError(null);
    try {
      await apiFetch(`/resumes/${id}`, { method: 'DELETE' });
      const remaining = resumes.filter((r) => r.id !== id);
      setResumes(remaining);
      if (activeResume?.id === id) {
        if (remaining.length > 0) {
          selectResumeForEditing(remaining[0], templates);
        } else {
          setActiveResume(null);
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete resume');
    }
  }

  async function trackBackendExport(format: ExportFormat) {
    if (!activeResume) return;
    try {
      await apiFetch(`/resumes/${activeResume.id}/export`, {
        method: 'POST',
        body: JSON.stringify({ format }),
      });
    } catch {
      // Non-blocking export analytics recording
    }
  }

  async function handleDownloadFormat(
    kind: 'pdf' | 'png' | 'jpg' | 'docx' | 'tex',
    targetNode: HTMLElement | null,
    targetContent: ResumeContentData,
  ) {
    setError(null);
    setStatusMsg(null);
    setExporting(kind);
    const baseName = `${safeFileSlug(targetContent.fullName)}-resume`;
    try {
      if (kind === 'tex') {
        const tex = generateDeedyLatex(targetContent);
        const blob = new Blob([tex], { type: 'application/x-tex;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${baseName}.tex`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatusMsg('LaTeX (.tex) source downloaded.');
        return;
      }

      if (kind === 'docx') {
        await downloadResumeAsDocx(targetContent, baseName);
        void trackBackendExport(ExportFormat.DOCX);
        setStatusMsg('Word (.docx) resume downloaded.');
        return;
      }

      if (!targetNode) {
        throw new Error('Resume preview is not ready yet');
      }

      if (kind === 'png') {
        await downloadResumeAsPng(targetNode, baseName);
        setStatusMsg('PNG image downloaded.');
      } else if (kind === 'jpg') {
        await downloadResumeAsJpg(targetNode, baseName);
        setStatusMsg('JPG image downloaded.');
      } else if (kind === 'pdf') {
        await downloadResumeAsPdf(targetNode, baseName);
        void trackBackendExport(ExportFormat.PDF);
        setStatusMsg('PDF resume downloaded.');
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Failed to download ${kind.toUpperCase()}`,
      );
    } finally {
      setExporting(null);
    }
  }

  const activeTemplateSlug =
    templates.find((t) => t.id === selectedTemplateId)?.slug ||
    activeResume?.template?.slug ||
    'deedy-resume';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Resume Templates &amp; Builder
          </h1>
          <p className="text-sm text-slate-600 dark:text-zinc-400">
            LaTeX-grade Deedy &amp; Chartered Accountant layouts with inline bold metrics, PDF print, Word export, and .tex download.
          </p>
        </div>
        {activeResume ? (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={Boolean(exporting)}
              onClick={() =>
                handleDownloadFormat('pdf', resumePreviewRef.current, content)
              }
            >
              {exporting === 'pdf' ? (
                <span className="inline-flex items-center gap-1.5">
                  <Spinner size="sm" /> Generating PDF...
                </span>
              ) : (
                'Download PDF'
              )}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(exporting)}
              onClick={() =>
                handleDownloadFormat('docx', resumePreviewRef.current, content)
              }
            >
              {exporting === 'docx' ? 'Generating Word...' : 'Word (.docx)'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(exporting)}
              onClick={() =>
                handleDownloadFormat('png', resumePreviewRef.current, content)
              }
            >
              {exporting === 'png' ? 'Rendering PNG...' : 'PNG Image'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(exporting)}
              onClick={() =>
                handleDownloadFormat('jpg', resumePreviewRef.current, content)
              }
            >
              {exporting === 'jpg' ? 'Rendering JPG...' : 'JPG Image'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={Boolean(exporting)}
              onClick={() =>
                handleDownloadFormat('tex', resumePreviewRef.current, content)
              }
            >
              LaTeX (.tex)
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => window.print()}
            >
              Print
            </Button>
          </div>
        ) : null}
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      ) : null}
      {statusMsg ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-700">
          {statusMsg}
        </div>
      ) : null}

      {/* Resume Template Gallery */}
      <section className="space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Available Resume Templates ({templates.length})
        </h2>
        {loading ? (
          <CardGridSkeleton count={3} columns={3} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((tpl) => (
              <Card key={tpl.id} className="p-0 overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="h-48 overflow-hidden border-b border-slate-200 bg-slate-100 relative">
                    <div className="origin-top-left scale-[0.36] w-[278%] pointer-events-none p-3">
                      <ResumeRenderer
                        templateSlug={tpl.slug}
                        content={getDefaultResumeContent(tpl.slug, user)}
                        customization={getDefaultResumeCustomization(tpl.slug)}
                      />
                    </div>
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-slate-900/85 px-2.5 py-0.5 text-[10px] font-medium uppercase text-white">
                      {tpl.category}
                    </span>
                  </div>
                  <div className="p-4 space-y-1">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                      {tpl.name}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-zinc-400 line-clamp-2">
                      {tpl.description}
                    </p>
                  </div>
                </div>
                <div className="px-4 pb-4 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setPreviewTpl(tpl)}
                    className="rounded-md border border-slate-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800"
                  >
                    Preview
                  </button>
                  <Button
                    type="button"
                    disabled={saving}
                    onClick={() => handleCreateFromTemplate(tpl)}
                    className="text-xs px-3 py-1.5"
                  >
                    Use Template
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Saved Resumes Bar */}
      {resumes.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            My Saved Resumes ({resumes.length})
          </h2>
          <div className="flex flex-wrap gap-2">
            {resumes.map((r) => {
              const isSelected = activeResume?.id === r.id;
              return (
                <div
                  key={r.id}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200'
                      : 'border-slate-200 bg-white dark:border-zinc-800 dark:bg-zinc-900'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => selectResumeForEditing(r, templates)}
                    className="font-medium hover:underline"
                  >
                    {r.title}
                  </button>
                  <span className="text-[10px] opacity-60">
                    ({r.template?.name || 'Template'})
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteResume(r.id)}
                    aria-label={`Delete ${r.title}`}
                    className="text-rose-500 hover:text-rose-700 ml-1"
                  >
                    ✕
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Live Editor + A4 Paper Preview */}
      {activeResume ? (
        <section className="grid gap-6 lg:grid-cols-12 items-start">
          <form
            onSubmit={handleSaveChanges}
            className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold">Edit Resume</h2>
              <Button type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save Resume'}
              </Button>
            </div>

            <div className="flex gap-1 border-b border-slate-200 dark:border-zinc-800 pb-2 text-xs">
              {(
                [
                  ['profile', 'Profile'],
                  ['experience', `Experience (${content.experiences.length})`],
                  ['projects', `Projects (${content.engagements.length})`],
                  ['skills', 'Skills & Edu'],
                ] as const
              ).map(([tabKey, label]) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setEditorTab(tabKey)}
                  className={`rounded-md px-2.5 py-1 font-medium ${
                    editorTab === tabKey
                      ? 'bg-slate-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                      : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {editorTab === 'profile' ? (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Resume Title</span>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Template</span>
                    <select
                      value={selectedTemplateId}
                      onChange={(e) => setSelectedTemplateId(e.target.value)}
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    >
                      {templates.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Link / Accent</span>
                    <input
                      type="color"
                      value={customization.accentColor}
                      onChange={(e) =>
                        setCustomization((c) => ({ ...c, accentColor: e.target.value }))
                      }
                      className="h-8 w-full rounded border border-slate-300 cursor-pointer"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Font</span>
                    <select
                      value={customization.fontFamily}
                      onChange={(e) =>
                        setCustomization((c) => ({
                          ...c,
                          fontFamily: e.target.value as 'serif' | 'sans',
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    >
                      <option value="sans">Modern Sans</option>
                      <option value="serif">Executive Serif</option>
                    </select>
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Density</span>
                    <select
                      value={customization.density}
                      onChange={(e) =>
                        setCustomization((c) => ({
                          ...c,
                          density: e.target.value as 'compact' | 'comfortable',
                        }))
                      }
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    >
                      <option value="compact">1-Page Compact</option>
                      <option value="comfortable">Comfortable</option>
                    </select>
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Full Name</span>
                    <input
                      value={content.fullName}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, fullName: e.target.value }))
                      }
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Phone</span>
                    <input
                      value={content.phone}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, phone: e.target.value }))
                      }
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Email</span>
                    <input
                      value={content.email}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, email: e.target.value }))
                      }
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">Portfolio URL</span>
                    <input
                      value={content.portfolioUrl || ''}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, portfolioUrl: e.target.value }))
                      }
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    />
                  </label>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">GitHub URL</span>
                    <input
                      value={content.githubUrl || ''}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, githubUrl: e.target.value }))
                      }
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    />
                  </label>
                  <label className="block space-y-1 text-xs">
                    <span className="font-medium">LinkedIn URL</span>
                    <input
                      value={content.linkedin}
                      onChange={(e) =>
                        setContent((c) => ({ ...c, linkedin: e.target.value }))
                      }
                      className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                    />
                  </label>
                </div>

                <label className="block space-y-1 text-xs">
                  <span className="font-medium">Headline / Summary (Optional on Deedy)</span>
                  <textarea
                    rows={2}
                    value={content.summary}
                    onChange={(e) =>
                      setContent((c) => ({ ...c, summary: e.target.value }))
                    }
                    className="w-full rounded-md border border-slate-300 dark:border-zinc-700 bg-transparent px-2.5 py-1.5"
                  />
                </label>
              </div>
            ) : null}

            {editorTab === 'experience' ? (
              <div className="space-y-4">
                <p className="text-[11px] text-slate-500">
                  Wrap metrics or stack names in <code>**bold**</code> (e.g., <code>**40%**</code>).
                </p>
                {content.experiences.map((exp, idx) => (
                  <div
                    key={exp.id}
                    className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-2"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold">Role #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setContent((c) => ({
                            ...c,
                            experiences: c.experiences.filter((x) => x.id !== exp.id),
                          }))
                        }
                        className="text-rose-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 text-xs">
                      <input
                        placeholder="Company"
                        value={exp.organization}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            experiences: c.experiences.map((x) =>
                              x.id === exp.id ? { ...x, organization: e.target.value } : x,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                      <input
                        placeholder="Role Title"
                        value={exp.role}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            experiences: c.experiences.map((x) =>
                              x.id === exp.id ? { ...x, role: e.target.value } : x,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                      <input
                        placeholder="Period (e.g. Jul 2026 – Present)"
                        value={exp.period}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            experiences: c.experiences.map((x) =>
                              x.id === exp.id ? { ...x, period: e.target.value } : x,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                      <input
                        placeholder="Location"
                        value={exp.location || ''}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            experiences: c.experiences.map((x) =>
                              x.id === exp.id ? { ...x, location: e.target.value } : x,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                    </div>
                    <textarea
                      rows={3}
                      placeholder="One bullet per line..."
                      value={exp.highlights.join('\n')}
                      onChange={(e) =>
                        setContent((c) => ({
                          ...c,
                          experiences: c.experiences.map((x) =>
                            x.id === exp.id
                              ? {
                                  ...x,
                                  highlights: e.target.value
                                    .split('\n')
                                    .filter((l) => l.trim().length > 0),
                                }
                              : x,
                          ),
                        }))
                      }
                      className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1 text-xs"
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setContent((c) => ({
                      ...c,
                      experiences: [
                        ...c.experiences,
                        {
                          id: `exp-${Date.now()}`,
                          organization: 'Company Name',
                          role: 'Software Engineer',
                          period: '2025 – Present',
                          location: 'Remote',
                          highlights: ['Delivered **key outcome** with measurable impact.'],
                        },
                      ],
                    }))
                  }
                >
                  + Add Experience
                </Button>
              </div>
            ) : null}

            {editorTab === 'projects' ? (
              <div className="space-y-4">
                {content.engagements.map((proj, idx) => (
                  <div
                    key={proj.id}
                    className="rounded-lg border border-slate-200 dark:border-zinc-800 p-3 space-y-2"
                  >
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold">Project #{idx + 1}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setContent((c) => ({
                            ...c,
                            engagements: c.engagements.filter((x) => x.id !== proj.id),
                          }))
                        }
                        className="text-rose-500 hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 text-xs">
                      <input
                        placeholder="Project Name"
                        value={proj.title}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            engagements: c.engagements.map((x) =>
                              x.id === proj.id ? { ...x, title: e.target.value } : x,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                      <input
                        placeholder="Role (e.g. Lead Developer)"
                        value={proj.scope}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            engagements: c.engagements.map((x) =>
                              x.id === proj.id ? { ...x, scope: e.target.value } : x,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                      <input
                        placeholder="Period"
                        value={proj.period || ''}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            engagements: c.engagements.map((x) =>
                              x.id === proj.id ? { ...x, period: e.target.value } : x,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                      <input
                        placeholder="Live Link URL"
                        value={proj.linkUrl || ''}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            engagements: c.engagements.map((x) =>
                              x.id === proj.id ? { ...x, linkUrl: e.target.value } : x,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                    </div>
                    <textarea
                      rows={3}
                      placeholder="One bullet per line (supports **bold**)..."
                      value={(proj.highlights?.length ? proj.highlights : [proj.impact]).join('\n')}
                      onChange={(e) => {
                        const lines = e.target.value
                          .split('\n')
                          .filter((l) => l.trim().length > 0);
                        setContent((c) => ({
                          ...c,
                          engagements: c.engagements.map((x) =>
                            x.id === proj.id
                              ? { ...x, highlights: lines, impact: lines[0] || '' }
                              : x,
                          ),
                        }));
                      }}
                      className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1 text-xs"
                    />
                  </div>
                ))}
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() =>
                    setContent((c) => ({
                      ...c,
                      engagements: [
                        ...c.engagements,
                        {
                          id: `proj-${Date.now()}`,
                          title: 'New Project',
                          scope: 'Full Stack Developer',
                          period: '2025',
                          linkLabel: 'Website',
                          linkUrl: 'https://example.com',
                          impact: 'Shipped full-stack solution.',
                          highlights: ['Built with **Next.js, TypeScript, and PostgreSQL**.'],
                        },
                      ],
                    }))
                  }
                >
                  + Add Project
                </Button>
              </div>
            ) : null}

            {editorTab === 'skills' ? (
              <div className="space-y-4 text-xs">
                <div className="space-y-2">
                  <span className="font-semibold">Grouped Skills</span>
                  {content.skillGroups.map((grp) => (
                    <div key={grp.id} className="grid grid-cols-3 gap-2">
                      <input
                        value={grp.category}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            skillGroups: c.skillGroups.map((g) =>
                              g.id === grp.id ? { ...g, category: e.target.value } : g,
                            ),
                          }))
                        }
                        className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1 font-medium"
                      />
                      <input
                        value={grp.items.join(', ')}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            skillGroups: c.skillGroups.map((g) =>
                              g.id === grp.id
                                ? {
                                    ...g,
                                    items: e.target.value
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean),
                                  }
                                : g,
                            ),
                          }))
                        }
                        className="col-span-2 rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                    </div>
                  ))}
                </div>

                <label className="block space-y-1">
                  <span className="font-semibold">Soft Skills (comma separated)</span>
                  <input
                    value={content.softSkills.join(', ')}
                    onChange={(e) =>
                      setContent((c) => ({
                        ...c,
                        softSkills: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }))
                    }
                    className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                  />
                </label>

                <div className="space-y-2">
                  <span className="font-semibold">Education</span>
                  {content.educations.map((ed) => (
                    <div
                      key={ed.id}
                      className="rounded border border-slate-200 dark:border-zinc-800 p-2.5 space-y-1.5"
                    >
                      <input
                        placeholder="Institution"
                        value={ed.institution}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            educations: c.educations.map((x) =>
                              x.id === ed.id ? { ...x, institution: e.target.value } : x,
                            ),
                          }))
                        }
                        className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          placeholder="Degree"
                          value={ed.qualification}
                          onChange={(e) =>
                            setContent((c) => ({
                              ...c,
                              educations: c.educations.map((x) =>
                                x.id === ed.id ? { ...x, qualification: e.target.value } : x,
                              ),
                            }))
                          }
                          className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                        />
                        <input
                          placeholder="Period"
                          value={ed.period}
                          onChange={(e) =>
                            setContent((c) => ({
                              ...c,
                              educations: c.educations.map((x) =>
                                x.id === ed.id ? { ...x, period: e.target.value } : x,
                              ),
                            }))
                          }
                          className="rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                        />
                      </div>
                      <input
                        placeholder="CGPA / Honors"
                        value={ed.details}
                        onChange={(e) =>
                          setContent((c) => ({
                            ...c,
                            educations: c.educations.map((x) =>
                              x.id === ed.id ? { ...x, details: e.target.value } : x,
                            ),
                          }))
                        }
                        className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-transparent px-2 py-1"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </form>

          <div className="lg:col-span-7 overflow-auto rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 p-4 sm:p-6">
            <div ref={resumePreviewRef} className="inline-block w-full">
              <ResumeRenderer
                templateSlug={activeTemplateSlug}
                content={content}
                customization={customization}
              />
            </div>
          </div>
        </section>
      ) : null}

      {/* Fullscreen Template Preview Modal */}
      {previewTpl ? (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex flex-col">
          <div className="flex items-center justify-between px-5 py-3 bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800">
            <div>
              <h3 className="text-sm font-semibold">{previewTpl.name}</h3>
              <p className="text-xs text-slate-500">{previewTpl.description}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                disabled={Boolean(exporting)}
                onClick={() =>
                  handleDownloadFormat(
                    'pdf',
                    modalPreviewRef.current,
                    getDefaultResumeContent(previewTpl.slug, user),
                  )
                }
              >
                PDF
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={Boolean(exporting)}
                onClick={() =>
                  handleDownloadFormat(
                    'png',
                    modalPreviewRef.current,
                    getDefaultResumeContent(previewTpl.slug, user),
                  )
                }
              >
                PNG
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={Boolean(exporting)}
                onClick={() =>
                  handleDownloadFormat(
                    'docx',
                    modalPreviewRef.current,
                    getDefaultResumeContent(previewTpl.slug, user),
                  )
                }
              >
                Word
              </Button>
              <Button
                type="button"
                disabled={saving}
                onClick={() => handleCreateFromTemplate(previewTpl)}
              >
                Use This Template
              </Button>
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                className="rounded-md border border-slate-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-auto p-6">
            <div ref={modalPreviewRef} className="mx-auto max-w-[820px]">
              <ResumeRenderer
                templateSlug={previewTpl.slug}
                content={getDefaultResumeContent(previewTpl.slug, user)}
                customization={getDefaultResumeCustomization(previewTpl.slug)}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function UserResumesPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <ResumeWorkspace user={user} />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
