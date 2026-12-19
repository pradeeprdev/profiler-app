'use client';

import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import {
  buildSampleRenderModel,
  PortfolioRenderer,
} from '../../components/portfolio-templates/PortfolioRenderer';
import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { apiFetch } from '../../lib/api';
import {
  PORTFOLIO_CATEGORY_LABELS,
  PortfolioCategory,
  PortfolioDto,
  PortfolioTemplateDto,
} from '../../shared/types';

function TemplateMarketplaceContent() {
  const router = useRouter();
  const [templates, setTemplates] = useState<PortfolioTemplateDto[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [styleFilter, setStyleFilter] = useState('');
  const [onlyFeatured, setOnlyFeatured] = useState(false);
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  const [previewTpl, setPreviewTpl] = useState<PortfolioTemplateDto | null>(null);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');
  const [creatingId, setCreatingId] = useState<string | null>(null);

  const loadGallery = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params = new URLSearchParams();
    if (search.trim()) params.set('search', search.trim());
    if (category) params.set('category', category);
    if (styleFilter) params.set('style', styleFilter);
    if (onlyFeatured) params.set('featured', 'true');

    try {
      const [tpls, favRes] = await Promise.all([
        apiFetch<PortfolioTemplateDto[]>(
          `/portfolio-templates?${params.toString()}`,
        ),
        apiFetch<{ templateIds: string[] }>('/portfolio-templates/favorites/me').catch(
          () => ({ templateIds: [] }),
        ),
      ]);
      setTemplates(tpls);
      setFavorites(favRes.templateIds);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load templates');
    } finally {
      setLoading(false);
    }
  }, [search, category, styleFilter, onlyFeatured]);

  useEffect(() => {
    void loadGallery();
  }, [loadGallery]);

  async function handleToggleFavorite(templateId: string) {
    try {
      const res = await apiFetch<{ isFavorited: boolean }>(
        `/portfolio-templates/${templateId}/favorite`,
        { method: 'POST' },
      );
      setFavorites((prev) =>
        res.isFavorited
          ? [...prev, templateId]
          : prev.filter((id) => id !== templateId),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update favorite');
    }
  }

  async function handleUseTemplate(tpl: PortfolioTemplateDto) {
    setCreatingId(tpl.id);
    setError(null);
    try {
      const portfolio = await apiFetch<PortfolioDto>('/portfolios', {
        method: 'POST',
        body: JSON.stringify({ templateId: tpl.id }),
      });
      router.push(`/portfolios/${portfolio.id}/builder`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create portfolio');
      setCreatingId(null);
    }
  }

  const displayed = onlyFavorites
    ? templates.filter((t) => favorites.includes(t.id))
    : templates;

  const uniqueStyles = Array.from(new Set(templates.map((t) => t.styleTag)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Portfolio Template Marketplace
          </h1>
          <p className="text-sm text-slate-500 dark:text-zinc-400">
            Select an editorial, technical, or creative design and customize it without code.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <button
            type="button"
            onClick={() => setOnlyFeatured((v) => !v)}
            className={`rounded-full border px-3 py-1.5 font-medium transition-colors ${
              onlyFeatured
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-300 dark:border-zinc-700'
            }`}
          >
            Featured
          </button>
          <button
            type="button"
            onClick={() => setOnlyFavorites((v) => !v)}
            className={`rounded-full border px-3 py-1.5 font-medium transition-colors ${
              onlyFavorites
                ? 'border-rose-600 bg-rose-600 text-white'
                : 'border-slate-300 dark:border-zinc-700'
            }`}
          >
            Saved ({favorites.length})
          </button>
        </div>
      </div>

      {error ? (
        <div className="rounded-md border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 px-4 py-2.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* Search & Filters */}
      <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 grid gap-3 sm:grid-cols-4">
        <input
          type="search"
          placeholder="Search templates by name, role, or style..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="sm:col-span-2 rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
        >
          <option value="">All Categories</option>
          {Object.entries(PORTFOLIO_CATEGORY_LABELS).map(([k, lbl]) => (
            <option key={k} value={k}>
              {lbl}
            </option>
          ))}
        </select>
        <select
          value={styleFilter}
          onChange={(e) => setStyleFilter(e.target.value)}
          className="rounded-md border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-3 py-2 text-xs"
        >
          <option value="">All Styles</option>
          {uniqueStyles.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {/* Gallery Grid */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-80 rounded-xl border border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-900 animate-pulse"
            />
          ))}
        </div>
      ) : displayed.length === 0 ? (
        <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-10 text-center text-sm text-slate-500">
          No published templates match your filters.
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {displayed.map((tpl) => {
            const isFav = favorites.includes(tpl.id);
            return (
              <article
                key={tpl.id}
                className="group rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-hidden flex flex-col justify-between transition-all hover:border-indigo-500/50"
              >
                <div>
                  {/* Live or uploaded preview container */}
                  <div className="h-64 overflow-hidden border-b border-slate-200 dark:border-zinc-800 bg-slate-100 dark:bg-zinc-950 relative">
                    {tpl.previewImageUrl ? (
                      <img
                        src={tpl.previewImageUrl}
                        alt={tpl.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    ) : tpl.currentVersion ? (
                      <div className="origin-top-left scale-[0.42] w-[238%] h-[238%] pointer-events-none">
                        <PortfolioRenderer
                          model={buildSampleRenderModel(tpl.currentVersion, tpl.name)}
                        />
                      </div>
                    ) : null}

                    <div className="absolute top-3 left-3 flex gap-1.5">
                      {tpl.isFeatured ? (
                        <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                          Featured
                        </span>
                      ) : null}
                      <span className="rounded-full bg-slate-900/80 backdrop-blur px-2.5 py-0.5 text-[10px] font-medium text-white">
                        {tpl.styleTag}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(tpl.id)}
                      aria-label="Save template to favorites"
                      className={`absolute top-3 right-3 rounded-full px-2.5 py-1 text-xs font-medium backdrop-blur transition-colors ${
                        isFav
                          ? 'bg-rose-600 text-white'
                          : 'bg-white/90 text-slate-800 hover:bg-white'
                      }`}
                    >
                      {isFav ? '♥ Saved' : '♡ Save'}
                    </button>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="text-base font-semibold">{tpl.name}</h2>
                      <span className="text-[11px] text-slate-500 dark:text-zinc-400">
                        {PORTFOLIO_CATEGORY_LABELS[tpl.category]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-zinc-400 leading-relaxed">
                      {tpl.description}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode('desktop');
                        setPreviewTpl(tpl);
                      }}
                      className="rounded-md border border-slate-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800"
                    >
                      Live Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewMode('mobile');
                        setPreviewTpl(tpl);
                      }}
                      className="rounded-md border border-slate-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800"
                    >
                      Mobile
                    </button>
                  </div>
                  <button
                    type="button"
                    disabled={creatingId === tpl.id}
                    onClick={() => handleUseTemplate(tpl)}
                    className="rounded-md bg-indigo-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                  >
                    {creatingId === tpl.id ? 'Creating...' : 'Use This Template'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Fullscreen Desktop / Mobile Live Preview */}
      {previewTpl && previewTpl.currentVersion ? (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex flex-col">
          <div className="h-14 px-6 bg-slate-950 text-white border-b border-slate-800 flex items-center justify-between gap-4">
            <div>
              <span className="text-sm font-semibold">{previewTpl.name}</span>
              <span className="ml-2 text-xs text-slate-400">
                {PORTFOLIO_CATEGORY_LABELS[previewTpl.category]}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPreviewMode('desktop')}
                className={`rounded px-3 py-1 text-xs ${
                  previewMode === 'desktop' ? 'bg-indigo-600' : 'bg-slate-800'
                }`}
              >
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setPreviewMode('mobile')}
                className={`rounded px-3 py-1 text-xs ${
                  previewMode === 'mobile' ? 'bg-indigo-600' : 'bg-slate-800'
                }`}
              >
                Mobile
              </button>
              <button
                type="button"
                onClick={() => handleUseTemplate(previewTpl)}
                className="ml-2 rounded bg-emerald-600 hover:bg-emerald-700 px-3.5 py-1 text-xs font-semibold"
              >
                Use This Template
              </button>
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                className="ml-2 rounded border border-slate-700 px-3 py-1 text-xs"
              >
                Close
              </button>
            </div>
          </div>

          <div className="flex-1 overflow-auto p-6 flex justify-center">
            {previewMode === 'desktop' && previewTpl.desktopPreviewUrl ? (
              <img
                src={previewTpl.desktopPreviewUrl}
                alt={`${previewTpl.name} Desktop`}
                className="max-w-5xl rounded-xl shadow-2xl object-contain"
              />
            ) : previewMode === 'mobile' && previewTpl.mobilePreviewUrl ? (
              <img
                src={previewTpl.mobilePreviewUrl}
                alt={`${previewTpl.name} Mobile`}
                className="w-[390px] rounded-3xl shadow-2xl object-contain"
              />
            ) : (
              <div
                className={`bg-white shadow-2xl overflow-y-auto transition-all duration-300 ${
                  previewMode === 'mobile'
                    ? 'w-[390px] rounded-3xl border-4 border-slate-800'
                    : 'w-full max-w-6xl rounded-xl'
                }`}
              >
                <PortfolioRenderer
                  model={buildSampleRenderModel(
                    previewTpl.currentVersion,
                    previewTpl.name,
                  )}
                />
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default function TemplatesGalleryPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <TemplateMarketplaceContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
