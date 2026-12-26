document.addEventListener('DOMContentLoaded', () => {
  const userForm = document.getElementById('userForm');
  if (userForm) userForm.addEventListener('submit', tanganiSimpanPengguna);
});

function bukaFormPengguna(id = null) {
  const modal = document.getElementById('userFormModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  if (id) {
    const u = daftarPengguna.find(x => x.id === id);
    if (!u) return;
    document.getElementById('userFormTitle').textContent = 'Edit Pengguna';
    document.getElementById('ufId').value = u.id;
    document.getElementById('ufNama').value = u.nama;
    document.getElementById('ufPin').value = u.pin;
    document.getElementById('ufPeranGlobal').value = u.peran_global || 'pengguna';
    document.getElementById('ufPeran').value = u.peran || '';
    document.getElementById('ufDepartemen').value = u.departemen || '';
    document.getElementById('ufEmail').value = u.email || '';
    document.getElementById('ufAktif').checked = !!u.aktif;
  } else {
    document.getElementById('userFormTitle').textContent = 'Tambah Pengguna';
    document.getElementById('userForm').reset();
    document.getElementById('ufId').value = '';
    document.getElementById('ufAktif').checked = true;
  }
}

function tutupFormPengguna() {
  const modal = document.getElementById('userFormModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

async function tanganiSimpanPengguna(e) {
  e.preventDefault();
  const id = document.getElementById('ufId').value;
  const pin = document.getElementById('ufPin').value.trim();

  const duplikat = daftarPengguna.find(u => u.pin === pin && u.id !== id);
  if (duplikat) {
    alert(`PIN "${pin}" sudah digunakan oleh ${duplikat.nama}. Gunakan PIN lain.`);
    return;
  }

  const payload = {
    nama: document.getElementById('ufNama').value.trim(),
    pin,
    peran_global: document.getElementById('ufPeranGlobal').value,
    peran: document.getElementById('ufPeran').value.trim(),
    departemen: document.getElementById('ufDepartemen').value.trim(),
    email: document.getElementById('ufEmail').value.trim() || null,
    url_avatar: null,
    aktif: document.getElementById('ufAktif').checked
  };

  if (window.isSupabaseConfigured() && window.supabaseClient) {
    const res = id
      ? await window.supabaseClient.from('pengguna').update(payload).eq('id', id)
      : await window.supabaseClient.from('pengguna').insert(payload);

    if (res.error) {
      if (res.error.code === '23505') alert('Gagal: PIN sudah digunakan.');
      else alert('Gagal menyimpan pengguna: ' + res.error.message);
      return;
    }
    await catatLogAdmin(id ? 'Edit pengguna' : 'Tambah pengguna', payload.nama);
    await muatDataAdmin();
    await inisialisasiDasbor();
  } else {
    if (id) {
      const idx = daftarPengguna.findIndex(u => u.id === id);
      if (idx >= 0) daftarPengguna[idx] = { ...daftarPengguna[idx], ...payload };
    } else {
      daftarPengguna.unshift({ id: 'u' + Date.now(), ...payload });
    }
    if (payload.peran_global === 'agen') {
      const ada = agents.find(a => a.nama === payload.nama);
      if (!ada) agents.push({ id: 'a' + Date.now(), nama: payload.nama, peran: payload.peran });
    }
    catatLogAdminLokal(id ? 'Edit pengguna' : 'Tambah pengguna', payload.nama);
    renderStatistikAdmin();
    renderTabelPengguna();
    renderLogAdmin();
  }
  tutupFormPengguna();
}

async function toggleAktifPengguna(id) {
  const u = daftarPengguna.find(x => x.id === id);
  if (!u) return;
  const baru = !u.aktif;
  if (window.isSupabaseConfigured() && window.supabaseClient) {
    await window.supabaseClient.from('pengguna').update({ aktif: baru }).eq('id', id);
    await catatLogAdmin(baru ? 'Aktifkan pengguna' : 'Nonaktifkan pengguna', u.nama);
    await muatDataAdmin();
  } else {
    u.aktif = baru;
    catatLogAdminLokal(baru ? 'Aktifkan pengguna' : 'Nonaktifkan pengguna', u.nama);
    renderStatistikAdmin();
    renderTabelPengguna();
    renderLogAdmin();
  }
}

async function hapusPengguna(id) {
  const u = daftarPengguna.find(x => x.id === id);
  if (!u) return;
  if (!confirm(`Hapus pengguna "${u.nama}"?`)) return;

  if (window.isSupabaseConfigured() && window.supabaseClient) {
    await window.supabaseClient.from('pengguna').delete().eq('id', id);
    await catatLogAdmin('Hapus pengguna', u.nama);
    await muatDataAdmin();
  } else {
    daftarPengguna = daftarPengguna.filter(x => x.id !== id);
    agents = agents.filter(a => a.nama !== u.nama);
    catatLogAdminLokal('Hapus pengguna', u.nama);
    renderStatistikAdmin();
    renderTabelPengguna();
    renderLogAdmin();
  }
}

// ================= LOG ADMIN =================
async function catatLogAdmin(aksi, target) {
  if (!window.isSupabaseConfigured() || !window.supabaseClient) return;
  await window.supabaseClient.from('log_admin').insert({
    aksi, target, nama_admin: currentUser?.name || 'Admin'
  });
}

function catatLogAdminLokal(aksi, target) {
  logAdmin.unshift({
    aksi, target, nama_admin: currentUser?.name || 'Admin',
    dibuat_pada: new Date().toISOString()
  });
  if (logAdmin.length > 20) logAdmin.pop();
}