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
const VERIFIED_AT_KEY = 'profiler_user_verified_at';

let refreshInFlight: Promise<AuthResponse | null> | null = null;

function createCorrelationId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `cid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function recordClientApiMetric(entry: {
  path: string;
  method: string;
  status: number;
  durationMs: number;
  correlationId: string;
  serverTimeMs: string | null;
}) {
  if (typeof window === 'undefined') return;
  const win = window as unknown as {
    __PROFILER_PERF__?: { apiCalls: Array<typeof entry>; vitals: Record<string, number> };
  };
  if (!win.__PROFILER_PERF__) {
    win.__PROFILER_PERF__ = { apiCalls: [], vitals: {} };
  }
  win.__PROFILER_PERF__.apiCalls.push(entry);
  if (win.__PROFILER_PERF__.apiCalls.length > 100) {
    win.__PROFILER_PERF__.apiCalls.shift();
  }
}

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

export function markSessionVerified(): void {
  if (typeof window === 'undefined') return;
  window.sessionStorage.setItem(VERIFIED_AT_KEY, String(Date.now()));
}

export function isSessionRecentlyVerified(maxAgeMs = 60_000): boolean {
  if (typeof window === 'undefined') return false;
  const raw = window.sessionStorage.getItem(VERIFIED_AT_KEY);
  if (!raw) return false;
  const ts = Number(raw);
  return Number.isFinite(ts) && Date.now() - ts < maxAgeMs;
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
  markSessionVerified();
}

export function updateStoredUser(user: AuthenticatedUser): void {
  const existing = getUserSession();
  if (!existing) return;
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ ...existing, user }),
  );
  markSessionVerified();
}

export function clearUserSession(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
  window.sessionStorage.removeItem(VERIFIED_AT_KEY);
}

async function refreshSessionSingleFlight(
  apiBase: string,
  refreshToken: string,
): Promise<AuthResponse | null> {
  if (refreshInFlight) {
    return refreshInFlight;
  }
  refreshInFlight = (async () => {
    try {
      const refreshRes = await fetch(`${apiBase}/auth/refresh`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-correlation-id': createCorrelationId(),
        },
        body: JSON.stringify({ refreshToken }),
      });
      if (!refreshRes.ok) {
        return null;
      }
      const nextSession = (await refreshRes.json()) as AuthResponse;
      setUserSession(nextSession);
      return nextSession;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();
  return refreshInFlight;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const session = getUserSession();
  const correlationId = createCorrelationId();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (session?.tokens.accessToken) {
    headers.set('Authorization', `Bearer ${session.tokens.accessToken}`);
  }
  headers.set('x-correlation-id', correlationId);

  const apiBase = getApiBase();
  const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let res = await fetch(`${apiBase}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && session?.tokens.refreshToken && !path.startsWith('/auth/')) {
    const nextSession = await refreshSessionSingleFlight(
      apiBase,
      session.tokens.refreshToken,
    );
    if (nextSession) {
      headers.set('Authorization', `Bearer ${nextSession.tokens.accessToken}`);
      res = await fetch(`${apiBase}${path}`, { ...options, headers });
    }
  }

  const elapsed =
    (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
  recordClientApiMetric({
    path,
    method: (options.method || 'GET').toUpperCase(),
    status: res.status,
    durationMs: Math.round(elapsed),
    correlationId: res.headers.get('x-correlation-id') || correlationId,
    serverTimeMs: res.headers.get('x-response-time-ms'),
  });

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
