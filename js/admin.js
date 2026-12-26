// ================= GUARD ROLE =================
function bolehAksesAdmin() {
  const peran = (typeof currentUser !== 'undefined' && currentUser?.peran_global) || '';
  return peran === 'admin' || peran === 'manajer';
}

// ================= PANEL ADMIN INLINE =================
function bukaPanelAdmin(tab = 'pengguna') {
  if (!bolehAksesAdmin()) {
    alert('Akses ditolak. Menu ini hanya untuk Admin / Manajer TI.');
    return;
  }

  activeAdminTab = tab;
  const panel = document.getElementById('adminPanel');
  if (!panel) return;

  panel.classList.remove('hidden');
  updateTabAdminStyles();
  gantiTabPanel(tab);
  panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function tutupPanelAdmin() {
  const panel = document.getElementById('adminPanel');
  if (!panel) return;
  panel.classList.add('hidden');

  if (window.innerWidth < 1024) {
    const queueSection = document.querySelector('#queueList')?.closest('section');
    if (queueSection) queueSection.classList.remove('hidden');
  }
}

function updateTabAdminStyles() {
  const map = {
    pengguna: 'tabBtnPengguna',
    tiket: 'tabBtnTiket',
    beban: 'tabBtnBeban',
    laporan: 'tabBtnLaporan',
    pengaturan: 'tabBtnPengaturan'
  };
  Object.entries(map).forEach(([key, id]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.classList.toggle('admin-tab-active', key === activeAdminTab);
  });
}

function gantiTabPanel(tab) {
  if (!bolehAksesAdmin()) return;

  activeAdminTab = tab;
  updateTabAdminStyles();

  const pTabs = {
    pengguna: 'pTabPengguna',
    tiket: 'pTabTiket',
    beban: 'pTabBeban',
    laporan: 'pTabLaporan',
    pengaturan: 'pTabPengaturan'
  };
  Object.entries(pTabs).forEach(([key, id]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    btn.className = key === tab
      ? 'px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold bg-indigo-600 text-white'
      : 'px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200';
  });

  renderPanelAdmin(tab);
  muatDataAdmin();
}

function renderPanelAdmin(tab) {
  const title = document.getElementById('adminPanelTitle');
  const sub = document.getElementById('adminPanelSubtitle');
  const content = document.getElementById('adminPanelContent');
  if (!title || !sub || !content) return;

  if (tab === 'pengaturan') {
    title.textContent = 'Pengaturan';
    sub.textContent = 'Konfigurasi SLA, kategori, dan preferensi sistem.';
    content.innerHTML = `
      <div class="text-center py-10 sm:py-16">
        <div class="w-14 h-14 sm:w-16 sm:h-16 mx-auto rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3 sm:mb-4">
          <i data-lucide="construction" class="w-7 h-7 sm:w-8 sm:h-8"></i>
        </div>
        <h3 class="text-base sm:text-lg font-bold text-slate-900">Halaman Dalam Pengembangan</h3>
        <p class="text-xs sm:text-sm text-slate-500 mt-1 max-w-md mx-auto">
          Fitur pengaturan SLA per prioritas, kategori dinamis, dan branding akan tersedia pada versi berikutnya.
        </p>
      </div>`;
    if (window.lucide) lucide.createIcons();
    return;
  }

  if (tab === 'pengguna') {
    title.textContent = 'Manajemen Pengguna & Admin';
    sub.textContent = 'Kelola akun, peran, status aktif, dan PIN pengguna.';
    content.innerHTML = `
      <div class="flex justify-end mb-3">
        <button onclick="bukaFormPengguna()" class="bg-blue-700 hover:bg-blue-800 text-white text-[11px] sm:text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5">
          <i data-lucide="user-plus" class="w-3.5 h-3.5"></i> Tambah Pengguna
        </button>
      </div>
      <div id="adminStats" class="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-3 sm:mb-4"></div>
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
        <h3 class="text-xs sm:text-sm font-bold text-slate-900">Daftar Pengguna</h3>
        <input id="adminSearch" oninput="renderTabelPengguna()" type="text" placeholder="Cari nama / departemen / PIN..."
          class="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Pengguna</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Peran</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Departemen</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">PIN</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Status</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody id="adminUserTable" class="divide-y divide-slate-100"></tbody>
        </table>
      </div>
      <div class="mt-4 sm:mt-5 pt-3 sm:pt-4 border-t border-slate-100">
        <h3 class="text-xs sm:text-sm font-bold text-slate-900 mb-2 sm:mb-3">Log Aktivitas Admin</h3>
        <div id="adminLogList" class="space-y-2 text-xs max-h-48 overflow-y-auto"></div>
      </div>`;
    if (window.lucide) lucide.createIcons();
    return;
  }

  if (tab === 'tiket') {
    title.textContent = 'Manajemen Tiket';
    sub.textContent = 'Lihat semua tiket, filter status, dan pantau penugasan.';
    content.innerHTML = `
      <div class="flex flex-wrap items-center gap-2 mb-3 sm:mb-4">
        <input id="adminTiketSearch" oninput="renderTabelTiketAdmin()" type="text" placeholder="Cari kode / judul..."
          class="px-3 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500" />
        <select id="adminTiketStatus" onchange="renderTabelTiketAdmin()" class="px-3 py-1.5 text-xs border border-slate-200 rounded-lg">
          <option value="">Semua Status</option>
          <option>Terbuka</option>
          <option>Sedang Diproses</option>
          <option>Selesai</option>
          <option>Ditutup</option>
        </select>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Kode</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Judul</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Kategori</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Prioritas</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Status</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Petugas</th>
            </tr>
          </thead>
          <tbody id="adminTicketTable" class="divide-y divide-slate-100"></tbody>
        </table>
      </div>`;
    if (window.lucide) lucide.createIcons();
    return;
  }

  if (tab === 'beban') {
    title.textContent = 'Distribusi Beban Petugas TI';
    sub.textContent = 'Pantau jumlah tiket aktif per petugas dan seimbangkan penugasan.';
    content.innerHTML = `<div id="adminWorkloadList" class="space-y-2.5 sm:space-y-3"></div>`;
    if (window.lucide) lucide.createIcons();
    return;
  }

  if (tab === 'laporan') {
    title.textContent = 'Laporan & Riwayat';
    sub.textContent = 'Rekap SLA, kategori, dan seluruh tiket.';
    content.innerHTML = `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3 mb-3 sm:mb-4" id="adminReportSummary"></div>
      <div class="overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr class="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Kode</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Judul</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Pemohon</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Status</th>
              <th class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-bold">Dikirim</th>
            </tr>
          </thead>
          <tbody id="adminReportTable" class="divide-y divide-slate-100"></tbody>
        </table>
      </div>`;
    if (window.lucide) lucide.createIcons();
    return;
  }
}

async function muatDataAdmin() {
  if (!bolehAksesAdmin()) return;

  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    const { data: users } = await window.supabaseClient.from('pengguna').select('*').order('dibuat_pada', { ascending: false });
    const { data: logs } = await window.supabaseClient.from('log_admin').select('*').order('dibuat_pada', { ascending: false }).limit(20);
    daftarPengguna = users || [];
    logAdmin = logs || [];
  } else {
    daftarPengguna = (typeof DEMO_PENGGUNA !== 'undefined') ? [...DEMO_PENGGUNA] : [];
  }

  if (activeAdminTab === 'pengguna') {
    renderStatistikAdmin(); renderTabelPengguna(); renderLogAdmin();
  } else if (activeAdminTab === 'tiket') {
    renderTabelTiketAdmin();
  } else if (activeAdminTab === 'beban') {
    renderDistribusiBeban();
  } else if (activeAdminTab === 'laporan') {
    renderLaporanAdmin();
  }
  if (window.lucide) lucide.createIcons();
}

