import { createClient } from '@supabase/supabase-js';
import { env } from './env.js';

const clientOptions = {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
} as const;

/**
 * Public Supabase client — used for sign-up and sign-in flows.
 * Uses the anon key (safe for user-facing auth operations).
 */
export const supabaseAuth = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, clientOptions);

/**
 * Admin Supabase client — used for JWT verification, logout, and DB access.
 * Never expose the service role key to the frontend.
 */
export const supabaseAdmin = createClient(
  env.SUPABASE_URL,
  env.SUPABASE_SERVICE_ROLE_KEY,
  clientOptions,
);

/** @deprecated Use supabaseAdmin instead */
export const supabase = supabaseAdmin;
