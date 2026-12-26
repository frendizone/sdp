// ================= PERMINTAAN TERPILIH =================
function renderPermintaanTerpilih() {
  const ticket = tickets.find(t => t.id === selectedTicketId) || tiketTerlihat()[0];
  const badge = document.getElementById('selectedStatusBadge');
  const titleEl = document.getElementById('selectedTitle');
  const codeEl = document.getElementById('selectedCode');

  if (!ticket) {
    if (titleEl) titleEl.textContent = 'Belum ada tiket';
    if (codeEl) codeEl.textContent = '-';
    if (badge) {
      badge.textContent = '-';
      badge.className = 'text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200';
    }
    const container = document.getElementById('selectedDetailsContainer');
    if (container) container.innerHTML = `<div class="text-center text-xs text-slate-400 py-6">Belum ada permintaan terpilih.</div>`;
    const btnStatus = document.getElementById('btnUpdateStatus');
    const btnAssign = document.getElementById('btnAssignTicket');
    if (btnStatus) btnStatus.disabled = true;
    if (btnAssign) btnAssign.disabled = true;
    return;
  }

  if (titleEl) titleEl.textContent = ticket.title;
  if (codeEl) codeEl.textContent = ticket.ticket_code;
  if (badge) {
    badge.textContent = ticket.status;
    badge.className = `text-[10px] sm:text-[11px] font-bold px-2 py-0.5 rounded ${warnaBadgeStatus(ticket.status)}`;
  }

  const cacheList = lampiranCache[ticket.id] || ticket.lampiran || [];
  const elCount = document.getElementById('lampiranCount');
  if (elCount) elCount.textContent = `(${cacheList.length})`;

  const peran = currentUser?.peran_global || 'pengguna';
  const bolehAssign = (peran === 'admin' || peran === 'manajer');
  const bolehProses = (peran === 'admin' || peran === 'manajer' || (peran === 'agen' && String(ticket.assigned_to) === String(currentUser.id)));
  const bolehTutup = (peran === 'admin' || peran === 'manajer' || (peran === 'agen' && String(ticket.assigned_to) === String(currentUser.id)));

  const btnStatus = document.getElementById('btnUpdateStatus');
  const lblStatus = document.getElementById('btnUpdateStatusLabel');
  const btnAssign = document.getElementById('btnAssignTicket');
  const lblAssign = document.getElementById('btnAssignLabel');
  const info = document.getElementById('assignInfo');

  if (ticket.status === 'Ditutup') {
    if (btnStatus) {
      btnStatus.disabled = true;
      btnStatus.classList.add('opacity-50', 'cursor-not-allowed');
    }
    if (lblStatus) lblStatus.textContent = 'Tiket Ditutup';
    if (btnAssign) {
      btnAssign.disabled = true;
      btnAssign.classList.add('opacity-50', 'cursor-not-allowed');
    }
    if (lblAssign) lblAssign.textContent = 'Tidak Dapat Ditugaskan';
    if (info) info.textContent = 'Tiket sudah ditutup.';
  } else {
    let izinStatus = false;
    if (ticket.status === 'Terbuka') izinStatus = bolehAssign || bolehProses;
    if (ticket.status === 'Sedang Diproses') izinStatus = bolehProses;
    if (ticket.status === 'Selesai') izinStatus = bolehTutup;

    if (btnStatus) {
      btnStatus.disabled = !izinStatus;
      btnStatus.classList.toggle('opacity-50', !izinStatus);
      btnStatus.classList.toggle('cursor-not-allowed', !izinStatus);
    }
    if (lblStatus) lblStatus.textContent = nextStatusLabel(ticket.status);

    const izinAssign = bolehAssign && ticket.status === 'Terbuka' && !ticket.assigned_to;
    if (btnAssign) {
      btnAssign.disabled = !izinAssign;
      btnAssign.classList.toggle('opacity-50', !izinAssign);
      btnAssign.classList.toggle('cursor-not-allowed', !izinAssign);
    }
    if (lblAssign) lblAssign.textContent = ticket.assigned_to ? 'Sudah Ditugaskan' : 'Tugaskan Petugas TI';

    const petugas = agents.find(a => String(a.id) === String(ticket.assigned_to));
    if (info) {
      if (!bolehAssign && peran === 'agen') info.textContent = 'Hanya Manajer TI/Admin yang dapat menugaskan tiket.';
      else if (ticket.assigned_to && petugas) info.textContent = `Ditugaskan ke ${petugas.nama}.`;
      else if (!izinAssign && ticket.assigned_to) info.textContent = 'Tiket sudah memiliki petugas.';
      else if (ticket.status !== 'Terbuka') info.textContent = 'Penugasan hanya untuk tiket berstatus Terbuka.';
      else if (agents.length === 0) info.textContent = 'Belum ada Petugas TI. Tambahkan di Manajemen Pengguna.';
      else info.textContent = 'Tugaskan petugas sebelum memproses tiket.';
    }
  }

  renderKontenTabTiket(ticket);
  if (window.lucide) lucide.createIcons();
}

