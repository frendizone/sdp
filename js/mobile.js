// ================= MENU USER =================
function bukaMenuUser() {
  const menu = document.getElementById('mUserMenu');
  const backdrop = document.getElementById('mUserBackdrop');
  const btnDesktop = document.getElementById('userInitialDesktop');
  const btnMobile = document.getElementById('mUserInitial');
  if (!menu || !backdrop) return;

  if (typeof currentUser !== 'undefined' && currentUser && typeof terapkanInfoUserKeUI === 'function') {
    terapkanInfoUserKeUI(currentUser);
  }

  menu.classList.add('is-open');
  backdrop.classList.add('is-open');
  if (btnMobile) btnMobile.setAttribute('aria-expanded', 'true');
  if (btnDesktop) btnDesktop.setAttribute('aria-expanded', 'true');
  if (window.lucide) lucide.createIcons();
}

function tutupMenuUser() {
  const menu = document.getElementById('mUserMenu');
  const backdrop = document.getElementById('mUserBackdrop');
  const btnDesktop = document.getElementById('userInitialDesktop');
  const btnMobile = document.getElementById('mUserInitial');
  if (menu) menu.classList.remove('is-open');
  if (backdrop) backdrop.classList.remove('is-open');
  if (btnMobile) btnMobile.setAttribute('aria-expanded', 'false');
  if (btnDesktop) btnDesktop.setAttribute('aria-expanded', 'false');
}

function bukaMenuUserDesktop() {
  bukaMenuUser();
}

document.addEventListener('click', (e) => {
  const menu = document.getElementById('mUserMenu');
  const btnDesktop = document.getElementById('userInitialDesktop');
  const btnMobile = document.getElementById('mUserInitial');
  if (!menu || !menu.classList.contains('is-open')) return;

  const insideMenu = menu.contains(e.target);
  const insideBtnDesktop = btnDesktop && btnDesktop.contains(e.target);
  const insideBtnMobile = btnMobile && btnMobile.contains(e.target);

  if (!insideMenu && !insideBtnDesktop && !insideBtnMobile) tutupMenuUser();
});

// ================= TOGGLE CARI & FILTER MOBILE =================
function toggleCariMobile() {
  const wrap = document.getElementById('mCariWrap');
  if (!wrap) return;
  wrap.classList.toggle('hidden');
  if (!wrap.classList.contains('hidden')) {
    const input = document.getElementById('mSearchInput');
    if (input) setTimeout(() => input.focus(), 50);
  }
}

function toggleFilterMobile() {
  const wrap = document.getElementById('mFilterWrap');
  if (!wrap) return;
  wrap.classList.toggle('hidden');
}

function sinkronFilterMobile() {
  const mk = document.getElementById('mFilterKategori');
  const ma = document.getElementById('mFilterAntrean');
  const dk = document.getElementById('filterKategori');
  const da = document.getElementById('filterAntrean');
  if (mk && dk) dk.value = mk.value;
  if (ma && da) da.value = ma.value;
  if (typeof renderAntrean === 'function') renderAntrean();
}

// ================= NAV BAWAH MOBILE =================
function navMobile(target) {
  document.querySelectorAll('#mobileNav [data-nav]').forEach(btn => {
    const isActive = btn.getAttribute('data-nav') === target;
    btn.classList.toggle('is-active', isActive);
    if (isActive) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
  });

  const queueSection = document.querySelector('#queueList')?.closest('section');

  if (target === 'tiket') {
    if (typeof tutupPanelAdmin === 'function') tutupPanelAdmin();
    if (queueSection) queueSection.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return;
  }

  // Guard role untuk menu admin di nav bawah
  if (typeof bolehAksesAdmin === 'function' && !bolehAksesAdmin()) {
    alert('Akses ditolak. Menu ini hanya untuk Admin / Manajer TI.');
    return;
  }

  if (window.innerWidth < 1024) {
    if (queueSection) queueSection.classList.add('hidden');
  }

  if (target === 'beban') {
    if (typeof bukaPanelAdmin === 'function') bukaPanelAdmin('beban');
    return;
  }
  if (target === 'laporan') {
    if (typeof bukaPanelAdmin === 'function') bukaPanelAdmin('laporan');
    return;
  }
  if (target === 'lainnya') {
    if (typeof bukaPanelAdmin === 'function') bukaPanelAdmin('pengguna');
    return;
  }
}

// ================= CHIP STATUS =================
function mSetStatus(status) {
  const fa = document.getElementById('filterAntrean');
  if (fa) fa.value = status || '';

  const ma = document.getElementById('mFilterAntrean');
  if (ma) ma.value = status || '';

  document.querySelectorAll('#mStatusChips .m-chip').forEach(chip => {
    const val = chip.getAttribute('data-status') || '';
    chip.classList.toggle('is-active', val === (status || ''));
  });

  if (typeof renderAntrean === 'function') renderAntrean();
}

// ================= DETAIL SHEET =================
function tutupDetailMobile() {
  const sheet = document.getElementById('detailSheet');
  if (sheet) sheet.classList.remove('is-open');
  document.body.classList.remove('m-detail-open');
}

document.addEventListener('DOMContentLoaded', () => {
  if (typeof window.pilihTiket === 'function' && !window.__pilihTiketPatched) {
    const original = window.pilihTiket;
    window.pilihTiket = function (id) {
      original(id);
      if (window.innerWidth < 1024) {
        const sheet = document.getElementById('detailSheet');
        if (sheet) sheet.classList.add('is-open');
        document.body.classList.add('m-detail-open');
      }
    };
    window.__pilihTiketPatched = true;
  }
});

// ================= PILL KATEGORI & PRIORITAS =================
function pilihPill(groupId, hiddenSelectId) {
  const group = document.getElementById(groupId);
  const select = document.getElementById(hiddenSelectId);
  if (!group || !select) return;

  group.querySelectorAll('.nt-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      group.querySelectorAll('.nt-pill').forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      select.value = btn.getAttribute('data-val');
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  pilihPill('ntCategoryPills', 'ntCategory');
  pilihPill('ntPriorityPills', 'ntPriority');

  const selCat = document.getElementById('ntCategory');
  if (selCat) {
    const aktif = document.querySelector(`#ntCategoryPills .nt-pill[data-val="${selCat.value}"]`);
    if (aktif) {
      document.querySelectorAll('#ntCategoryPills .nt-pill').forEach(b => b.classList.remove('is-active'));
      aktif.classList.add('is-active');
    }
  }
  const selPri = document.getElementById('ntPriority');
  if (selPri) {
    const aktif = document.querySelector(`#ntPriorityPills .nt-pill[data-val="${selPri.value}"]`);
    if (aktif) {
      document.querySelectorAll('#ntPriorityPills .nt-pill').forEach(b => b.classList.remove('is-active'));
      aktif.classList.add('is-active');
    }
  }
});

// ================= SINKRON PENCARIAN =================
function sinkronCariMobile(value) {
  const desktop = document.getElementById('searchInput');
  if (desktop) desktop.value = value;
  if (typeof renderAntrean === 'function') renderAntrean();
}