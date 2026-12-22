import {
  AppScope,
  AuthResponse,
  AuthenticatedUser,
  isAdminRole,
} from '../shared/types';

const RAW_API_BASE =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

function getApiBase(): string {
  if (
    typeof window !== 'undefined' &&
    window.location.protocol === 'https:' &&
    RAW_API_BASE.startsWith('http://')
  ) {
    return '/api/proxy';
  }
  return RAW_API_BASE;
}
const STORAGE_KEY = 'profiler_user_session';

export function getUserSession(): AuthResponse | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as AuthResponse;
    if (
      !parsed.user ||
      isAdminRole(parsed.user.role) ||
      parsed.user.isAdminConsoleAllowed ||
      parsed.user.appScope !== AppScope.WEB
    ) {
      window.localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setUserSession(session: AuthResponse): void {
  if (typeof window === 'undefined') return;
  if (
    isAdminRole(session.user.role) ||
    session.user.isAdminConsoleAllowed ||
    session.user.appScope !== AppScope.WEB
  ) {
    throw new Error('Administrative accounts must sign in through the Admin Console');
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function updateStoredUser(user: AuthenticatedUser): void {
  const existing = getUserSession();
  if (!existing) return;
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...existing, user }),
  );
}

export function clearUserSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const session = getUserSession();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.tokens.accessToken) {
    headers.set('Authorization', `Bearer ${session.tokens.accessToken}`);
  }

  const apiBase = getApiBase();
  let res = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && session?.tokens.refreshToken && !path.startsWith('/auth/')) {
    const refreshRes = await fetch(`${apiBase}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: session.tokens.refreshToken }),
    });
    if (refreshRes.ok) {
      const nextSession = (await refreshRes.json()) as AuthResponse;
      setUserSession(nextSession);
      headers.set('Authorization', `Bearer ${nextSession.tokens.accessToken}`);
      res = await fetch(`${apiBase}${path}`, { ...options, headers });
    }
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(
      Array.isArray(err.message) ? err.message.join(', ') : err.message || 'Request failed',
    );
  }

  return res.json() as Promise<T>;
}

export async function fetchCurrentUser(): Promise<AuthenticatedUser> {
  const data = await apiFetch<{ user: AuthenticatedUser }>('/auth/me');
  updateStoredUser(data.user);
  return data.user;
}