function renderStatistikAdmin() {
  const el = document.getElementById('adminStats');
  if (!el) return;
  const total = daftarPengguna.length;
  const aktif = daftarPengguna.filter(u => u.aktif).length;
  const admin = daftarPengguna.filter(u => u.peran_global === 'admin').length;
  const petugas = daftarPengguna.filter(u => u.peran_global === 'agen').length;

  el.innerHTML = `
    <div class="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3">
      <div class="text-[9px] sm:text-[10px] text-slate-500 uppercase font-bold">Total Pengguna</div>
      <div class="text-lg sm:text-xl font-extrabold text-slate-900">${total}</div>
    </div>
    <div class="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3">
      <div class="text-[9px] sm:text-[10px] text-slate-500 uppercase font-bold">Aktif</div>
      <div class="text-lg sm:text-xl font-extrabold text-emerald-600">${aktif}</div>
    </div>
    <div class="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3">
      <div class="text-[9px] sm:text-[10px] text-slate-500 uppercase font-bold">Admin</div>
      <div class="text-lg sm:text-xl font-extrabold text-indigo-600">${admin}</div>
    </div>
    <div class="bg-white rounded-xl border border-slate-200 p-2.5 sm:p-3">
      <div class="text-[9px] sm:text-[10px] text-slate-500 uppercase font-bold">Petugas TI</div>
      <div class="text-lg sm:text-xl font-extrabold text-blue-600">${petugas}</div>
    </div>`;
}

