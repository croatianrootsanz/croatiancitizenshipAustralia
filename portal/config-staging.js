// Dedicated synthetic backend. Only the intentionally public Supabase publishable key is used.
const localStaging = ['127.0.0.1','localhost'].includes(location.hostname);
const hostedStaging = location.origin === 'https://croatianrootsanz.github.io' && location.pathname === '/croatiancitizenshipAustralia/portal/staging.html';
window.PORTAL_CONFIG = Object.freeze({
  mode: localStaging || hostedStaging ? 'connected-staging' : 'blocked',
  supabaseUrl: 'https://dekgacltudpescvytbba.supabase.co',
  supabaseAnonKey: 'sb_publishable_R-1HveBo9Rmgjnrj_LAoDw_zJTfpnej',
  uploadsEnabled: false,
  paymentsEnabled: false,
  publicSignups: false,
  googleEnabled: false,
  persistSession: localStaging,
  recoveryEnabled: localStaging
});
