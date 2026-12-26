// ================= STATE GLOBAL =================
let currentUser = null;
let tickets = [];
let activities = [];
let agents = [];
let selectedTicketId = null;
let categoryChartInstance = null;
let daftarPengguna = [];
let logAdmin = [];
let activeAdminTab = 'pengguna';
let activeTicketTab = 'detail';
let lampiranCache = {};
let catatanCache = {};
let aktivitasTiketCache = {};

const URUTAN_STATUS = ['Terbuka', 'Sedang Diproses', 'Selesai', 'Ditutup'];

// ================= DEMO DATA =================
const DEMO_AGENTS = [];
const DEMO_TICKETS = [];
const DEMO_ACTIVITIES = [];
const DEMO_PENGGUNA = [
  { id: 'u1', nama: 'Admin Utama', peran: 'Administrator', peran_global: 'admin', departemen: 'Manajemen', pin: '9999', aktif: true, url_avatar: null, email: 'admin@perusahaan.id' }
];
const DEMO_USERS = {
  '9999': { id: 'u1', name: 'Admin Utama', department: 'Manajemen', avatar_url: null, peran_global: 'admin', email: 'admin@perusahaan.id' }
};

// ================= HELPER FORMAT =================
function formatTanggal(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

function formatJam(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function getSlaProgress(prioritas) {
  if (prioritas === 'Kritis') return 25;
  if (prioritas === 'Tinggi') return 55;
  if (prioritas === 'Sedang') return 70;
  return 40;
}

// ================= AVATAR DEFAULT =================
function htmlAvatar(url, size = 'w-7 h-7', iconSize = 'w-4 h-4') {
  const fallback = `
    <div class="${size} rounded-full bg-slate-200 text-slate-500 flex items-center justify-center shrink-0">
      <i data-lucide="user" class="${iconSize}"></i>
    </div>`;
  if (!url) return fallback;
  return `
    <img src="${url}" alt="Avatar" class="${size} rounded-full object-cover shrink-0 bg-slate-200"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';" />
    <div class="${size} rounded-full bg-slate-200 text-slate-500 hidden items-center justify-center shrink-0">
      <i data-lucide="user" class="${iconSize}"></i>
    </div>`;
}

// ================= GAYA PRIORITAS / STATUS =================
function gayaPrioritas(prioritas) {
  switch (prioritas) {
    case 'Kritis': return { iconBg: 'bg-red-600', badge: 'badge-critical', text: 'text-red-600', icon: 'alert-triangle' };
    case 'Tinggi': return { iconBg: 'bg-orange-500', badge: 'badge-high', text: 'text-orange-600', icon: 'trending-up' };
    case 'Sedang': return { iconBg: 'bg-amber-500', badge: 'badge-medium', text: 'text-amber-600', icon: 'wrench' };
    default: return { iconBg: 'bg-emerald-600', badge: 'badge-low', text: 'text-emerald-600', icon: 'info' };
  }
}

function warnaBarSla(prioritas) {
  if (prioritas === 'Kritis') return 'bg-red-600';
  if (prioritas === 'Tinggi') return 'bg-orange-500';
  if (prioritas === 'Sedang') return 'bg-amber-500';
  return 'bg-emerald-600';
}

function warnaBadgeStatus(status) {
  if (status === 'Terbuka') return 'badge-open';
  if (status === 'Sedang Diproses') return 'badge-high';
  if (status === 'Selesai') return 'badge-low';
  return 'bg-slate-100 text-slate-600 border border-slate-200';
}