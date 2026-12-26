window.addEventListener('load', () => {
  if (window.lucide) lucide.createIcons();
});

document.addEventListener('click', (e) => {
  const modalTiket = document.getElementById('newTicketModal');
  if (modalTiket && e.target === modalTiket) {
    if (typeof tutupModalTiketBaru === 'function') tutupModalTiketBaru();
  }
  const modalAssign = document.getElementById('assignModal');
  if (modalAssign && e.target === modalAssign) {
    if (typeof tutupModalAssign === 'function') tutupModalAssign();
  }
  const modalUser = document.getElementById('userFormModal');
  if (modalUser && e.target === modalUser) {
    if (typeof tutupFormPengguna === 'function') tutupFormPengguna();
  }
});

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;

  const modalTiket = document.getElementById('newTicketModal');
  if (modalTiket && !modalTiket.classList.contains('hidden')) {
    if (typeof tutupModalTiketBaru === 'function') tutupModalTiketBaru();
    return;
  }
  const modalAssign = document.getElementById('assignModal');
  if (modalAssign && !modalAssign.classList.contains('hidden')) {
    if (typeof tutupModalAssign === 'function') tutupModalAssign();
    return;
  }
  const modalUser = document.getElementById('userFormModal');
  if (modalUser && !modalUser.classList.contains('hidden')) {
    if (typeof tutupFormPengguna === 'function') tutupFormPengguna();
    return;
  }
  const menuUser = document.getElementById('mUserMenu');
  if (menuUser && menuUser.classList.contains('is-open')) {
    if (typeof tutupMenuUser === 'function') tutupMenuUser();
  }
});

function bukaElemenModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.remove('hidden');
  el.classList.add('flex');
}

function tutupElemenModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('hidden');
  el.classList.remove('flex');
}