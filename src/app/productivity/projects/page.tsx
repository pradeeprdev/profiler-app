'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { UserAuthGuard } from '../../../components/UserAuthGuard';
import { UserShell } from '../../../components/UserShell';
import {
  PRIORITY_LABELS,
  priorityBadgeClass,
  statusBadgeClass,
  TASK_STATUS_LABELS,
} from '../../../components/productivity/productivity-helpers';
import { apiFetch } from '../../../lib/api';
import {
  ProductivityDomainDto,
  ProductivityGoalDto,
  ProductivityProjectDto,
  ProductivityProjectStatus,
  ProductivityTaskDto,
  TaskPriority,
} from '../../../shared/types';
import { CardGridSkeleton } from '../../../shared/ui';

interface ProjectWorkspaceDto extends ProductivityProjectDto {
  tasks?: ProductivityTaskDto[];
  goals?: ProductivityGoalDto[];
}

function ProjectsContent() {
  const [domains, setDomains] = useState<ProductivityDomainDto[]>([]);
  const [projects, setProjects] = useState<ProductivityProjectDto[]>([]);
  const [selected, setSelected] = useState<ProjectWorkspaceDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [form, setForm] = useState({
    name: '',
    domainId: '',
    description: '',
    status: ProductivityProjectStatus.ACTIVE,
    priority: TaskPriority.MEDIUM,
    deadline: '',
  });
  const [notesDraft, setNotesDraft] = useState('');
  const [savingNotes, setSavingNotes] = useState(false);

  const loadList = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [doms, projs] = await Promise.all([
        apiFetch<ProductivityDomainDto[]>('/productivity/domains'),
        apiFetch<ProductivityProjectDto[]>('/productivity/projects'),
      ]);
      setDomains(doms);
      setProjects(projs);
      if (doms.length > 0) {
        setForm((prev) => ({ ...prev, domainId: prev.domainId || doms[0].id }));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load projects');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList]);

  async function openProjectWorkspace(projectId: string) {
    try {
      const detail = await apiFetch<ProjectWorkspaceDto>(
        `/productivity/projects/${projectId}`,
      );
      setSelected(detail);
      setNotesDraft(detail.notes ?? '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load project details');
    }
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.domainId) return;
    setError(null);
    try {
      await apiFetch('/productivity/projects', {
        method: 'POST',
        body: JSON.stringify({
          name: form.name.trim(),
          domainId: form.domainId,
          description: form.description.trim() || null,
          status: form.status,
          priority: form.priority,
          deadline: form.deadline || null,
        }),
      });
      setForm((prev) => ({ ...prev, name: '', description: '', deadline: '' }));
      await loadList();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to create project');
    }
  }

  async function handleSaveProjectNotes() {
    if (!selected) return;
    setSavingNotes(true);
    try {
      await apiFetch(`/productivity/projects/${selected.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ notes: notesDraft }),
      });
      await openProjectWorkspace(selected.id);
    } finally {
      setSavingNotes(false);
    }
  }

  async function handleStatusChange(projectId: string, status: ProductivityProjectStatus) {
    await apiFetch(`/productivity/projects/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    await loadList();
    if (selected?.id === projectId) {
      await openProjectWorkspace(projectId);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Projects Workspace
        </h1>
        <p className="text-sm text-slate-500 dark:text-zinc-400">
          Group focused deliverables inside each Life Domain with dedicated project workspaces, goals, tasks, and notes.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/40 px-4 py-2 text-sm text-rose-700 dark:text-rose-300">
          {error}
        </div>
      ) : null}

      <form
        onSubmit={handleCreateProject}
        className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3"
      >
        <input
          type="text"
          required
          placeholder="Project name (e.g. Portfolio Launch)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="sm:col-span-2 rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
        />
        <select
          required
          value={form.domainId}
          onChange={(e) => setForm({ ...form, domainId: e.target.value })}
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
        >
          <option value="">Select Domain...</option>
          {domains.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
        <select
          value={form.priority}
          onChange={(e) =>
            setForm({ ...form, priority: e.target.value as TaskPriority })
          }
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-2.5 py-2 text-sm"
        >
          {Object.values(TaskPriority).map((p) => (
            <option key={p} value={p}>
              {PRIORITY_LABELS[p]}
            </option>
          ))}
        </select>
        <input
          type="date"
          value={form.deadline}
          onChange={(e) => setForm({ ...form, deadline: e.target.value })}
          className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={!form.domainId}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
        >
          Create Project
        </button>
      </form>

      {loading ? (
        <CardGridSkeleton count={3} />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 space-y-3">
            {projects.length === 0 ? (
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 text-xs text-slate-400">
                No projects yet. Create your first project above.
              </div>
            ) : (
              projects.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => openProjectWorkspace(p.id)}
                  className={`w-full text-left rounded-xl border p-4 space-y-2 transition-colors ${
                    selected?.id === p.id
                      ? 'border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20'
                      : 'border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hover:border-indigo-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {p.name}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {p.domain?.name ?? 'Domain'}
                      </p>
                    </div>
                    <span
                      className={`rounded border px-2 py-0.5 text-[10px] font-medium ${priorityBadgeClass(p.priority)}`}
                    >
                      {p.priority}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>{p.status}</span>
                    <span>{p.computedProgress ?? p.manualProgress ?? 0}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-zinc-800 overflow-hidden">
                    <div
                      className="h-full bg-indigo-600 rounded-full"
                      style={{
                        width: `${p.computedProgress ?? p.manualProgress ?? 0}%`,
                      }}
                    />
                  </div>
                </button>
              ))
            )}
          </div>

          <div className="lg:col-span-2">
            {!selected ? (
              <div className="rounded-xl border border-dashed border-slate-300 dark:border-zinc-700 p-10 text-center text-sm text-slate-400">
                Select a project from the left to open its dedicated Project Workspace.
              </div>
            ) : (
              <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 border-b border-slate-100 dark:border-zinc-800 pb-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                      {selected.domain?.name}
                    </p>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                      {selected.name}
                    </h2>
                    {selected.deadline ? (
                      <p className="text-xs text-slate-500 mt-0.5">
                        Deadline: {selected.deadline.slice(0, 10)}
                      </p>
                    ) : null}
                  </div>
                  <select
                    value={selected.status}
                    onChange={(e) =>
                      handleStatusChange(
                        selected.id,
                        e.target.value as ProductivityProjectStatus,
                      )
                    }
                    className="rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 px-3 py-1.5 text-xs font-medium"
                  >
                    {Object.values(ProductivityProjectStatus).map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Linked Tasks ({selected.tasks?.length ?? 0})
                    </h3>
                    {!selected.tasks?.length ? (
                      <p className="text-xs text-slate-400">
                        No tasks linked to this project yet.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {selected.tasks.map((t) => (
                          <div
                            key={t.id}
                            className="rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="truncate">{t.title}</span>
                            <span
                              className={`rounded border px-1.5 py-0.5 text-[10px] ${statusBadgeClass(t.status)}`}
                            >
                              {TASK_STATUS_LABELS[t.status]}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Linked Goals ({selected.goals?.length ?? 0})
                    </h3>
                    {!selected.goals?.length ? (
                      <p className="text-xs text-slate-400">
                        No goals linked to this project yet.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {selected.goals.map((g) => (
                          <div
                            key={g.id}
                            className="rounded-lg border border-slate-200 dark:border-zinc-800 px-3 py-2 flex items-center justify-between gap-2 text-xs"
                          >
                            <span className="truncate">{g.title}</span>
                            <span className="font-semibold text-indigo-600">
                              {g.effectiveProgress}%
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2 border-t border-slate-100 dark:border-zinc-800 pt-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Project Notes & Architecture
                    </h3>
                    <button
                      type="button"
                      onClick={handleSaveProjectNotes}
                      disabled={savingNotes}
                      className="rounded-md bg-slate-900 dark:bg-indigo-600 px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
                    >
                      {savingNotes ? 'Saving...' : 'Save Notes'}
                    </button>
                  </div>
                  <textarea
                    rows={5}
                    value={notesDraft}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    placeholder="Project scope, execution plan, key links..."
                    className="w-full rounded-lg border border-slate-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-3 text-sm"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProjectsPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <ProjectsContent />
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