function renderTabelPengguna() {
  const tbody = document.getElementById('adminUserTable');
  if (!tbody) return;
  const q = (document.getElementById('adminSearch')?.value || '').toLowerCase();
  const filtered = daftarPengguna.filter(u =>
    (u.nama || '').toLowerCase().includes(q) ||
    (u.departemen || '').toLowerCase().includes(q) ||
    (u.pin || '').toLowerCase().includes(q)
  );
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-5 sm:py-6 text-center text-slate-400">Tidak ada pengguna ditemukan.</td></tr>`;
    return;
  }

  const badgePeran = (pg) => pg === 'admin' ? 'bg-indigo-100 text-indigo-700 border border-indigo-200'
    : pg === 'manajer' ? 'bg-purple-100 text-purple-700 border border-purple-200'
    : pg === 'agen' ? 'bg-blue-100 text-blue-700 border border-blue-200'
    : 'bg-slate-100 text-slate-600 border border-slate-200';
  const labelPeran = (pg) => pg === 'admin' ? 'Admin' : pg === 'manajer' ? 'Manajer TI' : pg === 'agen' ? 'Petugas TI' : 'Pengguna';

  tbody.innerHTML = filtered.map(u => `
    <tr class="hover:bg-slate-50/70">
      <td class="py-2.5 sm:py-3 px-2.5 sm:px-3">
        <div class="flex items-center gap-2">
          ${htmlAvatar(u.url_avatar, 'w-7 h-7 sm:w-8 sm:h-8', 'w-3.5 h-3.5 sm:w-4 sm:h-4')}
          <div>
            <div class="font-bold text-slate-900">${u.nama}</div>
            <div class="text-[10px] text-slate-500">${u.email || '-'}</div>
          </div>
        </div>
      </td>
      <td class="py-2.5 sm:py-3 px-2.5 sm:px-3">
        <span class="text-[10px] font-bold px-2 py-0.5 rounded ${badgePeran(u.peran_global)}">${labelPeran(u.peran_global)}</span>
        <div class="text-[10px] text-slate-500 mt-0.5">${u.peran || ''}</div>
      </td>
      <td class="py-2.5 sm:py-3 px-2.5 sm:px-3 text-slate-700">${u.departemen || '-'}</td>
      <td class="py-2.5 sm:py-3 px-2.5 sm:px-3 font-mono text-slate-700">${u.pin}</td>
      <td class="py-2.5 sm:py-3 px-2.5 sm:px-3">
        <span class="text-[10px] font-bold px-2 py-0.5 rounded ${u.aktif ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}">
          ${u.aktif ? 'Aktif' : 'Nonaktif'}
        </span>
      </td>
      <td class="py-2.5 sm:py-3 px-2.5 sm:px-3 text-right space-x-1">
        <button onclick="bukaFormPengguna('${u.id}')" title="Edit" class="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600">
          <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
        </button>
        <button onclick="toggleAktifPengguna('${u.id}')" title="${u.aktif ? 'Nonaktifkan' : 'Aktifkan'}" class="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 ${u.aktif ? 'text-orange-600' : 'text-emerald-600'}">
          <i data-lucide="${u.aktif ? 'user-x' : 'user-check'}" class="w-3.5 h-3.5"></i>
        </button>
        <button onclick="hapusPengguna('${u.id}')" title="Hapus" class="p-1.5 rounded-lg border border-slate-200 hover:bg-red-50 text-red-600">
          <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
        </button>
      </td>
    </tr>`).join('');
  if (window.lucide) lucide.createIcons();
}

function renderLogAdmin() {
  const el = document.getElementById('adminLogList');
  if (!el) return;
  if (logAdmin.length === 0) {
    el.innerHTML = `<div class="text-slate-400 text-center py-3">Belum ada aktivitas admin tercatat.</div>`;
    return;
  }
  el.innerHTML = logAdmin.map(l => `
    <div class="flex items-center justify-between border border-slate-100 rounded-lg p-2 sm:p-2.5">
      <div>
        <div class="font-semibold text-slate-800">${l.aksi}</div>
        <div class="text-[10px] text-slate-500">${l.nama_admin} • ${l.target || '-'}</div>
      </div>
      <span class="text-[10px] text-slate-400">${formatJam(l.dibuat_pada)}</span>
    </div>`).join('');
}

