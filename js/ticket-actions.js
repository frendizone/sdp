// ================= STATE =================
let lampiranBaruFiles = [];
let __prosesSimpanTiket = false;

// ================= HELPER =================
function isUuidValid(v) {
  return typeof v === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
}

function catatAktivitasTiket(ticketId, judul, subjudul) {
  if (!aktivitasTiketCache[ticketId]) aktivitasTiketCache[ticketId] = [];
  aktivitasTiketCache[ticketId].push({
    action_title: judul,
    action_subtitle: subjudul,
    time_label: formatJam(new Date().toISOString())
  });
}

// ================= PROGRESS BAR =================
function setProgressTiket(visible, percent = 0, label = '') {
  const wrap = document.getElementById('ntProgressWrap');
  const bar = document.getElementById('ntProgressBar');
  const pct = document.getElementById('ntProgressPercent');
  const lbl = document.getElementById('ntProgressLabel');
  if (!wrap || !bar) return;

  if (visible) wrap.classList.remove('hidden');
  else wrap.classList.add('hidden');

  const p = Math.max(0, Math.min(100, Math.round(percent)));
  bar.style.width = p + '%';
  if (pct) pct.textContent = p + '%';
  if (lbl && label) lbl.textContent = label;
}

function setFormTiketDisabled(disabled) {
  const form = document.getElementById('newTicketForm');
  if (!form) return;

  form.querySelectorAll('input, textarea, select').forEach(el => { el.disabled = disabled; });
  form.querySelectorAll('button').forEach(el => {
    const onclickAttr = el.getAttribute('onclick') || '';
    if (onclickAttr.includes('tutupModalTiketBaru')) return;
    el.disabled = disabled;
  });

  const modal = document.getElementById('newTicketModal');
  if (modal) {
    modal.querySelectorAll('button[onclick*="tutupModalTiketBaru"]').forEach(b => {
      b.disabled = disabled;
      b.classList.toggle('opacity-50', disabled);
      b.classList.toggle('cursor-not-allowed', disabled);
    });
  }
}

// ================= LAMPIRAN BARU =================
function tampilkanLampiranBaru() {
  const input = document.getElementById('ntAttachment');
  const list = document.getElementById('ntAttachmentList');
  if (!input || !list) return;

  lampiranBaruFiles = Array.from(input.files || []);
  if (lampiranBaruFiles.length === 0) { list.innerHTML = ''; return; }

  list.innerHTML = lampiranBaruFiles.map((f, idx) => `
    <div class="nt-attach-item">
      <div class="nt-attach-name">
        <i data-lucide="image" class="w-3.5 h-3.5 text-slate-400"></i>
        <span>${f.name} <span class="text-slate-400">(${Math.max(1, Math.round(f.size / 1024))} KB)</span></span>
      </div>
      <button type="button" class="nt-attach-remove" onclick="hapusLampiranBaru(${idx})" aria-label="Hapus">
        <i data-lucide="x"></i>
      </button>
    </div>
  `).join('');
  if (window.lucide) lucide.createIcons();
}

function hapusLampiranBaru(idx) {
  lampiranBaruFiles.splice(idx, 1);
  const input = document.getElementById('ntAttachment');
  const list = document.getElementById('ntAttachmentList');

  if (input && typeof DataTransfer !== 'undefined') {
    const dt = new DataTransfer();
    lampiranBaruFiles.forEach(f => dt.items.add(f));
    input.files = dt.files;
  }

  if (!list) return;
  if (lampiranBaruFiles.length === 0) { list.innerHTML = ''; return; }

  list.innerHTML = lampiranBaruFiles.map((f, i) => `
    <div class="nt-attach-item">
      <div class="nt-attach-name">
        <i data-lucide="image" class="w-3.5 h-3.5 text-slate-400"></i>
        <span>${f.name} <span class="text-slate-400">(${Math.max(1, Math.round(f.size / 1024))} KB)</span></span>
      </div>
      <button type="button" class="nt-attach-remove" onclick="hapusLampiranBaru(${i})" aria-label="Hapus">
        <i data-lucide="x"></i>
      </button>
    </div>
  `).join('');
  if (window.lucide) lucide.createIcons();
}

