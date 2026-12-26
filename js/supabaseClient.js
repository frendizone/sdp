// ============================================================
// SUPABASE CLIENT CONFIGURATION
// ============================================================
// GANTI DENGAN KREDENSIAL SUPABASE ANDA
const SUPABASE_URL = 'https://qfqkiwvyumdrozionwzz.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_sxIC8Q70fa5GeZhHUWiOMQ_uMxhKHqK';

// Fungsi global agar bisa dipanggil dari app.js
window.isSupabaseConfigured = function () {
  return (
    typeof SUPABASE_URL === 'string' &&
    SUPABASE_URL.startsWith('https://') &&
    SUPABASE_URL.includes('.supabase.co') &&
    !SUPABASE_URL.includes('YOUR_PROJECT_ID') &&
    typeof SUPABASE_ANON_KEY === 'string' &&
    SUPABASE_ANON_KEY.length > 20
  );
};

// Inisialisasi client hanya jika library supabase tersedia
window.supabaseClient = null;
if (typeof supabase !== 'undefined') {
  try {
    window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  } catch (err) {
    console.warn('Supabase init skipped:', err.message);
  }
}

// Fallback agar tidak error jika supabaseClient belum siap
if (!window.supabaseClient) {
  window.supabaseClient = {
    rpc: async () => ({ data: null, error: new Error('Supabase not configured') }),
    from: () => ({
      select: () => ({ order: () => ({ limit: async () => ({ data: null, error: null }) }) }),
      insert: async () => ({ error: new Error('Supabase not configured') }),
      update: () => ({ eq: async () => ({ error: new Error('Supabase not configured') }) })
    })
  };
}