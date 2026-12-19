'use client';

import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { EmptyState } from '../../shared/ui';

export default function UserMessagesPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Messages</h1>
              <p className="text-sm text-slate-600">
                Private conversations strictly isolated between participants.
              </p>
            </div>
            <EmptyState
              title="Private Messaging Foundation Ready"
              description="Backed by /api/v1/messages/conversations and /api/v1/messages/send with participant-only access enforcement."
            />
          </div>
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
