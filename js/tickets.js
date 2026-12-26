// ================= TIKET TERLIHAT (ROLE + FILTER) =================
function tiketTerlihat() {
  if (!currentUser) return tickets;

  const peran = currentUser.peran_global;
  let hasil = tickets;

  if (peran === 'agen') {
    hasil = tickets.filter(t => t.status === 'Terbuka' || String(t.assigned_to) === String(currentUser.id));
  } else if (peran === 'pengguna') {
    hasil = tickets.filter(t => t.requester_name === currentUser.name);
  }

  const fk = document.getElementById('filterKategori')?.value || '';
  if (fk) hasil = hasil.filter(t => t.category_name === fk);

  const fa = document.getElementById('filterAntrean')?.value || '';
  if (fa === 'saya') {
    hasil = hasil.filter(t => String(t.assigned_to) === String(currentUser.id));
  } else if (fa) {
    hasil = hasil.filter(t => t.status === fa);
  }

  return hasil;
}

// ================= URUTKAN ANTREAN =================
function urutkanAntrean() {
  const bobot = { 'Kritis': 4, 'Tinggi': 3, 'Sedang': 2, 'Rendah': 1 };
  const bobotStatus = { 'Terbuka': 4, 'Sedang Diproses': 3, 'Selesai': 2, 'Ditutup': 1 };

  tickets.sort((a, b) => {
    const s = (bobotStatus[b.status] || 0) - (bobotStatus[a.status] || 0);
    if (s !== 0) return s;
    return (bobot[b.priority] || 0) - (bobot[a.priority] || 0);
  });
}

// ================= HITUNG & ISI CHIP STATUS =================
function updateChipStatus(terlihat) {
  const list = Array.isArray(terlihat) ? terlihat : tiketTerlihat();

  const hitung = {
    semua: list.length,
    Terbuka: 0,
    'Sedang Diproses': 0,
    Selesai: 0,
    Ditutup: 0
  };

  list.forEach(t => {
    if (hitung[t.status] !== undefined) hitung[t.status]++;
  });

  const set = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  set('chipSemua', hitung.semua);
  set('chipBaru', hitung.Terbuka);
  set('chipProses', hitung['Sedang Diproses']);
  set('chipSelesai', hitung.Selesai);
  set('chipDitutup', hitung.Ditutup);
}

// ================= RENDER ANTREAN =================
function renderAntrean() {
  const query = (document.getElementById('searchInput')?.value || '').toLowerCase();
  const queryMobile = (document.getElementById('mSearchInput')?.value || '').toLowerCase();
  const q = (query || queryMobile || '').trim();

  const listEl = document.getElementById('queueList');
  if (!listEl) return;

  const terlihat = tiketTerlihat();

  // Isi angka chip status (sebelum filter pencarian teks)
  updateChipStatus(terlihat);

  const filtered = terlihat.filter(t =>
    !q ||
    (t.title || '').toLowerCase().includes(q) ||
    (t.ticket_code || '').toLowerCase().includes(q) ||
    (t.requester_name || '').toLowerCase().includes(q)
  );

  const badge = document.getElementById('openTicketCountBadge');
  if (badge) {
    const jumlahTerbuka = terlihat.filter(t => t.status === 'Terbuka').length;
    badge.textContent = `${jumlahTerbuka} Tiket Terbuka`;
  }

  if (filtered.length === 0) {
    listEl.innerHTML = `<div class="p-6 text-center text-xs text-slate-400">Tidak ada tiket sesuai filter. Klik "Tiket Baru" untuk membuat permintaan.</div>`;
    if (window.lucide) lucide.createIcons();
    return;
  }

  listEl.innerHTML = filtered.map((t, idx) => {
    const active = t.id === selectedTicketId;
    const style = gayaPrioritas(t.priority);
    const slaBar = warnaBarSla(t.priority);
    const badgeStatus = warnaBadgeStatus(t.status);

    return `
      <div onclick="pilihTiket('${t.id}')" class="p-4 cursor-pointer transition ${active ? 'bg-red-50/40 border-l-4 border-red-500' : 'hover:bg-slate-50'}">
        <div class="hidden md:grid grid-cols-12 gap-2 items-center">
          <div class="col-span-4 flex items-start gap-3">
            <span class="text-xs font-bold text-slate-500 mt-2 w-4">${idx + 1}</span>
            <div class="w-10 h-10 rounded-xl ${style.iconBg} text-white flex items-center justify-center shrink-0">
              <i data-lucide="${style.icon}" class="w-5 h-5"></i>
            </div>
            <div>
              <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded ${style.badge}">${t.priority}</span>
              <div class="text-xs font-bold text-slate-900 mt-1">${t.title}</div>
              <div class="text-[11px] text-slate-500">${t.ticket_code}</div>
            </div>
          </div>
          <div class="col-span-2">
            <div class="text-xs font-semibold text-slate-800 flex items-center gap-1">
              <i data-lucide="building-2" class="w-3.5 h-3.5 text-slate-500"></i> ${t.category_name}
            </div>
            <span class="inline-block mt-1 text-[10px] font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100">
              ${t.sub_category || 'Umum'}
            </span>
          </div>
          <div class="col-span-2">
            <div class="text-xs font-bold ${style.text}">${t.impact}</div>
            <div class="text-[11px] text-slate-500">${t.sla_text}</div>
            <div class="w-24 h-1.5 bg-slate-200 rounded-full mt-1 overflow-hidden">
              <div class="h-full ${slaBar} rounded-full" style="width: ${t.sla_progress || 50}%"></div>
            </div>
          </div>
          <div class="col-span-1">
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded ${badgeStatus}">${t.status}</span>
          </div>
          <div class="col-span-2 flex items-center gap-2">
            ${htmlAvatar(t.requester_avatar, 'w-7 h-7', 'w-3.5 h-3.5')}
            <div>
              <div class="text-xs font-bold text-slate-800 leading-tight">${t.requester_name}</div>
              <div class="text-[11px] text-slate-500">${t.requester_department}</div>
            </div>
          </div>
          <div class="col-span-1 text-right text-[11px] text-slate-500">${t.updated_label}</div>
        </div>

        <div class="md:hidden space-y-2">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-2">
              <div class="w-9 h-9 rounded-xl ${style.iconBg} text-white flex items-center justify-center">
                <i data-lucide="${style.icon}" class="w-4 h-4"></i>
              </div>
              <div>
                <span class="inline-block text-[10px] font-bold px-2 py-0.5 rounded ${style.badge}">${t.priority}</span>
                <div class="text-xs font-bold text-slate-900">${t.title}</div>
                <div class="text-[10px] text-slate-500">${t.ticket_code}</div>
              </div>
            </div>
            <span class="text-[10px] font-semibold px-2 py-0.5 rounded ${badgeStatus}">${t.status}</span>
          </div>
          <div class="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100">
            <span>${t.category_name} • ${t.sub_category || 'Umum'}</span>
            <span class="${style.text} font-semibold">${t.sla_text}</span>
          </div>
        </div>
      </div>
    `;
  }).join('');

  if (window.lucide) lucide.createIcons();
}

// ================= PILIH TIKET =================
function pilihTiket(id) {
  selectedTicketId = id;
  renderAntrean();
  renderPermintaanTerpilih();
}