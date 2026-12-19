'use client';

import { UserAuthGuard } from '../../components/UserAuthGuard';
import { UserShell } from '../../components/UserShell';
import { EmptyState } from '../../shared/ui';

export default function UserFeedPage() {
  return (
    <UserAuthGuard>
      {(user) => (
        <UserShell user={user}>
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Social Feed</h1>
              <p className="text-sm text-slate-600">
                Publish and manage posts, like, comment, share, and report violating content.
              </p>
            </div>
            <EmptyState
              title="Social Feed Foundation Ready"
              description="Backed by /api/v1/social/feed, /api/v1/social/posts, likes, comments, shares, and reporting endpoints."
            />
          </div>
        </UserShell>
      )}
    </UserAuthGuard>
  );
}
