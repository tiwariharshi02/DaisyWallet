import type { AuthError } from '@supabase/supabase-js';
import { AppError } from './AppError.js';

interface ErrorMapping {
  message: string;
  statusCode: number;
  code: string;
}

const AUTH_ERROR_MAP: Record<string, ErrorMapping> = {
  invalid_credentials: {
    message: 'Invalid email or password',
    statusCode: 401,
    code: 'INVALID_CREDENTIALS',
  },
  user_already_exists: {
    message: 'An account with this email already exists',
    statusCode: 409,
    code: 'USER_ALREADY_EXISTS',
  },
  email_exists: {
    message: 'An account with this email already exists',
    statusCode: 409,
    code: 'USER_ALREADY_EXISTS',
  },
  weak_password: {
    message: 'Password is too weak',
    statusCode: 400,
    code: 'WEAK_PASSWORD',
  },
  email_not_confirmed: {
    message: 'Please confirm your email before logging in',
    statusCode: 401,
    code: 'EMAIL_NOT_CONFIRMED',
  },
  user_not_found: {
    message: 'User not found',
    statusCode: 404,
    code: 'USER_NOT_FOUND',
  },
  session_not_found: {
    message: 'Session not found or already expired',
    statusCode: 401,
    code: 'SESSION_NOT_FOUND',
  },
};

const MESSAGE_PATTERNS: Array<{ pattern: RegExp; mapping: ErrorMapping }> = [
  {
    pattern: /already registered|already exists/i,
    mapping: AUTH_ERROR_MAP.user_already_exists!,
  },
  {
    pattern: /invalid login credentials|invalid email or password/i,
    mapping: AUTH_ERROR_MAP.invalid_credentials!,
  },
  {
    pattern: /email not confirmed/i,
    mapping: AUTH_ERROR_MAP.email_not_confirmed!,
  },
  {
    pattern: /password.*weak|weak password/i,
    mapping: AUTH_ERROR_MAP.weak_password!,
  },
];

function lookupError(error: AuthError): ErrorMapping | undefined {
  const key = error.code ?? error.message;
  const direct = AUTH_ERROR_MAP[key];
  if (direct) return direct;

  for (const { pattern, mapping } of MESSAGE_PATTERNS) {
    if (pattern.test(error.message)) return mapping;
  }

  return undefined;
}

export function mapSupabaseAuthError(error: AuthError): AppError {
  const mapped = lookupError(error);

  if (mapped) {
    return new AppError(mapped.message, mapped.statusCode, { code: mapped.code });
  }

  if (error.status === 400) {
    return new AppError(error.message, 400, { code: 'AUTH_BAD_REQUEST' });
  }

  if (error.status === 401 || error.status === 403) {
    return new AppError('Authentication failed', 401, { code: 'AUTH_FAILED' });
  }

  return new AppError('Authentication service error', 500, {
    code: 'AUTH_SERVICE_ERROR',
    details: error.message,
  });
}
