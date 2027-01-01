// STAGING ONLY: no live backend is connected. A publishable/anon key is public, never a service key.
// Before enabling: deploy the SQL migration/Edge Function, configure Auth URLs/SMTP/MFA,
// review privacy & security, test isolation/quotas, and build a verified production release.
window.PORTAL_CONFIG = Object.freeze({
  mode: 'demo', // 'demo' or 'connected-staging'
  supabaseUrl: '',
  supabaseAnonKey: '',
  uploadsEnabled: false,
  paymentsEnabled: false
});