// ================= TAB TIKET =================
function gantiTabTiket(tab) {
  activeTicketTab = tab;
  const map = {
    detail: 'tabDetail',
    aktivitas: 'tabAktivitas',
    lampiran: 'tabLampiran',
    catatan: 'tabCatatan'
  };
  Object.entries(map).forEach(([key, id]) => {
    const btn = document.getElementById(id);
    if (!btn) return;
    if (key === tab) btn.className = 'pb-2 tab-active whitespace-nowrap';
    else btn.className = 'pb-2 text-slate-500 hover:text-slate-700 whitespace-nowrap';
  });
  const ticket = tickets.find(t => t.id === selectedTicketId) || tiketTerlihat()[0];
  if (ticket) renderKontenTabTiket(ticket);
  if (window.lucide) lucide.createIcons();
}

async function renderKontenTabTiket(ticket) {
  const container = document.getElementById('selectedDetailsContainer');
  if (!container) return;

  if (activeTicketTab === 'detail') {
    renderTabDetail(ticket);
    return;
  }

  if (activeTicketTab === 'aktivitas') {
    await muatAktivitasTiket(ticket.id, true);
    const timeline = susunTimelineTiket(ticket);
    container.innerHTML = timeline.length === 0
      ? `<div class="text-center text-xs text-slate-400 py-6">Belum ada aktivitas untuk tiket ini.</div>`
      : timeline.map(item => `
        <div class="flex items-start gap-2.5 border-b border-slate-100 pb-2">
          <div class="w-6 h-6 rounded-full ${item.color} flex items-center justify-center shrink-0">
            <i data-lucide="${item.icon}" class="w-3 h-3"></i>
          </div>
          <div class="flex-1">
            <div class="font-semibold text-slate-800">${item.title}</div>
            <div class="text-[10px] text-slate-500">${item.subtitle}</div>
          </div>
          <span class="text-[10px] text-slate-400 whitespace-nowrap">${item.time}</span>
        </div>`).join('');
    if (window.lucide) lucide.createIcons();
    return;
  }

  if (activeTicketTab === 'lampiran') {
    await muatLampiranTiket(ticket.id, true);
    const list = lampiranCache[ticket.id] || ticket.lampiran || [];

    const elCount = document.getElementById('lampiranCount');
    if (elCount) elCount.textContent = `(${list.length})`;

    container.innerHTML = `
      <div class="space-y-3">
        ${list.length === 0
          ? `<div class="text-center text-xs text-slate-400 py-4">Belum ada lampiran.</div>`
          : `<div class="grid grid-cols-2 gap-2">
              ${list.map(l => `
                <a href="${l.url_file}" target="_blank" class="block rounded-xl overflow-hidden border border-slate-200 hover:border-blue-400 transition group">
                  <img src="${l.url_file}" alt="${l.nama_file}" class="w-full h-24 object-cover bg-slate-100" />
                  <div class="p-1.5 text-[10px] text-slate-600 truncate group-hover:text-blue-700">${l.nama_file}</div>
                </a>`).join('')}
            </div>`}
        <div class="pt-2 border-t border-slate-100">
          <label class="block text-[10px] font-semibold text-slate-600 mb-1">Tambah Lampiran Foto</label>
          <input type="file" id="uploadLampiranInput" accept="image/*" multiple onchange="unggahLampiranTiket('${ticket.id}')"
            class="w-full text-[11px] text-slate-600 border border-slate-200 rounded-lg p-1.5 file:mr-2 file:py-1 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-blue-50 file:text-blue-700" />
        </div>
      </div>`;
    return;
  }

  if (activeTicketTab === 'catatan') {
    await muatCatatanTiket(ticket.id, true);
    const list = catatanCache[ticket.id] || [];
    container.innerHTML = `
      <div class="space-y-3">
        ${list.length === 0
          ? `<div class="text-center text-xs text-slate-400 py-4">Belum ada catatan.</div>`
          : list.map(c => `
            <div class="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
              <div class="flex justify-between text-[10px] text-slate-500 mb-1">
                <span class="font-bold text-slate-700">${c.nama_penulis}</span>
                <span>${formatJam(c.dibuat_pada)}</span>
              </div>
              <div class="text-slate-700">${c.isi}</div>
            </div>`).join('')}
        <div class="pt-2 border-t border-slate-100">
          <textarea id="inputCatatanBaru" rows="2" placeholder="Tulis catatan..."
            class="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-600"></textarea>
          <button onclick="simpanCatatanTiket('${ticket.id}')" class="mt-1.5 bg-blue-700 hover:bg-blue-800 text-white text-[11px] font-semibold px-3 py-1.5 rounded-lg">
            Simpan Catatan
          </button>
        </div>
      </div>`;
  }
}

