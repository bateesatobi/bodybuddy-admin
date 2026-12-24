const DEFAULT_API_BASE = 'https://bodybuddy-wdsy.onrender.com';
const API_BASE =
  (import.meta.env.VITE_API_URL as string | undefined)?.trim().replace(/\/$/, '') ||
  DEFAULT_API_BASE;

type TokenGetter = () => string | null;

type AuthHandlers = {
  getRefreshToken: () => string | null;
  onTokensRefreshed: (tokens: { accessToken: string; refreshToken: string }) => void;
  onAuthFailed: () => void;
};

let getAccessToken: TokenGetter = () => null;
let authHandlers: AuthHandlers = {
  getRefreshToken: () => null,
  onTokensRefreshed: () => undefined,
  onAuthFailed: () => undefined,
};

let activeRefreshPromise: Promise<string | null> | null = null;

export function setTokenGetter(getter: TokenGetter) {
  getAccessToken = getter;
}

export function setAuthHandlers(handlers: AuthHandlers) {
  authHandlers = handlers;
}

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

type FastApiValidationEntry = {
  msg?: string;
  loc?: Array<string | number>;
};

async function parseErrorDetail(res: Response): Promise<string> {
  let detail = `Request failed: ${res.status}`;
  try {
    const raw = await res.text();
    if (!raw.trim()) return detail;
    const body = JSON.parse(raw) as {
      detail?: string | Array<string | FastApiValidationEntry>;
    };
    if (typeof body.detail === 'string' && body.detail.trim()) {
      detail = body.detail;
    } else if (Array.isArray(body.detail) && body.detail.length > 0) {
      const joined = body.detail
        .map((item) => {
          if (typeof item === 'string') return item;
          if (item && typeof item.msg === 'string') return item.msg;
          return '';
        })
        .filter(Boolean)
        .join('; ');
      if (joined) detail = joined;
    }
  } catch {
    /* ignore non-JSON responses */
  }
  return detail;
}

function isUnauthenticatedAuthPath(path: string): boolean {
  return (
    path.startsWith('/v1/admin/auth/login') ||
    path.startsWith('/v1/admin/auth/refresh')
  );
}

async function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (activeRefreshPromise) return activeRefreshPromise;

  activeRefreshPromise = (async () => {
    const refreshToken = authHandlers.getRefreshToken();
    if (!refreshToken) {
      authHandlers.onAuthFailed();
      return null;
    }
    try {
      const res = await fetch(`${API_BASE}/v1/admin/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!res.ok) {
        authHandlers.onAuthFailed();
        return null;
      }
      const raw = await res.text();
      if (!raw.trim()) {
        authHandlers.onAuthFailed();
        return null;
      }
      const data = JSON.parse(raw) as { access_token?: string; refresh_token?: string };
      if (!data.access_token || !data.refresh_token) {
        authHandlers.onAuthFailed();
        return null;
      }
      authHandlers.onTokensRefreshed({
        accessToken: data.access_token,
        refreshToken: data.refresh_token,
      });
      return data.access_token;
    } catch {
      authHandlers.onAuthFailed();
      return null;
    } finally {
      activeRefreshPromise = null;
    }
  })();

  return activeRefreshPromise;
}

export async function fetchJson<T>(
  path: string,
  init?: RequestInit,
  _retried = false,
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has('Content-Type') && init?.body) {
    headers.set('Content-Type', 'application/json');
  }
  const token = getAccessToken();
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const res = await fetch(`${API_BASE}${path}`, { ...init, headers });

  if (res.status === 401 && !_retried && !isUnauthenticatedAuthPath(path)) {
    const newToken = await refreshAccessTokenSingleFlight();
    if (newToken) {
      return fetchJson<T>(path, init, true);
    }
    const detail = await parseErrorDetail(res);
    throw new ApiError(401, detail);
  }

  if (!res.ok) {
    const detail = await parseErrorDetail(res);
    throw new ApiError(res.status, detail);
  }
  if (res.status === 204) return undefined as T;

  const raw = await res.text();
  if (!raw.trim()) {
    throw new ApiError(
      res.status || 502,
      'Server returned an empty response. Please check that the API is running and try again.',
    );
  }
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new ApiError(
      res.status || 502,
      'Server returned a non-JSON response. Please check VITE_API_URL and backend deployment.',
    );
  }
}
