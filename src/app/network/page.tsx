'use client';

import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { EmptyState } from '../../shared/ui';

export default function UserNetworkPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Network</h1>
              <p className="text-sm text-slate-600">
                Follow and connect with other professionals on Profiler.
              </p>
            </div>
            <EmptyState
              title="Connections Foundation Ready"
              description="Backed by /api/v1/social/connections with pending/accepted states."
            />
          </div>
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
