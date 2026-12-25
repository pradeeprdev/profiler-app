'use client';

import { useEffect } from 'react';

export function PerformanceReporter() {
  useEffect(() => {
    if (typeof window === 'undefined' || typeof PerformanceObserver === 'undefined') {
      return;
    }

    const win = window as unknown as {
      __PROFILER_PERF__?: {
        apiCalls: Array<unknown>;
        vitals: Record<string, number>;
      };
    };
    if (!win.__PROFILER_PERF__) {
      win.__PROFILER_PERF__ = { apiCalls: [], vitals: {} };
    }

    // Record TTFB from Navigation Timing
    const navEntry = performance.getEntriesByType('navigation')[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (navEntry) {
      win.__PROFILER_PERF__.vitals.ttfbMs = Math.round(
        navEntry.responseStart - navEntry.requestStart,
      );
    }

    const observers: PerformanceObserver[] = [];

    try {
      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last && win.__PROFILER_PERF__) {
          win.__PROFILER_PERF__.vitals.lcpMs = Math.round(last.startTime);
        }
      });
      lcpObs.observe({ type: 'largest-contentful-paint', buffered: true });
      observers.push(lcpObs);
    } catch {
      // Unsupported entryType
    }

    try {
      let clsScore = 0;
      const clsObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<
          PerformanceEntry & { hadRecentInput?: boolean; value?: number }
        >) {
          if (!entry.hadRecentInput && typeof entry.value === 'number') {
            clsScore += entry.value;
          }
        }
        if (win.__PROFILER_PERF__) {
          win.__PROFILER_PERF__.vitals.cls = Number(clsScore.toFixed(4));
        }
      });
      clsObs.observe({ type: 'layout-shift', buffered: true });
      observers.push(clsObs);
    } catch {
      // Unsupported entryType
    }

    try {
      const inpObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<
          PerformanceEntry & { duration?: number }
        >) {
          if (typeof entry.duration === 'number' && win.__PROFILER_PERF__) {
            win.__PROFILER_PERF__.vitals.maxInpMs = Math.max(
              win.__PROFILER_PERF__.vitals.maxInpMs ?? 0,
              Math.round(entry.duration),
            );
          }
        }
      });
      inpObs.observe({ type: 'event', buffered: true });
      observers.push(inpObs);
    } catch {
      // Unsupported entryType
    }

    return () => {
      for (const obs of observers) obs.disconnect();
    };
  }, []);

  return null;
}
