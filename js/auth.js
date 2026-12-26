// ================= LOGIN PIN =================
document.addEventListener('DOMContentLoaded', () => {
  const pinForm = document.getElementById('pinForm');
  if (pinForm) pinForm.addEventListener('submit', tanganiLoginPin);
});

async function tanganiLoginPin(e) {
  e.preventDefault();
  const pin = document.getElementById('pinInput').value.trim();
  const errorEl = document.getElementById('pinError');
  let user = null;

  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    const { data, error } = await window.supabaseClient.rpc('login_dengan_pin', { p_pin: pin });
    if (!error && data && data.length > 0) {
      const u = data[0];
      user = {
        id: u.id,
        name: u.nama,
        department: u.departemen,
        avatar_url: u.url_avatar,
        peran_global: u.peran_global || 'pengguna',
        email: u.email
      };
    }
  } else {
    const demo = (typeof DEMO_USERS !== 'undefined') ? DEMO_USERS[pin] : null;
    if (demo) user = { ...demo };
  }

  if (!user) {
    if (errorEl) errorEl.classList.remove('hidden');
    return;
  }
  if (errorEl) errorEl.classList.add('hidden');

  currentUser = user;
  terapkanInfoUserKeUI(user);

  const loginOverlay = document.getElementById('loginOverlay');
  const appContainer = document.getElementById('appContainer');
  if (loginOverlay) loginOverlay.classList.add('hidden');
  if (appContainer) appContainer.classList.remove('hidden');

  const isAdmin = user.peran_global === 'admin' || user.peran_global === 'manajer';
  const tabsBar = document.getElementById('adminTabsBar');
  if (tabsBar) {
    if (isAdmin) tabsBar.classList.remove('hidden');
    else tabsBar.classList.add('hidden');
  }
  if (!isAdmin) {
    const panel = document.getElementById('adminPanel');
    if (panel) panel.classList.add('hidden');
  }

  await inisialisasiDasbor();
}

function logout() {
  currentUser = null;
  location.reload();
}

// ================= ISI INISIAL & INFO USER =================
function hitungInisial(nama) {
  if (!nama) return 'AU';
  return nama
    .split(' ')
    .filter(Boolean)
    .map(s => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'AU';
}

function labelPeranGlobal(pg) {
  if (pg === 'admin') return 'Administrator';
  if (pg === 'manajer') return 'Manajer TI';
  if (pg === 'agen') return 'Petugas TI';
  return 'Pengguna';
}

function terapkanInfoUserKeUI(user) {
  if (!user) return;
  const inisial = hitungInisial(user.name);
  const roleLabel = labelPeranGlobal(user.peran_global);

  const elDesktop = document.getElementById('userInitialDesktop');
  if (elDesktop) {
    elDesktop.textContent = inisial;
    elDesktop.title = `${user.name} • ${roleLabel}`;
  }
  const elMobile = document.getElementById('mUserInitial');
  if (elMobile) elMobile.textContent = inisial;

  const userNameLabel = document.getElementById('userNameLabel');
  if (userNameLabel) userNameLabel.textContent = user.name;

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };
  set('mUserMenuInitial', inisial);
  set('mUserMenuName', user.name || 'Pengguna');
  set('mUserMenuRole', roleLabel);
  set('mUserMenuDept', user.department || '-');
  set('mUserMenuEmail', user.email || '-');
  set('mUserMenuPeranGlobal', roleLabel);

  document.body.classList.toggle(
    'is-admin',
    ['admin', 'manajer'].includes(user.peran_global)
  );
}

// ================= DASBOR =================
async function inisialisasiDasbor() {
  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    const { data: dbTickets } = await window.supabaseClient
      .from('tiket').select('*').order('dikirim_pada', { ascending: false });
    const { data: dbActivities } = await window.supabaseClient
      .from('aktivitas').select('*').order('dibuat_pada', { ascending: false }).limit(5);
    const { data: dbUsers } = await window.supabaseClient
      .from('pengguna').select('*').eq('peran_global', 'agen');

    agents = (dbUsers && dbUsers.length > 0)
      ? dbUsers.map(u => ({ id: u.id, nama: u.nama, peran: u.peran }))
      : (typeof DEMO_AGENTS !== 'undefined' ? DEMO_AGENTS : []);

    tickets = (dbTickets && dbTickets.length > 0)
      ? dbTickets.map(t => ({
          id: t.id,
          ticket_code: t.kode_tiket,
          title: t.judul,
          priority: t.prioritas,
          category_name: t.nama_kategori,
          sub_category: t.sub_kategori,
          impact: t.dampak,
          sla_text: t.teks_sla,
          sla_progress: getSlaProgress(t.prioritas),
          status: t.status,
          requester_name: t.nama_pemohon,
          requester_department: t.departemen_pemohon,
          requester_avatar: t.avatar_pemohon,
          updated_label: 'Baru saja',
          issue_summary: t.ringkasan_masalah,
          preferred_contact: t.kontak_pilihan,
          completeness: t.kelengkapan,
          submitted_label: formatTanggal(t.dikirim_pada),
          assigned_to: t.ditugaskan_ke || null
        }))
      : (typeof DEMO_TICKETS !== 'undefined' ? DEMO_TICKETS : []);

    activities = (dbActivities && dbActivities.length > 0)
      ? dbActivities.map(a => ({
          icon_type: a.jenis_ikon,
          action_title: a.judul_aksi,
          action_subtitle: a.subjudul_aksi,
          time_label: formatJam(a.dibuat_pada)
        }))
      : (typeof DEMO_ACTIVITIES !== 'undefined' ? DEMO_ACTIVITIES : []);
  } else {
    agents = (typeof DEMO_AGENTS !== 'undefined') ? [...DEMO_AGENTS] : [];
    tickets = (typeof DEMO_TICKETS !== 'undefined') ? [...DEMO_TICKETS] : [];
    activities = (typeof DEMO_ACTIVITIES !== 'undefined') ? [...DEMO_ACTIVITIES] : [];
  }

  urutkanAntrean();
  const terlihat = tiketTerlihat();
  selectedTicketId = terlihat[0]?.id || null;

  renderAntrean();
  renderPermintaanTerpilih();
  renderAktivitasTerbaru();
  renderDistribusiKategori();
  if (window.lucide) lucide.createIcons();
}