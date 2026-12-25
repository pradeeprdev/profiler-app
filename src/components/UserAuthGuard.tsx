'use client';

import { useRouter } from 'next/navigation';
import React, { useCallback, useEffect, useState } from 'react';
import {
  clearUserSession,
  fetchCurrentUser,
  getUserSession,
  isSessionRecentlyVerified,
} from '../lib/api';
import { AppScope, AuthenticatedUser, isAdminRole } from '../shared/types';
import { PageLoader } from '../shared/ui';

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
    // Avoid duplicate /auth/me calls across immediate login -> dashboard or rapid tab navigation
    if (!isSessionRecentlyVerified(60_000)) {
      void refreshUser();
    }
  }, [router, refreshUser]);

  if (!user) {
    return <PageLoader label="Verifying your session..." />;
  }

  return <>{children(user, refreshUser)}</>;
}