function renderTabelTiketAdmin() {
  const tbody = document.getElementById('adminTicketTable');
  if (!tbody) return;
  const q = (document.getElementById('adminTiketSearch')?.value || '').toLowerCase();
  const st = document.getElementById('adminTiketStatus')?.value || '';
  const filtered = tickets.filter(t =>
    (!q || t.title.toLowerCase().includes(q) || t.ticket_code.toLowerCase().includes(q)) &&
    (!st || t.status === st)
  );
  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="py-5 sm:py-6 text-center text-slate-400">Tidak ada tiket.</td></tr>`;
    return;
  }
  tbody.innerHTML = filtered.map(t => {
    const petugas = agents.find(a => String(a.id) === String(t.assigned_to));
    const style = gayaPrioritas(t.priority);
    return `
      <tr class="hover:bg-slate-50/70">
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3 font-mono text-slate-600">${t.ticket_code}</td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3 font-semibold text-slate-900">${t.title}</td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3 text-slate-600">${t.category_name}</td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3"><span class="text-[10px] font-bold px-2 py-0.5 rounded ${style.badge}">${t.priority}</span></td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3"><span class="text-[10px] font-semibold px-2 py-0.5 rounded ${warnaBadgeStatus(t.status)}">${t.status}</span></td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3 text-slate-600">${petugas ? petugas.nama : '-'}</td>
      </tr>`;
  }).join('');
  if (window.lucide) lucide.createIcons();
}

function renderDistribusiBeban() {
  const el = document.getElementById('adminWorkloadList');
  if (!el) return;
  if (agents.length === 0) {
    el.innerHTML = `<div class="text-sm text-slate-400 text-center py-6 sm:py-8">Belum ada Petugas TI.</div>`;
    return;
  }
  const kapasitas = 10;
  el.innerHTML = agents.map(a => {
    const aktif = tickets.filter(t => String(t.assigned_to) === String(a.id) && ['Terbuka', 'Sedang Diproses'].includes(t.status)).length;
    const selesai = tickets.filter(t => String(t.assigned_to) === String(a.id) && ['Selesai', 'Ditutup'].includes(t.status)).length;
    const persen = Math.min(100, Math.round((aktif / kapasitas) * 100));
    const warna = persen >= 80 ? 'bg-red-500' : persen >= 50 ? 'bg-amber-500' : 'bg-emerald-500';
    const label = persen >= 80 ? 'Overload' : persen >= 50 ? 'Sibuk' : 'Tersedia';
    return `
      <div class="border border-slate-200 rounded-xl p-2.5 sm:p-3">
        <div class="flex items-center justify-between mb-1.5">
          <div>
            <div class="text-xs sm:text-sm font-bold text-slate-900">${a.nama}</div>
            <div class="text-[10px] sm:text-[11px] text-slate-500">${a.peran || 'Petugas TI'}</div>
          </div>
          <span class="text-[10px] font-bold px-2 py-0.5 rounded ${persen >= 80 ? 'bg-red-50 text-red-600 border border-red-200' : persen >= 50 ? 'bg-amber-50 text-amber-600 border border-amber-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}">${label}</span>
        </div>
        <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full ${warna} rounded-full" style="width:${persen}%"></div>
        </div>
        <div class="flex justify-between text-[10px] text-slate-500 mt-1">
          <span>${aktif} aktif • ${selesai} selesai</span>
          <span>${persen}% kapasitas</span>
        </div>
      </div>`;
  }).join('');
}

function renderLaporanAdmin() {
  const sum = document.getElementById('adminReportSummary');
  const tbody = document.getElementById('adminReportTable');
  if (sum) {
    const total = tickets.length;
    const selesai = tickets.filter(t => ['Selesai', 'Ditutup'].includes(t.status)).length;
    const terbuka = tickets.filter(t => t.status === 'Terbuka').length;
    sum.innerHTML = `
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3">
        <div class="text-[9px] sm:text-[10px] uppercase font-bold text-slate-500">Total Tiket</div>
        <div class="text-lg sm:text-xl font-extrabold text-slate-900">${total}</div>
      </div>
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3">
        <div class="text-[9px] sm:text-[10px] uppercase font-bold text-slate-500">Terbuka</div>
        <div class="text-lg sm:text-xl font-extrabold text-red-600">${terbuka}</div>
      </div>
      <div class="bg-slate-50 border border-slate-200 rounded-xl p-2.5 sm:p-3">
        <div class="text-[9px] sm:text-[10px] uppercase font-bold text-slate-500">Selesai/Ditutup</div>
        <div class="text-lg sm:text-xl font-extrabold text-emerald-600">${selesai}</div>
      </div>`;
  }
  if (tbody) {
    if (tickets.length === 0) {
      tbody.innerHTML = `<tr><td colspan="5" class="py-5 sm:py-6 text-center text-slate-400">Belum ada data.</td></tr>`;
      return;
    }
    tbody.innerHTML = tickets.map(t => `
      <tr class="hover:bg-slate-50/70">
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3 font-mono text-slate-600">${t.ticket_code}</td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3 font-semibold text-slate-900">${t.title}</td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3 text-slate-600">${t.requester_name}</td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3"><span class="text-[10px] font-semibold px-2 py-0.5 rounded ${warnaBadgeStatus(t.status)}">${t.status}</span></td>
        <td class="py-2 sm:py-2.5 px-2.5 sm:px-3 text-slate-500">${t.submitted_label}</td>
      </tr>`).join('');
  }
  if (window.lucide) lucide.createIcons();
}