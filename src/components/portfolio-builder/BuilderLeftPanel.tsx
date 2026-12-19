'use client';

import React, { useState } from 'react';
import { apiFetch } from '../../lib/api';
import { PortfolioDto, PortfolioSectionDto } from '../../shared/types';

type LeftTab =
  | 'sections'
  | 'personal'
  | 'projects'
  | 'career'
  | 'skills'
  | 'extras'
  | 'seo';

export function BuilderLeftPanel({
  portfolio,
  onPatchPortfolio,
  onUpdateSections,
  onReload,
}: {
  portfolio: PortfolioDto;
  onPatchPortfolio: (patch: Record<string, unknown>) => void;
  onUpdateSections: (next: PortfolioSectionDto[]) => void;
  onReload: () => Promise<void>;
}) {
  const [tab, setTab] = useState<LeftTab>('sections');
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [subError, setSubError] = useState<string | null>(null);

  // Quick-add sub-resource forms
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projTech, setProjTech] = useState('');
  const [projLive, setProjLive] = useState('');
  const [projGit, setProjGit] = useState('');
  const [projCover, setProjCover] = useState('');

  const [expCompany, setExpCompany] = useState('');
  const [expRole, setExpRole] = useState('');
  const [expStart, setExpStart] = useState('');
  const [expEnd, setExpEnd] = useState('');
  const [expDesc, setExpDesc] = useState('');

  const [eduInst, setEduInst] = useState('');
  const [eduDeg, setEduDeg] = useState('');
  const [eduDur, setEduDur] = useState('');

  const [skillName, setSkillName] = useState('');
  const [skillCat, setSkillCat] = useState('Core');
  const [skillProf, setSkillProf] = useState('85');

  const [certName, setCertName] = useState('');
  const [certIssuer, setCertIssuer] = useState('');

  const [pubTitle, setPubTitle] = useState('');
  const [pubPublisher, setPubPublisher] = useState('');
  const [pubUrl, setPubUrl] = useState('');

  async function uploadR2Asset(file: File): Promise<string> {
    const dataBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsDataURL(file);
    });
    const res = await apiFetch<{ url: string }>('/files/portfolio/upload', {
      method: 'POST',
      body: JSON.stringify({
        filename: file.name,
        contentType: file.type,
        purpose: 'PORTFOLIO_MEDIA',
        dataBase64,
      }),
    });
    return res.url;
  }

  async function handleFileSlot(
    slot: 'profilePhotoUrl' | 'coverImageUrl' | 'resumeDocumentUrl' | 'ogImageUrl' | 'projectCover',
    file?: File,
  ) {
    if (!file) return;
    setUploading(slot);
    setSubError(null);
    try {
      const url = await uploadR2Asset(file);
      if (slot === 'projectCover') {
        setProjCover(url);
      } else {
        onPatchPortfolio({ [slot]: url });
      }
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploading(null);
    }
  }

  function handleSectionDrop(targetIdx: number) {
    if (dragIdx === null || dragIdx === targetIdx) return;
    const copy = [...portfolio.sections];
    const [moved] = copy.splice(dragIdx, 1);
    copy.splice(targetIdx, 0, moved);
    const reindexed = copy.map((s, idx) => ({ ...s, sortOrder: idx }));
    setDragIdx(null);
    onUpdateSections(reindexed);
  }

  function moveSection(idx: number, dir: -1 | 1) {
    const target = idx + dir;
    if (target < 0 || target >= portfolio.sections.length) return;
    const copy = [...portfolio.sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onUpdateSections(copy.map((s, i) => ({ ...s, sortOrder: i })));
  }

  async function addSubItem(path: string, body: Record<string, unknown>, reset: () => void) {
    setSubError(null);
    try {
      await apiFetch(`/portfolios/${portfolio.id}/${path}`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
      reset();
      await onReload();
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Failed to add item');
    }
  }

  async function deleteSubItem(path: string, itemId: string) {
    setSubError(null);
    try {
      await apiFetch(`/portfolios/${portfolio.id}/${path}/${itemId}`, {
        method: 'DELETE',
      });
      await onReload();
    } catch (err) {
      setSubError(err instanceof Error ? err.message : 'Failed to delete item');
    }
  }

  const tabs: Array<{ id: LeftTab; label: string }> = [
    { id: 'sections', label: 'Sections' },
    { id: 'personal', label: 'Personal' },
    { id: 'projects', label: 'Projects' },
    { id: 'career', label: 'Career' },
    { id: 'skills', label: 'Skills' },
    { id: 'extras', label: 'Extras' },
    { id: 'seo', label: 'SEO & URL' },
  ];

  return (
    <aside className="w-full lg:w-80 xl:w-96 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col overflow-hidden">
      <div className="px-3 py-2 border-b border-slate-200 dark:border-zinc-800 flex flex-wrap gap-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded px-2.5 py-1 text-[11px] font-medium transition-colors ${
              tab === t.id
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-zinc-400 hover:bg-slate-100 dark:hover:bg-zinc-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subError ? (
        <div className="m-3 rounded border border-rose-200 bg-rose-50 px-3 py-2 text-[11px] text-rose-700">
          {subError}
        </div>
      ) : null}

      <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
        {/* SECTIONS TAB */}
        {tab === 'sections' ? (
          <div className="space-y-2.5">
            <p className="text-[11px] text-slate-500">
              Drag sections to reorder, toggle visibility, or rename headings.
            </p>
            {portfolio.sections.map((sec, idx) => (
              <div
                key={sec.id}
                draggable
                onDragStart={() => setDragIdx(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleSectionDrop(idx)}
                className="rounded-lg border border-slate-200 dark:border-zinc-800 bg-slate-50 dark:bg-zinc-950 p-2.5 space-y-2 cursor-grab active:cursor-grabbing"
              >
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-2 font-medium">
                    <input
                      type="checkbox"
                      checked={sec.isVisible}
                      onChange={(e) => {
                        const next = portfolio.sections.map((s) =>
                          s.id === sec.id
                            ? { ...s, isVisible: e.target.checked }
                            : s,
                        );
                        onUpdateSections(next);
                      }}
                    />
                    <span className="font-mono text-[10px] opacity-60">
                      {sec.type}
                    </span>
                  </label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      aria-label={`Move ${sec.title} up`}
                      className="rounded border border-slate-300 dark:border-zinc-700 px-1.5 py-0.5 text-[10px]"
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      aria-label={`Move ${sec.title} down`}
                      className="rounded border border-slate-300 dark:border-zinc-700 px-1.5 py-0.5 text-[10px]"
                    >
                      ↓
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  value={sec.title}
                  onChange={(e) => {
                    const next = portfolio.sections.map((s) =>
                      s.id === sec.id ? { ...s, title: e.target.value } : s,
                    );
                    onUpdateSections(next);
                  }}
                  className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1 text-xs"
                />
              </div>
            ))}
          </div>
        ) : null}

        {/* PERSONAL TAB */}
        {tab === 'personal' ? (
          <div className="space-y-3">
            <div>
              <label className="block font-medium">Full name</label>
              <input
                type="text"
                value={portfolio.fullName}
                onChange={(e) => onPatchPortfolio({ fullName: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Professional title</label>
              <input
                type="text"
                value={portfolio.professionalTitle}
                onChange={(e) =>
                  onPatchPortfolio({ professionalTitle: e.target.value })
                }
                className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">Short introduction</label>
              <textarea
                rows={2}
                value={portfolio.shortIntro || ''}
                onChange={(e) => onPatchPortfolio({ shortIntro: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">About me</label>
              <textarea
                rows={3}
                value={portfolio.aboutMe || ''}
                onChange={(e) => onPatchPortfolio({ aboutMe: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-medium">Location</label>
                <input
                  type="text"
                  value={portfolio.location || ''}
                  onChange={(e) =>
                    onPatchPortfolio({ location: e.target.value || null })
                  }
                  className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1.5"
                />
              </div>
              <div>
                <label className="block font-medium">Public email</label>
                <input
                  type="email"
                  value={portfolio.email || ''}
                  onChange={(e) =>
                    onPatchPortfolio({ email: e.target.value || null })
                  }
                  className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1.5"
                />
              </div>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={portfolio.showEmail}
                  onChange={(e) =>
                    onPatchPortfolio({ showEmail: e.target.checked })
                  }
                />
                Show email publicly
              </label>
              <label className="flex items-center gap-1.5">
                <input
                  type="checkbox"
                  checked={portfolio.showPhone}
                  onChange={(e) =>
                    onPatchPortfolio({ showPhone: e.target.checked })
                  }
                />
                Show phone publicly
              </label>
            </div>

            {/* R2 Uploads */}
            <div className="pt-2 border-t border-slate-200 dark:border-zinc-800 space-y-2">
              <p className="font-semibold">Media &amp; Resume (Cloudflare R2)</p>
              <div className="grid grid-cols-3 gap-2">
                <label className="cursor-pointer rounded border border-dashed border-slate-300 dark:border-zinc-700 p-2 text-center">
                  <div>Photo</div>
                  <div className="text-[10px] text-slate-500">
                    {uploading === 'profilePhotoUrl'
                      ? '...'
                      : portfolio.profilePhotoUrl
                        ? 'Set ✓'
                        : 'Upload'}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileSlot('profilePhotoUrl', e.target.files?.[0])
                    }
                  />
                </label>
                <label className="cursor-pointer rounded border border-dashed border-slate-300 dark:border-zinc-700 p-2 text-center">
                  <div>Cover</div>
                  <div className="text-[10px] text-slate-500">
                    {uploading === 'coverImageUrl'
                      ? '...'
                      : portfolio.coverImageUrl
                        ? 'Set ✓'
                        : 'Upload'}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      handleFileSlot('coverImageUrl', e.target.files?.[0])
                    }
                  />
                </label>
                <label className="cursor-pointer rounded border border-dashed border-slate-300 dark:border-zinc-700 p-2 text-center">
                  <div>Resume PDF</div>
                  <div className="text-[10px] text-slate-500">
                    {uploading === 'resumeDocumentUrl'
                      ? '...'
                      : portfolio.resumeDocumentUrl
                        ? 'Set ✓'
                        : 'Upload'}
                  </div>
                  <input
                    type="file"
                    accept="application/pdf"
                    className="hidden"
                    onChange={(e) =>
                      handleFileSlot('resumeDocumentUrl', e.target.files?.[0])
                    }
                  />
                </label>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-zinc-800 space-y-2">
              <p className="font-semibold">Social Links</p>
              {(['github', 'linkedin', 'twitter', 'website'] as const).map(
                (key) => (
                  <input
                    key={key}
                    type="url"
                    placeholder={`https://${key}.com/...`}
                    value={portfolio.socialLinksJson?.[key] || ''}
                    onChange={(e) =>
                      onPatchPortfolio({
                        socialLinksJson: {
                          ...portfolio.socialLinksJson,
                          [key]: e.target.value,
                        },
                      })
                    }
                    className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
                  />
                ),
              )}
            </div>
          </div>
        ) : null}

        {/* PROJECTS TAB */}
        {tab === 'projects' ? (
          <div className="space-y-4">
            <div className="space-y-2 rounded-lg border border-slate-200 dark:border-zinc-800 p-3">
              <p className="font-semibold">Add Project</p>
              <input
                type="text"
                placeholder="Project name"
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
              <textarea
                rows={2}
                placeholder="Description"
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
              <input
                type="text"
                placeholder="Technologies (comma separated)"
                value={projTech}
                onChange={(e) => setProjTech(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="url"
                  placeholder="Live URL"
                  value={projLive}
                  onChange={(e) => setProjLive(e.target.value)}
                  className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                />
                <input
                  type="url"
                  placeholder="GitHub URL"
                  value={projGit}
                  onChange={(e) => setProjGit(e.target.value)}
                  className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                />
              </div>
              <label className="block cursor-pointer rounded border border-dashed border-slate-300 dark:border-zinc-700 p-2 text-center">
                {uploading === 'projectCover'
                  ? 'Uploading cover...'
                  : projCover
                    ? 'Cover image ready ✓'
                    : 'Upload Project Cover Image (R2)'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) =>
                    handleFileSlot('projectCover', e.target.files?.[0])
                  }
                />
              </label>
              <button
                type="button"
                onClick={() =>
                  addSubItem(
                    'projects',
                    {
                      title: projTitle,
                      description: projDesc,
                      technologies: projTech
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                      liveUrl: projLive || null,
                      githubUrl: projGit || null,
                      coverImageUrl: projCover || null,
                    },
                    () => {
                      setProjTitle('');
                      setProjDesc('');
                      setProjTech('');
                      setProjLive('');
                      setProjGit('');
                      setProjCover('');
                    },
                  )
                }
                className="w-full rounded bg-indigo-600 py-1.5 font-medium text-white"
              >
                + Add Project
              </button>
            </div>

            <div className="space-y-2">
              {portfolio.projects.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between rounded border border-slate-200 dark:border-zinc-800 px-3 py-2"
                >
                  <span className="font-medium truncate">{p.title}</span>
                  <button
                    type="button"
                    onClick={() => deleteSubItem('projects', p.id)}
                    className="text-rose-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* CAREER TAB */}
        {tab === 'career' ? (
          <div className="space-y-4">
            <div className="space-y-2 rounded-lg border border-slate-200 dark:border-zinc-800 p-3">
              <p className="font-semibold">Add Experience</p>
              <input
                type="text"
                placeholder="Company"
                value={expCompany}
                onChange={(e) => setExpCompany(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <input
                type="text"
                placeholder="Designation"
                value={expRole}
                onChange={(e) => setExpRole(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Start (e.g. 2023)"
                  value={expStart}
                  onChange={(e) => setExpStart(e.target.value)}
                  className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                />
                <input
                  type="text"
                  placeholder="End (blank = current)"
                  value={expEnd}
                  onChange={(e) => setExpEnd(e.target.value)}
                  className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Highlights"
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <button
                type="button"
                onClick={() =>
                  addSubItem(
                    'experiences',
                    {
                      company: expCompany,
                      designation: expRole,
                      startDate: expStart,
                      endDate: expEnd || null,
                      isCurrent: !expEnd,
                      description: expDesc || null,
                    },
                    () => {
                      setExpCompany('');
                      setExpRole('');
                      setExpStart('');
                      setExpEnd('');
                      setExpDesc('');
                    },
                  )
                }
                className="w-full rounded bg-indigo-600 py-1.5 font-medium text-white"
              >
                + Add Experience
              </button>
            </div>
            {portfolio.experiences.map((ex) => (
              <div
                key={ex.id}
                className="flex justify-between rounded border border-slate-200 dark:border-zinc-800 px-3 py-2"
              >
                <span>
                  {ex.designation} @ {ex.company}
                </span>
                <button
                  type="button"
                  onClick={() => deleteSubItem('experiences', ex.id)}
                  className="text-rose-600"
                >
                  Remove
                </button>
              </div>
            ))}

            <div className="space-y-2 rounded-lg border border-slate-200 dark:border-zinc-800 p-3">
              <p className="font-semibold">Add Education</p>
              <input
                type="text"
                placeholder="Institution"
                value={eduInst}
                onChange={(e) => setEduInst(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <input
                type="text"
                placeholder="Degree"
                value={eduDeg}
                onChange={(e) => setEduDeg(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <input
                type="text"
                placeholder="Duration (e.g. 2020 - 2024)"
                value={eduDur}
                onChange={(e) => setEduDur(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <button
                type="button"
                onClick={() =>
                  addSubItem(
                    'educations',
                    { institution: eduInst, degree: eduDeg, duration: eduDur },
                    () => {
                      setEduInst('');
                      setEduDeg('');
                      setEduDur('');
                    },
                  )
                }
                className="w-full rounded bg-indigo-600 py-1.5 font-medium text-white"
              >
                + Add Education
              </button>
            </div>
            {portfolio.educations.map((ed) => (
              <div
                key={ed.id}
                className="flex justify-between rounded border border-slate-200 dark:border-zinc-800 px-3 py-2"
              >
                <span>
                  {ed.degree} — {ed.institution}
                </span>
                <button
                  type="button"
                  onClick={() => deleteSubItem('educations', ed.id)}
                  className="text-rose-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {/* SKILLS TAB */}
        {tab === 'skills' ? (
          <div className="space-y-4">
            <div className="space-y-2 rounded-lg border border-slate-200 dark:border-zinc-800 p-3">
              <p className="font-semibold">Add Skill</p>
              <input
                type="text"
                placeholder="Skill (e.g. TypeScript)"
                value={skillName}
                onChange={(e) => setSkillName(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Category"
                  value={skillCat}
                  onChange={(e) => setSkillCat(e.target.value)}
                  className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                />
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={skillProf}
                  onChange={(e) => setSkillProf(e.target.value)}
                  className="rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  addSubItem(
                    'skills',
                    {
                      name: skillName,
                      category: skillCat,
                      proficiency: Number(skillProf) || 80,
                    },
                    () => setSkillName(''),
                  )
                }
                className="w-full rounded bg-indigo-600 py-1.5 font-medium text-white"
              >
                + Add Skill
              </button>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {portfolio.skills.map((s) => (
                <span
                  key={s.id}
                  className="inline-flex items-center gap-1.5 rounded border border-slate-200 dark:border-zinc-700 px-2 py-1"
                >
                  {s.name}
                  <button
                    type="button"
                    onClick={() => deleteSubItem('skills', s.id)}
                    className="text-rose-600 font-bold"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>

            <div className="space-y-2 rounded-lg border border-slate-200 dark:border-zinc-800 p-3">
              <p className="font-semibold">Add Certification</p>
              <input
                type="text"
                placeholder="Certification name"
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <input
                type="text"
                placeholder="Issuer"
                value={certIssuer}
                onChange={(e) => setCertIssuer(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <button
                type="button"
                onClick={() =>
                  addSubItem(
                    'certifications',
                    { name: certName, issuer: certIssuer },
                    () => {
                      setCertName('');
                      setCertIssuer('');
                    },
                  )
                }
                className="w-full rounded bg-indigo-600 py-1.5 font-medium text-white"
              >
                + Add Certification
              </button>
            </div>
            {portfolio.certifications.map((c) => (
              <div
                key={c.id}
                className="flex justify-between rounded border border-slate-200 dark:border-zinc-800 px-3 py-2"
              >
                <span>{c.name}</span>
                <button
                  type="button"
                  onClick={() => deleteSubItem('certifications', c.id)}
                  className="text-rose-600"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : null}

        {/* EXTRAS TAB */}
        {tab === 'extras' ? (
          <div className="space-y-4">
            <div className="space-y-2 rounded-lg border border-slate-200 dark:border-zinc-800 p-3">
              <p className="font-semibold">Add Publication</p>
              <input
                type="text"
                placeholder="Title"
                value={pubTitle}
                onChange={(e) => setPubTitle(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <input
                type="text"
                placeholder="Publisher"
                value={pubPublisher}
                onChange={(e) => setPubPublisher(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <input
                type="url"
                placeholder="URL (optional)"
                value={pubUrl}
                onChange={(e) => setPubUrl(e.target.value)}
                className="w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
              />
              <button
                type="button"
                onClick={() =>
                  addSubItem(
                    'publications',
                    {
                      title: pubTitle,
                      publisher: pubPublisher,
                      url: pubUrl || null,
                    },
                    () => {
                      setPubTitle('');
                      setPubPublisher('');
                      setPubUrl('');
                    },
                  )
                }
                className="w-full rounded bg-indigo-600 py-1.5 font-medium text-white"
              >
                + Add Publication
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                const extras = portfolio.extraSectionsJson || {
                  achievements: [],
                  awards: [],
                  testimonials: [],
                  services: [],
                };
                onPatchPortfolio({
                  extraSectionsJson: {
                    ...extras,
                    services: [
                      ...(extras.services || []),
                      {
                        id: `srv-${Date.now()}`,
                        title: 'Technical Advisory',
                        description: 'Architecture review and delivery mentorship.',
                        rate: 'Custom',
                      },
                    ],
                  },
                });
              }}
              className="w-full rounded border border-slate-300 dark:border-zinc-700 py-1.5 font-medium"
            >
              + Add Sample Service Item
            </button>

            <button
              type="button"
              onClick={() => {
                const extras = portfolio.extraSectionsJson || {
                  achievements: [],
                  awards: [],
                  testimonials: [],
                  services: [],
                };
                onPatchPortfolio({
                  extraSectionsJson: {
                    ...extras,
                    testimonials: [
                      ...(extras.testimonials || []),
                      {
                        id: `t-${Date.now()}`,
                        quote:
                          'Delivered exceptional product polish and system reliability.',
                        author: 'Client Partner',
                        role: 'VP Engineering',
                      },
                    ],
                  },
                });
              }}
              className="w-full rounded border border-slate-300 dark:border-zinc-700 py-1.5 font-medium"
            >
              + Add Sample Testimonial
            </button>
          </div>
        ) : null}

        {/* SEO & URL TAB */}
        {tab === 'seo' ? (
          <div className="space-y-3">
            <div>
              <label className="block font-medium">Public URL Slug</label>
              <div className="mt-1 flex items-center rounded border border-slate-300 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-1.5">
                <span className="text-slate-400 mr-1">/p/</span>
                <input
                  type="text"
                  value={portfolio.slug}
                  onChange={(e) =>
                    onPatchPortfolio({
                      slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                    })
                  }
                  className="flex-1 bg-transparent focus:outline-none font-mono"
                />
              </div>
            </div>
            <div>
              <label className="block font-medium">SEO Title</label>
              <input
                type="text"
                value={portfolio.seoTitle || ''}
                onChange={(e) => onPatchPortfolio({ seoTitle: e.target.value })}
                className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
            </div>
            <div>
              <label className="block font-medium">SEO Description</label>
              <textarea
                rows={3}
                value={portfolio.seoDescription || ''}
                onChange={(e) =>
                  onPatchPortfolio({ seoDescription: e.target.value })
                }
                className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2.5 py-1.5"
              />
            </div>
            <label className="block cursor-pointer rounded border border-dashed border-slate-300 dark:border-zinc-700 p-2 text-center">
              {uploading === 'ogImageUrl'
                ? 'Uploading OG image...'
                : portfolio.ogImageUrl
                  ? 'Open Graph Image Uploaded ✓'
                  : 'Upload Open Graph Image (R2)'}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) =>
                  handleFileSlot('ogImageUrl', e.target.files?.[0])
                }
              />
            </label>
            <label className="flex items-center gap-2 pt-2">
              <input
                type="checkbox"
                checked={portfolio.isPrivate}
                onChange={(e) =>
                  onPatchPortfolio({ isPrivate: e.target.checked })
                }
              />
              Keep portfolio private (blocks public /p/{portfolio.slug} access)
            </label>
          </div>
        ) : null}
      </div>
    </aside>
  );
}
