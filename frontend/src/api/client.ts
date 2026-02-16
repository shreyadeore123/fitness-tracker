export type FieldErrors = Record<string, string[]>;

export interface ApiError {
  status: number;
  message: string;
  fieldErrors?: FieldErrors;
}

export interface ApiResult<T> {
  data: T | null;
  error: ApiError | null;
  status: number;
}

const API_BASE = '/api';

function getAccessToken(): string | null {
  return localStorage.getItem('ft_access_token');
}

async function parseJsonSafe(response: Response): Promise<any | null> {
  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    return null;
  }
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResult<T>> {
  const token = getAccessToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(options.headers ?? {}),
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const status = response.status;
  const payload = await parseJsonSafe(response);

  if (response.ok) {
    return {
      data: (payload ?? null) as T | null,
      error: null,
      status,
    };
  }

  const baseError: ApiError = {
    status,
    message: 'Unexpected error',
  };

  if (payload) {
    if (typeof payload.detail === 'string') {
      baseError.message = payload.detail;
    } else if (typeof payload.message === 'string') {
      baseError.message = payload.message;
    } else if (status === 400) {
      baseError.message = 'Please fix the highlighted fields.';
      baseError.fieldErrors = payload as FieldErrors;
    } else if (status === 401) {
      baseError.message = 'Your session has expired or you are not authenticated.';
    } else if (status === 403) {
      baseError.message = 'You do not have permission to perform this action.';
    }
  } else {
    if (status === 400) {
      baseError.message = 'Bad request.';
    } else if (status === 401) {
      baseError.message = 'Unauthorized.';
    } else if (status === 403) {
      baseError.message = 'Forbidden.';
    }
  }

  // Clear tokens on 401/403 so the app can redirect to login.
  if (status === 401 || status === 403) {
    localStorage.removeItem('ft_access_token');
    localStorage.removeItem('ft_refresh_token');
    localStorage.removeItem('ft_username');
  }

  return {
    data: null,
    error: baseError,
    status,
  };
}

export async function unauthenticatedPost<T>(
  path: string,
  body: unknown,
): Promise<ApiResult<T>> {
  const response = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const status = response.status;
  const payload = await parseJsonSafe(response);

  if (response.ok) {
    return {
      data: (payload ?? null) as T | null,
      error: null,
      status,
    };
  }

  const baseError: ApiError = {
    status,
    message: 'Unexpected error',
  };

  if (payload) {
    if (typeof payload.detail === 'string') {
      baseError.message = payload.detail;
    } else if (typeof payload.message === 'string') {
      baseError.message = payload.message;
    } else if (status === 400) {
      baseError.message = 'Please fix the highlighted fields.';
      baseError.fieldErrors = payload as FieldErrors;
    } else if (status === 401) {
      baseError.message = 'Invalid credentials.';
    }
  } else if (status === 400) {
    baseError.message = 'Bad request.';
  }

  return {
    data: null,
    error: baseError,
    status,
  };
}

