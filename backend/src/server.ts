import app from './app.js';
import { env } from './config/env.js';
import { supabaseAdmin } from './config/supabase.js';

async function verifySupabaseConnection(): Promise<void> {
  const { error } = await supabaseAdmin.from('_health_check').select('*').limit(1);

  // Table may not exist yet in Phase 1 — only fail on auth/config errors
  if (error && !error.message.includes('does not exist')) {
    console.warn('Supabase connection warning:', error.message);
  }
}

async function startServer(): Promise<void> {
  await verifySupabaseConnection();

  app.listen(env.PORT, () => {
    console.log(`DaisyWallet API running on http://localhost:${env.PORT}`);
    console.log(`Environment: ${env.NODE_ENV}`);
    console.log(`Health check: http://localhost:${env.PORT}/api/health`);
  });
}

startServer().catch((err: unknown) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
