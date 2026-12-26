function renderAktivitasTerbaru() {
  const container = document.getElementById('recentActivityList');
  if (!container) return;
  if (activities.length === 0) {
    container.innerHTML = `<div class="text-xs text-slate-400 text-center py-4">Belum ada aktivitas.</div>`;
    return;
  }
  container.innerHTML = activities.map(a => {
    const bg = a.icon_type === 'peringatan' ? 'bg-red-600' : a.icon_type === 'ringkasan' ? 'bg-blue-600' : 'bg-emerald-600';
    const ic = a.icon_type === 'peringatan' ? 'bell' : a.icon_type === 'ringkasan' ? 'message-square' : 'plus';
    return `
      <div class="flex items-start justify-between gap-2">
        <div class="flex items-start gap-2.5">
          <div class="w-7 h-7 rounded-full ${bg} text-white flex items-center justify-center shrink-0">
            <i data-lucide="${ic}" class="w-3.5 h-3.5"></i>
          </div>
          <div>
            <div class="text-xs font-bold text-slate-900">${a.action_title}</div>
            <div class="text-[11px] text-slate-500">${a.action_subtitle}</div>
          </div>
        </div>
        <span class="text-[10px] text-slate-500 whitespace-nowrap">${a.time_label || '-'}</span>
      </div>
    `;
  }).join('');
  if (window.lucide) lucide.createIcons();
}

function renderDistribusiKategori() {
  const hitung = {};
  tickets.forEach(t => { hitung[t.category_name] = (hitung[t.category_name] || 0) + 1; });
  const labels = Object.keys(hitung);
  const values = labels.map(k => hitung[k]);
  const total = values.reduce((a, b) => a + b, 0);

  const totalEl = document.getElementById('totalTicketsChart');
  if (totalEl) totalEl.textContent = total;

  const warnaMap = { 'Dukungan TI': '#2563EB', 'Keuangan': '#F97316', 'Fasilitas': '#16A34A', 'SDM': '#8B5CF6' };
  const colors = labels.map((l) => warnaMap[l] || '#94A3B8');
  const legendEl = document.getElementById('categoryLegend');
  if (legendEl) {
    legendEl.innerHTML = labels.length === 0
      ? `<div class="text-[11px] text-slate-400">Belum ada data kategori.</div>`
      : labels.map((lbl, i) => {
          const pct = total ? Math.round((values[i] / total) * 100) : 0;
          return `
            <div class="flex items-center justify-between text-[11px]">
              <span class="flex items-center gap-1.5 text-slate-700 font-medium">
                <span class="w-2.5 h-2.5 rounded-sm inline-block" style="background:${colors[i]}"></span>
                ${lbl}
              </span>
              <span class="font-bold text-slate-800">${values[i]} <span class="text-slate-400 font-normal">(${pct}%)</span></span>
            </div>`;
        }).join('');
  }

  const ctx = document.getElementById('categoryChart');
  if (!ctx || typeof Chart === 'undefined') return;
  if (categoryChartInstance) categoryChartInstance.destroy();
  categoryChartInstance = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: labels.length ? labels : ['Kosong'],
      datasets: [{
        data: values.length ? values : [1],
        backgroundColor: labels.length ? colors : ['#E2E8F0'],
        borderWidth: 0,
        cutout: '72%'
      }]
    },
    options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { enabled: labels.length > 0 } } }
  });
}

function renderIkhtisarRisikoSla() {
  const grid = document.getElementById('slaRiskGrid');
  if (!grid) return;
  const hitung = { Berisiko: 0, 'Risiko Tinggi': 0, 'Risiko Sedang': 0, 'Risiko Rendah': 0 };
  tickets.forEach(t => {
    if (t.priority === 'Kritis') hitung['Berisiko']++;
    else if (t.priority === 'Tinggi') hitung['Risiko Tinggi']++;
    else if (t.priority === 'Sedang') hitung['Risiko Sedang']++;
    else hitung['Risiko Rendah']++;
  });

  const items = [
    { label: 'Berisiko', sub: '(SLA < 2j)', count: hitung['Berisiko'], badge: 'bg-red-50 text-red-600 border-red-100', icon: 'bell-ring', iconColor: 'text-red-600' },
    { label: 'Risiko Tinggi', sub: '(SLA < 6j)', count: hitung['Risiko Tinggi'], badge: 'bg-orange-50 text-orange-600 border-orange-100', icon: 'clock', iconColor: 'text-orange-600' },
    { label: 'Risiko Sedang', sub: '(SLA < 24j)', count: hitung['Risiko Sedang'], badge: 'bg-amber-50 text-amber-600 border-amber-100', icon: 'shield-alert', iconColor: 'text-amber-600' },
    { label: 'Risiko Rendah', sub: '(SLA > 24j)', count: hitung['Risiko Rendah'], badge: 'bg-emerald-50 text-emerald-600 border-emerald-100', icon: 'shield-check', iconColor: 'text-emerald-600' }
  ];
  grid.innerHTML = items.map(it => `
    <div class="rounded-xl border p-3 ${it.badge}">
      <div class="flex items-center gap-2">
        <i data-lucide="${it.icon}" class="w-5 h-5 ${it.iconColor}"></i>
        <div class="text-sm font-extrabold">${it.count}</div>
      </div>
      <div class="mt-1">
        <div class="text-xs font-bold text-slate-900">${it.label}</div>
        <div class="text-[10px] text-slate-500">${it.sub}</div>
      </div>
    </div>
  `).join('');
  if (window.lucide) lucide.createIcons();
}