// ================= TIMELINE SIKLUS TIKET =================
function susunTimelineTiket(ticket) {
  const items = [];

  items.push({
    title: 'Tiket dibuat',
    subtitle: `${ticket.requester_name || 'Pemohon'} mengirimkan permintaan`,
    time: ticket.submitted_label || '-',
    icon: 'plus-circle',
    color: 'bg-blue-100 text-blue-700'
  });

  const aktivitasList = aktivitasTiketCache[ticket.id] || [];
  aktivitasList.forEach(a => {
    items.push({
      title: a.action_title,
      subtitle: a.action_subtitle,
      time: a.time_label || '-',
      icon: 'activity',
      color: 'bg-indigo-100 text-indigo-700'
    });
  });

  if (ticket.status === 'Sedang Diproses') {
    items.push({
      title: 'Sedang Diproses',
      subtitle: 'Tiket sedang dikerjakan',
      time: ticket.updated_label || '-',
      icon: 'loader',
      color: 'bg-amber-100 text-amber-700'
    });
  } else if (ticket.status === 'Selesai') {
    items.push({
      title: 'Selesai',
      subtitle: 'Pekerjaan dinyatakan selesai',
      time: ticket.updated_label || '-',
      icon: 'check-circle-2',
      color: 'bg-emerald-100 text-emerald-700'
    });
  } else if (ticket.status === 'Ditutup') {
    items.push({
      title: 'Ditutup',
      subtitle: 'Tiket ditutup',
      time: ticket.updated_label || '-',
      icon: 'lock',
      color: 'bg-slate-200 text-slate-700'
    });
  }

  return items;
}