function resetFormTiketBaru() {
  const form = document.getElementById('newTicketForm');
  if (form) form.reset();

  lampiranBaruFiles = [];
  const list = document.getElementById('ntAttachmentList');
  if (list) list.innerHTML = '';
  const input = document.getElementById('ntAttachment');
  if (input) input.value = '';

  const selCat = document.getElementById('ntCategory');
  if (selCat) selCat.value = 'Dukungan TI';
  const selPri = document.getElementById('ntPriority');
  if (selPri) selPri.value = 'Sedang';

  const aktifCat = document.querySelector('#ntCategoryPills .nt-pill[data-val="Dukungan TI"]');
  if (aktifCat) {
    document.querySelectorAll('#ntCategoryPills .nt-pill').forEach(b => b.classList.remove('is-active'));
    aktifCat.classList.add('is-active');
  }
  const aktifPri = document.querySelector('#ntPriorityPills .nt-pill[data-val="Sedang"]');
  if (aktifPri) {
    document.querySelectorAll('#ntPriorityPills .nt-pill').forEach(b => b.classList.remove('is-active'));
    aktifPri.classList.add('is-active');
  }
}

// ================= MODAL TIKET BARU =================
function bukaModalTiketBaru() {
  resetFormTiketBaru();
  setProgressTiket(false, 0, '');
  setFormTiketDisabled(false);
  __prosesSimpanTiket = false;

  const modal = document.getElementById('newTicketModal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  if (window.lucide) lucide.createIcons();
}

function tutupModalTiketBaru() {
  if (__prosesSimpanTiket) return;
  const modal = document.getElementById('newTicketModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// ================= SIMPAN TIKET BARU =================
async function tanganiSimpanTiketBaru(e) {
  if (e && typeof e.preventDefault === 'function') e.preventDefault();
  if (__prosesSimpanTiket) return;

  const titleEl = document.getElementById('ntTitle');
  const categoryEl = document.getElementById('ntCategory');
  const priorityEl = document.getElementById('ntPriority');
  const summaryEl = document.getElementById('ntSummary');

  const title = (titleEl?.value || '').trim();
  const category = categoryEl?.value || 'Dukungan TI';
  const priority = priorityEl?.value || 'Sedang';
  const summary = (summaryEl?.value || '').trim();

  if (!title || !summary) {
    alert('Ringkasan Masalah dan Deskripsi wajib diisi.');
    return;
  }

  __prosesSimpanTiket = true;

  try {
    setProgressTiket(true, 5, 'Menyiapkan data tiket…');
    setFormTiketDisabled(true);

    let code = `TKT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    while (tickets.some(t => t.ticket_code === code)) {
      code = `TKT-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-${Math.floor(1000 + Math.random() * 9000)}`;
    }

    const nowIso = new Date().toISOString();
    const newTicket = {
      id: (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : 't' + Date.now(),
      ticket_code: code,
      title,
      priority,
      category_name: category,
      sub_category: 'Umum',
      impact: priority === 'Kritis' ? 'Sangat Tinggi' : priority,
      sla_text: priority === 'Kritis'
        ? 'SLA: tersisa 1j 20m'
        : priority === 'Tinggi'
          ? 'SLA: tersisa 3j 45m'
          : 'SLA: tersisa 8j 00m',
      sla_progress: getSlaProgress(priority),
      status: 'Terbuka',
      requester_name: currentUser?.name || 'Admin Utama',
      requester_department: currentUser?.department || 'Manajemen',
      requester_avatar: currentUser?.avatar_url || null,
      updated_label: 'Baru saja',
      issue_summary: summary,
      preferred_contact: 'Email',
      completeness: 95,
      submitted_label: formatTanggal(nowIso),
      created_at: nowIso,
      assigned_to: null
    };

    // ===== Supabase =====
    if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
      setProgressTiket(true, 20, 'Menyimpan tiket ke server…');

      const { error } = await window.supabaseClient.from('tiket').insert({
        kode_tiket: newTicket.ticket_code,
        judul: newTicket.title,
        prioritas: newTicket.priority,
        nama_kategori: newTicket.category_name,
        sub_kategori: newTicket.sub_category,
        dampak: newTicket.impact,
        teks_sla: newTicket.sla_text,
        sisa_jam_sla: 2,
        tingkat_risiko_sla: priority === 'Kritis' ? 'Berisiko' : 'Risiko Sedang',
        status: 'Terbuka',
        nama_pemohon: newTicket.requester_name,
        departemen_pemohon: newTicket.requester_department,
        avatar_pemohon: newTicket.requester_avatar,
        ringkasan_masalah: newTicket.issue_summary,
        kontak_pilihan: 'Email',
        kelengkapan: 95
      });

      if (error) {
        if (error.code === '23505') alert('Gagal: kode tiket bentrok. Coba simpan ulang.');
        else alert('Gagal menyimpan tiket: ' + error.message);
        return;
      }

      setProgressTiket(true, 45, 'Mengambil ID tiket…');

      let ticketId = null;
      const { data: cariTiket } = await window.supabaseClient
        .from('tiket')
        .select('id')
        .eq('kode_tiket', newTicket.ticket_code)
        .maybeSingle();
      if (cariTiket && cariTiket.id) ticketId = cariTiket.id;

      if (ticketId) {
        await window.supabaseClient.from('aktivitas').insert({
          id_tiket: ticketId,
          jenis_ikon: 'tiket',
          judul_aksi: 'Tiket dibuat',
          subjudul_aksi: `${newTicket.requester_name} mengirimkan permintaan`
        });
      }

      if (ticketId && lampiranBaruFiles.length > 0) {
        const totalFiles = lampiranBaruFiles.length;
        let uploaded = 0;

        for (const file of lampiranBaruFiles) {
          if (!file.type.startsWith('image/')) { uploaded++; continue; }

          const basePct = 50 + Math.round((uploaded / totalFiles) * 40);
          setProgressTiket(true, basePct, `Mengunggah lampiran (${uploaded + 1}/${totalFiles})…`);

          const path = `${ticketId}/${Date.now()}-${file.name}`;
          const { error: errUpload } = await window.supabaseClient.storage
            .from('lampiran-tiket')
            .upload(path, file);

          if (errUpload) {
            console.error('Upload gagal:', file.name, errUpload.message);
            uploaded++;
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
          uploaded++;
        }
      }

      setProgressTiket(true, 95, 'Memuat ulang dasbor…');
      Object.keys(lampiranCache).forEach(k => delete lampiranCache[k]);
      Object.keys(aktivitasTiketCache).forEach(k => delete aktivitasTiketCache[k]);

      await inisialisasiDasbor();
      selectedTicketId = tickets.find(t => t.ticket_code === newTicket.ticket_code)?.id || tickets[0]?.id;
      renderAntrean();
      renderPermintaanTerpilih();

      setProgressTiket(true, 100, 'Selesai!');
      await new Promise(r => setTimeout(r, 300));
      return;
    }

    // ===== Demo / lokal =====
    setProgressTiket(true, 40, 'Menyimpan tiket (lokal)…');

    if (lampiranBaruFiles.length > 0) {
      const totalFiles = lampiranBaruFiles.length;
      let uploaded = 0;
      for (const f of lampiranBaruFiles) {
        if (!f.type.startsWith('image/')) { uploaded++; continue; }
        const p = 50 + Math.round((uploaded / totalFiles) * 40);
        setProgressTiket(true, p, `Memproses lampiran (${uploaded + 1}/${totalFiles})…`);
        await new Promise(r => setTimeout(r, 100));
        uploaded++;
      }

      newTicket.lampiran = lampiranBaruFiles
        .filter(f => f.type.startsWith('image/'))
        .map((f, idx) => ({
          id: 'l' + Date.now() + idx,
          nama_file: f.name,
          url_file: URL.createObjectURL(f)
        }));
      lampiranCache[newTicket.id] = newTicket.lampiran;
    }

    tickets.unshift(newTicket);
    selectedTicketId = newTicket.id;
    catatAktivitasTiket(newTicket.id, 'Tiket dibuat', `${newTicket.requester_name} mengirimkan permintaan`);
    catatAktivitas('tiket', 'Tiket dibuat', `${newTicket.requester_name} mengirimkan permintaan`);

    urutkanAntrean();
    renderAntrean();
    renderPermintaanTerpilih();
    renderAktivitasTerbaru();
    renderDistribusiKategori();

    setProgressTiket(true, 100, 'Selesai!');
    await new Promise(r => setTimeout(r, 250));
  } catch (err) {
    console.error('Gagal simpan tiket:', err);
    alert('Gagal menyimpan tiket: ' + (err?.message || err));
  } finally {
    __prosesSimpanTiket = false;
    setProgressTiket(false);
    setFormTiketDisabled(false);
    tutupModalTiketBaru();
  }
}

// ================= STATUS =================
async function perbaruiStatusTerpilih() {
  const ticket = tickets.find(t => t.id === selectedTicketId);
  if (!ticket) return;

  const idx = URUTAN_STATUS.indexOf(ticket.status);
  const statusBaru = URUTAN_STATUS[(idx + 1) % URUTAN_STATUS.length];

  const peran = currentUser?.peran_global || '';
  if (statusBaru === 'Sedang Diproses' && !ticket.assigned_to) {
    if (peran !== 'admin' && peran !== 'manajer') {
      alert('Tiket harus ditugaskan ke Petugas TI terlebih dahulu.');
      return;
    }
  }

  ticket.status = statusBaru;
  ticket.updated_label = 'Baru saja';
  if (statusBaru === 'Terbuka') ticket.assigned_to = null;

  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    await window.supabaseClient.from('tiket').update({
      status: statusBaru,
      ditugaskan_ke: ticket.assigned_to
    }).eq('id', selectedTicketId);
  }

  catatAktivitasTiket(ticket.id, `Status diubah menjadi ${statusBaru}`, `oleh ${currentUser?.name || 'Petugas'}`);
  catatAktivitas('tiket', `Status diubah menjadi ${statusBaru}`, `${ticket.title} • oleh ${currentUser?.name || 'Petugas'}`);

  urutkanAntrean();
  renderAntrean();
  renderPermintaanTerpilih();
  renderAktivitasTerbaru();
}

function catatAktivitas(jenis, judul, subjudul) {
  activities.unshift({
    icon_type: jenis,
    action_title: judul,
    action_subtitle: subjudul,
    time_label: formatJam(new Date().toISOString())
  });
  if (activities.length > 6) activities.pop();
}

// ================= ASSIGN PETUGAS TI =================
function bukaModalAssign() {
  const ticket = tickets.find(t => t.id === selectedTicketId);
  if (!ticket || ticket.status !== 'Terbuka' || ticket.assigned_to) return;

  const peran = currentUser?.peran_global;
  if (peran !== 'admin' && peran !== 'manajer') {
    alert('Hanya Manajer TI/Admin yang dapat menugaskan tiket.');
    return;
  }
  if (agents.length === 0) {
    alert('Belum ada Petugas TI. Tambahkan di Manajemen Pengguna.');
    return;
  }

  const list = document.getElementById('assignAgentList');
  list.innerHTML = agents.map(a => `
    <button onclick="pilihAgen('${a.id}')" class="w-full text-left p-3 rounded-xl border border-slate-200 hover:border-blue-500 hover:bg-blue-50/50 transition flex items-center justify-between">
      <div>
        <div class="text-sm font-bold text-slate-900">${a.nama}</div>
        <div class="text-xs text-slate-500">${a.peran || 'Petugas TI'}</div>
      </div>
      <i data-lucide="chevron-right" class="w-4 h-4 text-slate-400"></i>
    </button>
  `).join('');

  const modal = document.getElementById('assignModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  if (window.lucide) lucide.createIcons();
}

function tutupModalAssign() {
  const modal = document.getElementById('assignModal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function pilihAgen(agentId) {
  const ticket = tickets.find(t => t.id === selectedTicketId);
  if (!ticket) return;
  const petugas = agents.find(a => String(a.id) === String(agentId));
  if (!petugas) return;

  ticket.assigned_to = agentId;
  ticket.status = 'Sedang Diproses';
  ticket.updated_label = 'Baru saja';

  if (window.isSupabaseConfigured && window.isSupabaseConfigured() && window.supabaseClient) {
    await window.supabaseClient.from('tiket').update({
      status: 'Sedang Diproses',
      ditugaskan_ke: agentId
    }).eq('id', ticket.id);
  }

  catatAktivitasTiket(ticket.id, `Ditugaskan ke ${petugas.nama}`, `oleh ${currentUser?.name || 'Petugas'}`);
  catatAktivitas('tiket', `Tiket ditugaskan ke ${petugas.nama}`, `oleh ${currentUser?.name || 'Petugas'}`);

  tutupModalAssign();
  urutkanAntrean();
  renderAntrean();
  renderPermintaanTerpilih();
  renderAktivitasTerbaru();
}

// ================= BIND SUBMIT =================
document.addEventListener('submit', (e) => {
  const form = e.target;
  if (!form || form.id !== 'newTicketForm') return;
  tanganiSimpanTiketBaru(e);
});

document.addEventListener('click', (e) => {
  const btn = e.target.closest('.m-sheet-submit button[type="submit"]');
  if (!btn) return;

  const form = document.getElementById('newTicketForm');
  if (!form) return;
  if (form.contains(btn)) return;

  e.preventDefault();
  if (typeof form.reportValidity === 'function' && !form.reportValidity()) return;
  tanganiSimpanTiketBaru(new Event('submit', { cancelable: true }));
});