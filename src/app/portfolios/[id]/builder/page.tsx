'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ImportedDraftPayload,
  SmartImportModal,
} from '../../../../components/SmartImportModal';
import { UserAuthGuard } from '../../../../components/UserAuthGuard';
import { BuilderLeftPanel } from '../../../../components/portfolio-builder/BuilderLeftPanel';
import { BuilderRightPanel } from '../../../../components/portfolio-builder/BuilderRightPanel';
import {
  portfolioDtoToRenderModel,
  PortfolioRenderer,
} from '../../../../components/portfolio-templates/PortfolioRenderer';
import { apiFetch } from '../../../../lib/api';
import {
  PortfolioDto,
  PortfolioSectionDto,
  PortfolioStatus,
  TemplateThemeConfig,
} from '../../../../shared/types';
import { BuilderSkeleton } from '../../../../shared/ui';

function BuilderWorkspace({ portfolioId }: { portfolioId: string }) {
  const [portfolio, setPortfolio] = useState<PortfolioDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'error'>(
    'saved',
  );
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>(
    'desktop',
  );
  const [mobilePane, setMobilePane] = useState<'content' | 'preview' | 'design'>(
    'preview',
  );
  const [importOpen, setImportOpen] = useState(false);

  // Undo / Redo snapshots
  const [undoStack, setUndoStack] = useState<PortfolioDto[]>([]);
  const [redoStack, setRedoStack] = useState<PortfolioDto[]>([]);
  const patchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const themeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadPortfolio = useCallback(async () => {
    try {
      const data = await apiFetch<PortfolioDto>(`/portfolios/${portfolioId}`);
      setPortfolio(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  }, [portfolioId]);

  useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  function pushUndo(prev: PortfolioDto) {
    setUndoStack((s) => [...s.slice(-14), prev]);
    setRedoStack([]);
  }

  function handlePatchPortfolio(patch: Record<string, unknown>) {
    if (!portfolio) return;
    pushUndo(portfolio);
    const optimistic = { ...portfolio, ...patch } as PortfolioDto;
    setPortfolio(optimistic);
    setSaveState('saving');

    if (patchTimer.current) clearTimeout(patchTimer.current);
    patchTimer.current = setTimeout(async () => {
      try {
        await apiFetch(`/portfolios/${portfolio.id}`, {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        setSaveState('saved');
      } catch (err) {
        setSaveState('error');
        setError(err instanceof Error ? err.message : 'Autosave failed');
      }
    }, 700);
  }

  function handleChangeTheme(patch: Partial<TemplateThemeConfig>) {
    if (!portfolio) return;
    pushUndo(portfolio);
    const nextTheme = {
      ...(portfolio.templateVersion?.themeConfigJson || {}),
      ...(portfolio.theme || {}),
      ...patch,
    } as TemplateThemeConfig;
    setPortfolio({ ...portfolio, theme: nextTheme });
    setSaveState('saving');

    if (themeTimer.current) clearTimeout(themeTimer.current);
    themeTimer.current = setTimeout(async () => {
      try {
        await apiFetch(`/portfolios/${portfolio.id}/theme`, {
          method: 'PATCH',
          body: JSON.stringify(patch),
        });
        setSaveState('saved');
      } catch (err) {
        setSaveState('error');
        setError(err instanceof Error ? err.message : 'Theme autosave failed');
      }
    }, 500);
  }

  async function handleUpdateSections(nextSections: PortfolioSectionDto[]) {
    if (!portfolio) return;
    pushUndo(portfolio);
    setPortfolio({ ...portfolio, sections: nextSections });
    setSaveState('saving');
    try {
      await apiFetch(`/portfolios/${portfolio.id}/sections`, {
        method: 'PUT',
        body: JSON.stringify({
          sections: nextSections.map((s) => ({
            id: s.id,
            title: s.title,
            subtitle: s.subtitle,
            variant: s.variant,
            sortOrder: s.sortOrder,
            isVisible: s.isVisible,
          })),
        }),
      });
      setSaveState('saved');
    } catch (err) {
      setSaveState('error');
      setError(err instanceof Error ? err.message : 'Failed to update sections');
    }
  }

  async function handleUndo() {
    if (!portfolio || undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((s) => s.slice(0, -1));
    setRedoStack((s) => [...s, portfolio]);
    setPortfolio(prev);
    if (prev.theme) {
      await apiFetch(`/portfolios/${portfolio.id}/theme`, {
        method: 'PATCH',
        body: JSON.stringify(prev.theme),
      }).catch(() => undefined);
    }
  }

  async function handleRedo() {
    if (!portfolio || redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((s) => s.slice(0, -1));
    setUndoStack((s) => [...s, portfolio]);
    setPortfolio(next);
    if (next.theme) {
      await apiFetch(`/portfolios/${portfolio.id}/theme`, {
        method: 'PATCH',
        body: JSON.stringify(next.theme),
      }).catch(() => undefined);
    }
  }

  async function handlePublishToggle() {
    if (!portfolio) return;
    setError(null);
    setSaveState('saving');
    const action =
      portfolio.status === PortfolioStatus.PUBLISHED ? 'unpublish' : 'publish';
    try {
      const updated = await apiFetch<PortfolioDto>(
        `/portfolios/${portfolio.id}/${action}`,
        { method: 'POST' },
      );
      setPortfolio(updated);
      setSaveState('saved');
    } catch (err) {
      setSaveState('error');
      setError(err instanceof Error ? err.message : 'Publish failed');
    }
  }

  if (loading) {
    return <BuilderSkeleton />;
  }

  if (!portfolio) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 text-xs text-rose-600">
        {error || 'Portfolio not found'}
      </div>
    );
  }

  const renderModel = portfolioDtoToRenderModel(portfolio);

  return (
    <div className="min-h-screen lg:h-screen flex flex-col bg-slate-100 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 lg:overflow-hidden">
      {/* Top Toolbar */}
      <header className="min-h-14 shrink-0 border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-3 sm:px-4 py-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <Link
            href="/portfolios"
            className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1 text-xs font-medium hover:bg-slate-50 dark:hover:bg-zinc-800 shrink-0"
          >
            ← Back
          </Link>
          <span className="text-sm font-semibold truncate max-w-[140px] sm:max-w-xs">
            {portfolio.title}
          </span>
          <span className="hidden sm:inline-block text-[11px] text-slate-500">
            {saveState === 'saving'
              ? 'Autosaving...'
              : saveState === 'error'
                ? 'Save error'
                : 'Saved'}
          </span>
        </div>

        <div className="hidden md:flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-zinc-800 p-1 text-xs">
          {(['desktop', 'tablet', 'mobile'] as const).map((vp) => (
            <button
              key={vp}
              type="button"
              onClick={() => setViewport(vp)}
              className={`rounded px-2.5 py-1 capitalize ${
                viewport === vp
                  ? 'bg-white dark:bg-zinc-700 font-medium shadow-xs'
                  : 'text-slate-500'
              }`}
            >
              {vp}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="rounded border border-indigo-300 dark:border-indigo-700 bg-indigo-50 dark:bg-indigo-950/40 px-2.5 py-1 font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100"
          >
            Import
          </button>
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            className="hidden sm:inline-block rounded border border-slate-300 dark:border-zinc-700 px-2 py-1 disabled:opacity-40"
          >
            Undo
          </button>
          <button
            type="button"
            disabled={redoStack.length === 0}
            onClick={handleRedo}
            className="hidden sm:inline-block rounded border border-slate-300 dark:border-zinc-700 px-2 py-1 disabled:opacity-40"
          >
            Redo
          </button>
          {portfolio.status === PortfolioStatus.PUBLISHED &&
          !portfolio.isPrivate ? (
            <Link
              href={`/p/${portfolio.slug}`}
              target="_blank"
              className="rounded border border-slate-300 dark:border-zinc-700 px-2.5 py-1.5 font-medium"
            >
              Live ↗
            </Link>
          ) : null}
          <button
            type="button"
            onClick={handlePublishToggle}
            className={`rounded px-3 py-1.5 font-semibold text-white ${
              portfolio.status === PortfolioStatus.PUBLISHED
                ? 'bg-emerald-600 hover:bg-emerald-700'
                : 'bg-indigo-600 hover:bg-indigo-700'
            }`}
          >
            {portfolio.status === PortfolioStatus.PUBLISHED
              ? 'Published'
              : 'Publish'}
          </button>
        </div>
      </header>

      {/* Mobile Pane Switcher */}
      <div className="lg:hidden grid grid-cols-3 border-b border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-xs">
        {(
          [
            ['content', 'Content'],
            ['preview', 'Live Preview'],
            ['design', 'Design'],
          ] as const
        ).map(([pane, label]) => (
          <button
            key={pane}
            type="button"
            onClick={() => setMobilePane(pane)}
            className={`py-2.5 font-semibold border-b-2 transition-colors ${
              mobilePane === pane
                ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                : 'border-transparent text-slate-500'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="bg-rose-50 dark:bg-rose-950/60 border-b border-rose-200 dark:border-rose-900 px-4 py-1.5 text-xs text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      {/* 3-Pane Builder */}
      <div className="flex-1 flex flex-col lg:flex-row lg:overflow-hidden">
        <div
          className={
            mobilePane === 'content'
              ? 'flex w-full lg:w-auto lg:h-full'
              : 'hidden lg:flex lg:h-full'
          }
        >
          <BuilderLeftPanel
            portfolio={portfolio}
            onPatchPortfolio={handlePatchPortfolio}
            onUpdateSections={handleUpdateSections}
            onReload={loadPortfolio}
          />
        </div>

        {/* Center Real-Time Preview */}
        <main
          className={`${
            mobilePane === 'preview' ? 'flex' : 'hidden lg:flex'
          } flex-1 overflow-auto p-3 sm:p-6 justify-center`}
        >
          <div
            className={`bg-white shadow-xl border border-slate-200 dark:border-zinc-800 overflow-y-auto transition-all duration-300 ${
              viewport === 'mobile'
                ? 'w-full max-w-[390px] rounded-3xl border-4 border-slate-800'
                : viewport === 'tablet'
                  ? 'w-full max-w-[768px] rounded-xl'
                  : 'w-full max-w-5xl rounded-xl'
            }`}
          >
            <PortfolioRenderer model={renderModel} />
          </div>
        </main>

        <div
          className={
            mobilePane === 'design'
              ? 'flex w-full lg:w-auto lg:h-full'
              : 'hidden lg:flex lg:h-full'
          }
        >
          <BuilderRightPanel
            portfolio={portfolio}
            theme={renderModel.theme}
            onChangeTheme={handleChangeTheme}
          />
        </div>
      </div>

      <SmartImportModal
        open={importOpen}
        targetLabel="Portfolio"
        onClose={() => setImportOpen(false)}
        onApply={async (
          payload: Omit<ImportedDraftPayload, 'sourceType' | 'sourceSummary'>,
        ) => {
          const updated = await apiFetch<PortfolioDto>(
            `/portfolios/${portfolio.id}/import`,
            {
              method: 'POST',
              body: JSON.stringify(payload),
            },
          );
          setPortfolio(updated);
          setSaveState('saved');
        }}
      />
    </div>
  );
}

export default function PortfolioBuilderPage() {
  const params = useParams<{ id: string }>();
  return (
    <UserAuthGuard>
      {() => <BuilderWorkspace portfolioId={params.id} />}
    </UserAuthGuard>
  );
}