// ================= TAB DETAIL =================
function renderTabDetail(ticket) {
  const container = document.getElementById('selectedDetailsContainer');
  if (!container) return;

  const style = gayaPrioritas(ticket.priority);
  const petugas = agents.find(a => String(a.id) === String(ticket.assigned_to));

  container.innerHTML = `
    <div class="flex items-center justify-between py-1">
      <span class="text-slate-500 flex items-center gap-2"><i data-lucide="user" class="w-4 h-4"></i> Pemohon</span>
      <div class="flex items-center gap-2 font-bold text-slate-800">
        ${htmlAvatar(ticket.requester_avatar, 'w-6 h-6', 'w-3 h-3')}
        <span>${ticket.requester_name}</span>
      </div>
    </div>
    <div class="flex items-center justify-between py-1">
      <span class="text-slate-500 flex items-center gap-2"><i data-lucide="users" class="w-4 h-4"></i> Departemen</span>
      <span class="font-semibold text-slate-800 flex items-center gap-1.5">
        <i data-lucide="building-2" class="w-4 h-4 text-slate-500"></i> ${ticket.requester_department}
      </span>
    </div>
    <div class="flex items-center justify-between py-1">
      <span class="text-slate-500 flex items-center gap-2"><i data-lucide="tag" class="w-4 h-4"></i> Kategori</span>
      <span class="font-semibold text-slate-800">${ticket.category_name} &gt; ${ticket.sub_category || 'Umum'}</span>
    </div>
    <div class="flex items-start justify-between py-1 gap-3">
      <span class="text-slate-500 flex items-center gap-2 shrink-0"><i data-lucide="file-text" class="w-4 h-4"></i> Ringkasan Masalah</span>
      <p class="text-slate-700 font-medium leading-relaxed text-right">${ticket.issue_summary || '-'}</p>
    </div>
    <div class="flex items-center justify-between py-1">
      <span class="text-slate-500 flex items-center gap-2"><i data-lucide="flag" class="w-4 h-4"></i> Prioritas</span>
      <span class="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded ${style.badge}">
        <i data-lucide="shield-alert" class="w-3 h-3"></i> ${ticket.priority}
      </span>
    </div>
    <div class="flex items-center justify-between py-1">
      <span class="text-slate-500 flex items-center gap-2"><i data-lucide="message-square" class="w-4 h-4"></i> Kontak Pilihan</span>
      <span class="font-semibold text-slate-800 flex items-center gap-1.5">
        <i data-lucide="mail" class="w-3.5 h-3.5"></i> ${ticket.preferred_contact || 'Email'}
      </span>
    </div>
    <div class="flex items-center justify-between py-1 border-t border-slate-100 pt-2">
      <span class="text-slate-500 flex items-center gap-2"><i data-lucide="clock" class="w-4 h-4"></i> Dikirim</span>
      <span class="font-semibold text-slate-800">${ticket.submitted_label || '-'}</span>
    </div>
    ${petugas ? `
    <div class="flex items-center justify-between py-1 border-t border-slate-100 pt-2">
      <span class="text-slate-500 flex items-center gap-2"><i data-lucide="wrench" class="w-4 h-4"></i> Petugas</span>
      <span class="font-semibold text-slate-800">${petugas.nama}${petugas.peran ? ' (' + petugas.peran + ')' : ''}</span>
    </div>` : ''}
  `;
  if (window.lucide) lucide.createIcons();
}

// ================= CACHE & LOADERS =================
async function muatAktivitasTiket(ticketId, force = false) {
  if (!force && aktivitasTiketCache[ticketId]) return;
  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    const { data } = await window.supabaseClient
      .from('aktivitas')
      .select('*')
      .eq('id_tiket', ticketId)
      .order('dibuat_pada', { ascending: true });
    aktivitasTiketCache[ticketId] = (data || []).map(d => ({
      action_title: d.judul_aksi,
      action_subtitle: d.subjudul_aksi,
      time_label: formatJam(d.dibuat_pada)
    }));
  } else {
    aktivitasTiketCache[ticketId] = aktivitasTiketCache[ticketId] || [];
  }
}

async function muatLampiranTiket(ticketId, force = false) {
  if (!force && lampiranCache[ticketId]) return;
  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    const { data, error } = await window.supabaseClient
      .from('lampiran')
      .select('*')
      .eq('id_tiket', ticketId)
      .order('dibuat_pada', { ascending: false });
    if (error) console.warn('Gagal memuat lampiran:', error.message);
    lampiranCache[ticketId] = data || [];
  } else {
    lampiranCache[ticketId] = lampiranCache[ticketId] || [];
  }
}

