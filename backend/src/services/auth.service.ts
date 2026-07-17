import type { Session, User } from '@supabase/supabase-js';
import { supabaseAdmin, supabaseAuth } from '../config/supabase.js';
import type { AuthResponse, AuthSession, AuthUser } from '../types/auth.js';
import type { LoginInput, SignupInput } from '../validators/auth.validator.js';
import { AppError } from '../utils/AppError.js';
import { mapSupabaseAuthError } from '../utils/mapSupabaseAuthError.js';

function toAuthUser(user: User): AuthUser {
  const metadata = user.user_metadata as Record<string, unknown> | undefined;
  const name =
    (typeof metadata?.full_name === 'string' && metadata.full_name) ||
    (typeof metadata?.name === 'string' && metadata.name) ||
    user.email?.split('@')[0] ||
    'User';

  return {
    id: user.id,
    email: user.email ?? '',
    name,
    createdAt: user.created_at,
  };
}

function toAuthSession(session: Session): AuthSession {
  return {
    accessToken: session.access_token,
    refreshToken: session.refresh_token,
    expiresAt: session.expires_at ?? 0,
  };
}

function buildAuthResponse(user: User, session: Session): AuthResponse {
  return {
    user: toAuthUser(user),
    session: toAuthSession(session),
  };
}

export async function signup(input: SignupInput): Promise<AuthResponse> {
  const { data, error } = await supabaseAuth.auth.signUp({
    email: input.email,
    password: input.password,
    options: {
      data: {
        full_name: input.name,
      },
    },
  });

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  if (!data.user) {
    throw new AppError('Failed to create account', 500, { code: 'SIGNUP_FAILED' });
  }

  // Email confirmation enabled — session may be null until confirmed
  if (!data.session) {
    return {
      user: toAuthUser(data.user),
      session: {
        accessToken: '',
        refreshToken: '',
        expiresAt: 0,
      },
    };
  }

  return buildAuthResponse(data.user, data.session);
}

export async function login(input: LoginInput): Promise<AuthResponse> {
  const { data, error } = await supabaseAuth.auth.signInWithPassword({
    email: input.email,
    password: input.password,
  });

  if (error) {
    throw mapSupabaseAuthError(error);
  }

  if (!data.user || !data.session) {
    throw new AppError('Login failed', 401, { code: 'LOGIN_FAILED' });
  }

  return buildAuthResponse(data.user, data.session);
}

export async function logout(userId: string): Promise<void> {
  const { error } = await supabaseAdmin.auth.admin.signOut(userId, 'global');

  if (error) {
    throw mapSupabaseAuthError(error);
  }
}

export function getCurrentUser(user: User): AuthUser {
  return toAuthUser(user);
}
