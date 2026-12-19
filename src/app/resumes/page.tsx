'use client';

import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { Card, EmptyState } from '../../shared/ui';

export default function UserResumesPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Resumes</h1>
              <p className="text-sm text-slate-600">
                Create, edit, save, delete, customize templates, and export resumes to PDF and Word.
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <h2 className="font-semibold text-slate-900">Templates</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Curated templates managed in PostgreSQL via{' '}
                  <code className="text-xs">GET /api/v1/resumes/templates</code>.
                </p>
              </Card>
              <Card>
                <h2 className="font-semibold text-slate-900">PDF & Word Export</h2>
                <p className="mt-1 text-sm text-slate-600">
                  Export foundation at{' '}
                  <code className="text-xs">POST /api/v1/resumes/:id/export</code>{' '}
                  using storage abstraction and export analytics tracking.
                </p>
              </Card>
            </div>

            <EmptyState
              title="Resume Workspace Foundation Ready"
              description="User-owned resume CRUD and export tracking are wired to the NestJS backend with strict owner isolation."
            />
          </div>
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