async function muatCatatanTiket(ticketId, force = false) {
  if (!force && catatanCache[ticketId]) return;
  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    const { data, error } = await window.supabaseClient
      .from('catatan')
      .select('*')
      .eq('id_tiket', ticketId)
      .order('dibuat_pada', { ascending: false });
    if (error) console.warn('Gagal memuat catatan:', error.message);
    catatanCache[ticketId] = data || [];
  } else {
    catatanCache[ticketId] = catatanCache[ticketId] || [];
  }
}

async function unggahLampiranTiket(ticketId) {
  const input = document.getElementById('uploadLampiranInput');
  if (!input || !input.files.length) return;
  const files = Array.from(input.files);

  for (const file of files) {
    if (!file.type.startsWith('image/')) {
      alert(`File "${file.name}" bukan gambar.`);
      continue;
    }

    if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
      const path = `${ticketId}/${Date.now()}-${file.name}`;
      const { error: errUpload } = await window.supabaseClient.storage
        .from('lampiran-tiket')
        .upload(path, file);

      if (errUpload) {
        if (/bucket not found/i.test(errUpload.message)) {
          alert('Gagal upload: bucket "lampiran-tiket" belum dibuat di Supabase Storage.');
        } else {
          alert('Gagal upload: ' + errUpload.message);
        }
        continue;
      }

      const { data: urlData } = window.supabaseClient.storage
        .from('lampiran-tiket')
        .getPublicUrl(path);

      const { error: errLampiran } = await window.supabaseClient
        .from('lampiran')
        .insert({
          id_tiket: ticketId,
          nama_file: file.name,
          url_file: urlData.publicUrl,
          ukuran_file: Number.isFinite(file.size) ? file.size : null,
          diunggah_oleh: isUuidValid(currentUser?.id) ? currentUser.id : null
        });

      if (errLampiran) console.error('Gagal simpan metadata lampiran:', errLampiran);
    } else {
      const url = URL.createObjectURL(file);
      lampiranCache[ticketId] = lampiranCache[ticketId] || [];
      lampiranCache[ticketId].unshift({
        id: 'l' + Date.now(),
        nama_file: file.name,
        url_file: url
      });
    }
  }

  delete lampiranCache[ticketId];
  await muatLampiranTiket(ticketId, true);
  catatAktivitasTiket(ticketId, 'Lampiran ditambahkan', `${files.length} foto diunggah oleh ${currentUser?.name || 'Petugas'}`);

  const ticket = tickets.find(t => t.id === ticketId);
  if (ticket) renderPermintaanTerpilih();
  renderAktivitasTerbaru();
}

async function simpanCatatanTiket(ticketId) {
  const input = document.getElementById('inputCatatanBaru');
  const isi = input?.value.trim();
  if (!isi) return;

  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    await window.supabaseClient.from('catatan').insert({
      id_tiket: ticketId,
      id_penulis: isUuidValid(currentUser?.id) ? currentUser.id : null,
      nama_penulis: currentUser?.name || 'Petugas',
      isi
    });
  } else {
    catatanCache[ticketId] = catatanCache[ticketId] || [];
    catatanCache[ticketId].unshift({
      id: 'c' + Date.now(),
      nama_penulis: currentUser?.name || 'Petugas',
      isi,
      dibuat_pada: new Date().toISOString()
    });
  }

  delete catatanCache[ticketId];
  await muatCatatanTiket(ticketId, true);
  catatAktivitasTiket(ticketId, 'Catatan ditambahkan', `oleh ${currentUser?.name || 'Petugas'}`);
  const ticket = tickets.find(t => t.id === ticketId);
  if (ticket) renderPermintaanTerpilih();
  renderAktivitasTerbaru();
}

function nextStatusLabel(status) {
  if (status === 'Terbuka') return 'Proses Tiket';
  if (status === 'Sedang Diproses') return 'Tandai Selesai';
  if (status === 'Selesai') return 'Tutup Tiket';
  return 'Tiket Ditutup';
}