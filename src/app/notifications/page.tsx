'use client';

import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { EmptyState } from '../../shared/ui';

export default function UserNotificationsPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
              <p className="text-sm text-slate-600">
                Manage connection, engagement, messaging, and security notifications.
              </p>
            </div>
            <EmptyState
              title="Notifications Foundation Ready"
              description="Backed by /api/v1/notifications and /api/v1/notifications/:id/read."
            />
          </div>
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
