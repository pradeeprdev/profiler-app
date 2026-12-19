'use client';

import React from 'react';
import {
  PortfolioDto,
  TemplateThemeConfig,
} from '../../shared/types';

export function BuilderRightPanel({
  portfolio,
  theme,
  onChangeTheme,
}: {
  portfolio: PortfolioDto;
  theme: TemplateThemeConfig;
  onChangeTheme: (patch: Partial<TemplateThemeConfig>) => void;
}) {
  const presets =
    portfolio.templateVersion?.customizationOptionsJson?.presets || [];

  return (
    <aside className="w-full lg:w-72 shrink-0 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 overflow-y-auto p-4 space-y-5 text-xs">
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          Design &amp; Theme
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5">
          Customize colors, typography, spacing, and card aesthetics in real time.
        </p>
      </div>

      {presets.length > 0 ? (
        <div className="space-y-2">
          <p className="font-medium">Curated Presets</p>
          <div className="grid gap-1.5">
            {presets.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => onChangeTheme(preset.theme)}
                className="flex items-center justify-between rounded-md border border-slate-200 dark:border-zinc-700 px-3 py-1.5 hover:border-indigo-500 text-left"
              >
                <span className="font-medium">{preset.name}</span>
                <span className="flex gap-1">
                  {preset.theme.primaryColor ? (
                    <span
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.theme.primaryColor }}
                    />
                  ) : null}
                  {preset.theme.backgroundColor ? (
                    <span
                      className="h-3 w-3 rounded-full border border-black/10"
                      style={{ backgroundColor: preset.theme.backgroundColor }}
                    />
                  ) : null}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="space-y-2 border-t border-slate-100 dark:border-zinc-800 pt-3">
        <p className="font-medium">Mode &amp; Palette</p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              onChangeTheme({
                mode: 'light',
                backgroundColor: '#fafafa',
                surfaceColor: '#ffffff',
                textColor: '#0f172a',
              })
            }
            className={`rounded border py-1.5 font-medium ${
              theme.mode === 'light'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'border-slate-300 dark:border-zinc-700'
            }`}
          >
            Light
          </button>
          <button
            type="button"
            onClick={() =>
              onChangeTheme({
                mode: 'dark',
                backgroundColor: '#09090b',
                surfaceColor: '#18181b',
                textColor: '#f4f4f5',
              })
            }
            className={`rounded border py-1.5 font-medium ${
              theme.mode === 'dark'
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'border-slate-300 dark:border-zinc-700'
            }`}
          >
            Dark
          </button>
        </div>

        <div className="grid grid-cols-5 gap-2 pt-1">
          {(
            [
              ['primaryColor', 'Primary'],
              ['accentColor', 'Accent'],
              ['backgroundColor', 'BG'],
              ['surfaceColor', 'Card'],
              ['textColor', 'Text'],
            ] as const
          ).map(([key, label]) => (
            <label key={key} className="block text-[10px] text-center">
              {label}
              <input
                type="color"
                value={theme[key]}
                onChange={(e) => onChangeTheme({ [key]: e.target.value })}
                className="mt-1 block w-full h-7 rounded border border-slate-300 cursor-pointer"
              />
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-100 dark:border-zinc-800 pt-3">
        <p className="font-medium">Typography</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-slate-500">Heading Font</label>
            <select
              value={theme.headingFont}
              onChange={(e) =>
                onChangeTheme({
                  headingFont: e.target.value as TemplateThemeConfig['headingFont'],
                })
              }
              className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
            >
              <option value="sans">Sans</option>
              <option value="serif">Serif</option>
              <option value="mono">Mono</option>
              <option value="display">Display</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-500">Body Font</label>
            <select
              value={theme.bodyFont}
              onChange={(e) =>
                onChangeTheme({
                  bodyFont: e.target.value as TemplateThemeConfig['bodyFont'],
                })
              }
              className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
            >
              <option value="sans">Sans</option>
              <option value="serif">Serif</option>
              <option value="mono">Mono</option>
            </select>
          </div>
        </div>
        <div>
          <label className="text-[11px] text-slate-500">Heading Scale</label>
          <select
            value={theme.headingSize}
            onChange={(e) =>
              onChangeTheme({
                headingSize: e.target.value as TemplateThemeConfig['headingSize'],
              })
            }
            className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
          >
            <option value="sm">Compact</option>
            <option value="md">Balanced</option>
            <option value="lg">Editorial Large</option>
            <option value="xl">Display Oversized</option>
          </select>
        </div>
      </div>

      <div className="space-y-2.5 border-t border-slate-100 dark:border-zinc-800 pt-3">
        <p className="font-medium">Layout &amp; Surfaces</p>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="text-[11px] text-slate-500">Content Width</label>
            <select
              value={theme.contentWidth}
              onChange={(e) =>
                onChangeTheme({
                  contentWidth: e.target.value as TemplateThemeConfig['contentWidth'],
                })
              }
              className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
            >
              <option value="narrow">Narrow</option>
              <option value="medium">Medium</option>
              <option value="wide">Wide</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-500">Spacing</label>
            <select
              value={theme.sectionSpacing}
              onChange={(e) =>
                onChangeTheme({
                  sectionSpacing:
                    e.target.value as TemplateThemeConfig['sectionSpacing'],
                })
              }
              className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
            >
              <option value="compact">Compact</option>
              <option value="normal">Normal</option>
              <option value="airy">Airy</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-500">Card Style</label>
            <select
              value={theme.cardStyle}
              onChange={(e) =>
                onChangeTheme({
                  cardStyle: e.target.value as TemplateThemeConfig['cardStyle'],
                })
              }
              className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
            >
              <option value="bordered">Bordered</option>
              <option value="elevated">Elevated</option>
              <option value="glass">Glass</option>
              <option value="flat">Flat</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-500">Radius</label>
            <select
              value={theme.borderRadius}
              onChange={(e) =>
                onChangeTheme({
                  borderRadius: e.target.value as TemplateThemeConfig['borderRadius'],
                })
              }
              className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
            >
              <option value="none">Sharp</option>
              <option value="sm">Small</option>
              <option value="md">Medium</option>
              <option value="lg">Large</option>
              <option value="full">Pill</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-500">Image Aspect</label>
            <select
              value={theme.imageAspect}
              onChange={(e) =>
                onChangeTheme({
                  imageAspect: e.target.value as TemplateThemeConfig['imageAspect'],
                })
              }
              className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
            >
              <option value="video">16:9 Video</option>
              <option value="square">1:1 Square</option>
              <option value="portrait">4:5 Portrait</option>
              <option value="auto">16:10 Auto</option>
            </select>
          </div>
          <div>
            <label className="text-[11px] text-slate-500">Animations</label>
            <select
              value={theme.animations}
              onChange={(e) =>
                onChangeTheme({
                  animations: e.target.value as TemplateThemeConfig['animations'],
                })
              }
              className="mt-1 w-full rounded border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 px-2 py-1"
            >
              <option value="none">None</option>
              <option value="subtle">Subtle</option>
              <option value="expressive">Expressive</option>
            </select>
          </div>
        </div>
      </div>
    </aside>
  );
}
