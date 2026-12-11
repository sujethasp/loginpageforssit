export interface PublicUser {
  user_id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface ActiveSession {
  session_id: number;
  user_id: number;
  created_at: string;
  expires_at: string;
}

export interface AuthResponse {
  token: string;
  user: PublicUser;
  session: ActiveSession;
}

export interface UsersDirectoryResponse {
  total: number;
  users: PublicUser[];
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly fieldErrors?: Record<string, string>;

  constructor(
    message: string,
    status: number,
    fieldErrors?: Record<string, string>
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function requestJson<T>(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const response = await fetch(url, {
    method: options.method ?? 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  let payload: Record<string, unknown> = {};
  try {
    payload = (await response.json()) as Record<string, unknown>;
  } catch {
    payload = {};
  }

  if (!response.ok) {
    const message =
      typeof payload.error === 'string'
        ? payload.error
        : 'Request could not be completed. Please try again.';
    const fieldErrors =
      payload.fieldErrors && typeof payload.fieldErrors === 'object'
        ? (payload.fieldErrors as Record<string, string>)
        : undefined;
    throw new ApiError(message, response.status, fieldErrors);
  }

  return payload as T;
}

export function registerAccount(input: {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}): Promise<AuthResponse> {
  return requestJson<AuthResponse>('/api/auth/register', {
    method: 'POST',
    body: input,
  });
}

export function loginAccount(input: {
  identifier: string;
  password: string;
}): Promise<AuthResponse> {
  return requestJson<AuthResponse>('/api/auth/login', {
    method: 'POST',
    body: input,
  });
}

export function logoutAccount(token: string): Promise<{ signedOut: boolean }> {
  return requestJson<{ signedOut: boolean }>('/api/auth/logout', {
    method: 'POST',
    token,
  });
}

export function fetchUsersDirectory(token: string): Promise<UsersDirectoryResponse> {
  return requestJson<UsersDirectoryResponse>('/api/users', {
    method: 'GET',
    token,
  });
}

export function updateAccountPassword(
  token: string,
  input: {
    currentPassword: string;
    newPassword: string;
    confirmNewPassword: string;
  }
): Promise<{ updated: boolean }> {
  return requestJson<{ updated: boolean }>('/api/auth/password', {
    method: 'PATCH',
    token,
    body: input,
  });
}
