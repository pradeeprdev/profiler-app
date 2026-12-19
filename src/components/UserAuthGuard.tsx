'use client';

import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import {
  clearUserSession,
  fetchCurrentUser,
  getUserSession,
} from '../lib/api';
import { AppScope, AuthenticatedUser, isAdminRole } from '../shared/types';

export function UserAuthGuard({
  children,
}: {
  children: (
    user: AuthenticatedUser,
    refreshUser: () => Promise<void>,
  ) => React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<AuthenticatedUser | null>(null);

  const refreshUser = useCallback(async () => {
    try {
      const fresh = await fetchCurrentUser();
      setUser(fresh);
    } catch {
      clearUserSession();
      router.replace('/login');
    }
  }, [router]);

  useEffect(() => {
    const session = getUserSession();
    if (
      !session ||
      isAdminRole(session.user.role) ||
      session.user.appScope !== AppScope.WEB
    ) {
      clearUserSession();
      router.replace('/login');
      return;
    }
    setUser(session.user);
    void refreshUser();
  }, [router, refreshUser]);

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950 text-sm text-slate-500 dark:text-zinc-400">
        Verifying session...
      </div>
    );
  }

  return <>{children(user, refreshUser)}</>;
}
