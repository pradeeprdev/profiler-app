'use client';

import {
  GoalHorizon,
  GoalStatus,
  MeasurementType,
  ProductivityTaskDto,
  TaskPriority,
  TaskStatus,
} from '../../shared/types';

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  [TaskStatus.BACKLOG]: 'Backlog',
  [TaskStatus.TODO]: 'Todo',
  [TaskStatus.IN_PROGRESS]: 'In Progress',
  [TaskStatus.BLOCKED]: 'Blocked',
  [TaskStatus.COMPLETED]: 'Completed',
  [TaskStatus.CANCELLED]: 'Cancelled',
};

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  [TaskPriority.CRITICAL]: 'Critical',
  [TaskPriority.HIGH]: 'High',
  [TaskPriority.MEDIUM]: 'Medium',
  [TaskPriority.LOW]: 'Low',
};

export const HORIZON_LABELS: Record<GoalHorizon, string> = {
  [GoalHorizon.YEARLY]: 'Yearly',
  [GoalHorizon.QUARTERLY]: 'Quarterly',
  [GoalHorizon.MONTHLY]: 'Monthly',
  [GoalHorizon.WEEKLY]: 'Weekly',
};

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  [GoalStatus.NOT_STARTED]: 'Not Started',
  [GoalStatus.IN_PROGRESS]: 'In Progress',
  [GoalStatus.AT_RISK]: 'At Risk',
  [GoalStatus.COMPLETED]: 'Completed',
  [GoalStatus.PAUSED]: 'Paused',
  [GoalStatus.CANCELLED]: 'Cancelled',
};

export function todayIsoDate(): string {
  return new Date().toISOString().slice(0, 10);
}

export function shiftIsoDate(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00.000Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function getIsoWeekKeyClient(date = new Date()): string {
  const d = new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(
    ((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7,
  );
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

export function isTaskOverdue(task: ProductivityTaskDto): boolean {
  if (
    !task.dueDate ||
    task.status === TaskStatus.COMPLETED ||
    task.status === TaskStatus.CANCELLED
  ) {
    return false;
  }
  return task.dueDate.slice(0, 10) < todayIsoDate();
}

export function isTaskDueToday(task: ProductivityTaskDto): boolean {
  if (
    !task.dueDate ||
    task.status === TaskStatus.COMPLETED ||
    task.status === TaskStatus.CANCELLED
  ) {
    return false;
  }
  return task.dueDate.slice(0, 10) === todayIsoDate();
}

export function priorityBadgeClass(priority: TaskPriority): string {
  switch (priority) {
    case TaskPriority.CRITICAL:
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';
    case TaskPriority.HIGH:
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/60';
    case TaskPriority.MEDIUM:
      return 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800/60';
    case TaskPriority.LOW:
    default:
      return 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700';
  }
}

export function statusBadgeClass(status: TaskStatus): string {
  switch (status) {
    case TaskStatus.COMPLETED:
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60';
    case TaskStatus.IN_PROGRESS:
      return 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800/60';
    case TaskStatus.BLOCKED:
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:border-rose-800/60';
    case TaskStatus.CANCELLED:
      return 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700';
    case TaskStatus.BACKLOG:
      return 'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-400 dark:border-zinc-700';
    case TaskStatus.TODO:
    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700';
  }
}

export function formatMetricValue(
  value: number,
  measurementType: MeasurementType,
  unit?: string | null,
): string {
  if (measurementType === MeasurementType.CURRENCY) {
    const currencyUnit = unit?.trim() || '₹';
    const prefix = value < 0 ? '-' : '';
    return `${prefix}${currencyUnit}${Math.abs(value).toLocaleString()}`;
  }
  if (measurementType === MeasurementType.PERCENTAGE) {
    return `${value}%`;
  }
  return unit ? `${value.toLocaleString()} ${unit}` : value.toLocaleString();
}

export function domainGlyph(icon: string): string {
  const map: Record<string, string> = {
    briefcase: 'BR',
    building: 'BZ',
    laptop: 'FL',
    'trending-up': 'TR',
    'book-open': 'LD',
    user: 'PR',
    'heart-pulse': 'HF',
    wallet: 'FN',
    compass: 'OS',
  };
  return map[icon] || icon.slice(0, 2).toUpperCase();
}
