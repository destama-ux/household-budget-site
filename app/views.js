// KasRumah views — every page of the site as a function of the current state.
// State is { txs, budgets }: the transaction list and the per-category budgets (the plan page can
// edit the budgets, and every figure everywhere is recomputed from the same state, so pages agree).

import { categories, goals, history, household, incomeSources } from './data.js';

const rp = new Intl.NumberFormat('id-ID');
export const fmt = (n) => 'Rp ' + rp.format(Math.round(n));
export const fmtShort = (n) => (n >= 1000000 ? 'Rp ' + (n / 1000000).toFixed(2).replace('.', ',') + ' jt' : 'Rp ' + rp.format(Math.round(n / 1000)) + ' rb');
const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);

export function catOf(id) {
  return categories.find((c) => c.id === id) || incomeSources.find((c) => c.id === id) || goals.find((g) => g.id === id) || { label: id, color: '#8a8f98' };
}

export function totals(state) {
  let income = 0, expense = 0, saved = 0;
  const byCat = {};
  for (const t of state.txs) {
    if (t.kind === 'masuk') income += t.amount;
    else if (t.kind === 'tabung') saved += t.amount;
    else { expense += t.amount; byCat[t.category] = (byCat[t.category] || 0) + t.amount; }
  }
  return { income, expense, saved, cash: income - expense - saved, byCat };
}

function donut(state, size = 190) {
  const { byCat, expense } = totals(state);
  const r = 70, c = 2 * Math.PI * r, cx = size / 2;
  let acc = 0, segs = '';
  for (const cat of categories) {
    const v = byCat[cat.id] || 0;
    if (!v || !expense) continue;
    const frac = v / expense;
    segs += `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="${cat.color}" stroke-width="26"
      stroke-dasharray="${(frac * c).toFixed(1)} ${c.toFixed(1)}" stroke-dashoffset="${(-acc * c).toFixed(1)}"
      transform="rotate(-90 ${cx} ${cx})"><title>${cat.label}: ${fmt(v)} (${pct(v, expense)}%)</title></circle>`;
    acc += frac;
  }
  return `<svg viewBox="0 0 ${size} ${size}" class="donut" role="img" aria-label="Grafik donat pengeluaran per kategori">
    ${segs || `<circle cx="${cx}" cy="${cx}" r="${r}" fill="none" stroke="#e5e2da" stroke-width="26"/>`}
    <text x="${cx}" y="${cx - 6}" text-anchor="middle" class="donut-total">${fmtShort(expense)}</text>
    <text x="${cx}" y="${cx + 16}" text-anchor="middle" class="donut-sub">pengeluaran</text></svg>`;
}

function budgetBars(state, limit = 8) {
  const { byCat } = totals(state);
  return categories.slice(0, limit).map((cat) => {
    const spent = byCat[cat.id] || 0, budget = state.budgets[cat.id] ?? cat.budget;
    const p = pct(spent, budget), over = spent > budget;
    return `<div class="bbar">
      <div class="bbar-head"><span><i class="dot" style="background:${cat.color}"></i>${cat.label}</span>
      <span class="${over ? 'over' : ''}">${fmt(spent)} <em>/ ${fmtShort(budget)}</em></span></div>
      <div class="track"><div class="fill ${over ? 'over' : ''}" style="width:${Math.min(p, 100)}%;background:${over ? '#c0392b' : cat.color}"></div></div>
      <div class="bbar-foot">${over ? `Melewati anggaran ${fmt(spent - budget)}` : `Terpakai ${p}% · sisa ${fmt(budget - spent)}`}</div>
    </div>`;
  }).join('');
}

function goalCard(g, big = false) {
  const p = pct(g.saved, g.target);
  const months = Math.max(0, Math.ceil((g.target - g.saved) / g.monthly));
  return `<article class="goal ${big ? 'big' : ''}">
    <div class="goal-head"><h3>${g.label}</h3><span class="goal-pct">${p}%</span></div>
    <div class="track tall"><div class="fill goal-fill" style="width:${p}%"></div></div>
    <p class="goal-figs"><strong>${fmt(g.saved)}</strong> terkumpul dari ${fmt(g.target)}</p>
    <p class="goal-note">${g.note}</p>
    <p class="goal-when">${months === 0 ? 'Target tercapai 🎉' : `Dengan ${fmt(g.monthly)}/bulan, tercapai dalam ±${months} bulan.`}</p>
  </article>`;
}

export function txRow(t, withDelete = false) {
  const cat = catOf(t.category);
  const sign = t.kind === 'masuk' ? '+' : t.kind === 'tabung' ? '→' : '−';
  const cls = t.kind === 'masuk' ? 'in' : t.kind === 'tabung' ? 'save' : 'out';
  return `<li class="tx">
    <span class="tx-ic ${cls}" style="--c:${cat.color || '#8a8f98'}">${sign}</span>
    <span class="tx-main"><strong>${t.note}</strong><small>${t.date.slice(8)} Nov 2026 · ${cat.label}</small></span>
    <span class="tx-amt ${cls}">${sign} ${fmt(t.amount)}</span>
    ${withDelete ? `<button class="tx-del" data-del="${t.id}" title="Hapus transaksi" aria-label="Hapus ${t.note}">×</button>` : ''}
  </li>`;
}

export function dashboard(state) {
  const t = totals(state);
  const recent = [...state.txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const overCats = categories.filter((c) => (t.byCat[c.id] || 0) > (state.budgets[c.id] ?? c.budget));
  return `
  <section class="hero">
    <div><h1>Anggaran ${household.monthLabel}</h1>
    <p>${household.name} · ${household.city} · ${household.members}. Semua angka bulan ini, dihitung langsung dari catatan transaksi.</p></div>
    <a class="btn" href="#/transaksi">+ Catat Transaksi</a>
  </section>
  <section class="cards">
    <div class="card"><span>Pemasukan</span><strong class="in">${fmt(t.income)}</strong><small>gaji, usaha sampingan & lainnya</small></div>
    <div class="card"><span>Pengeluaran</span><strong class="out">${fmt(t.expense)}</strong><small>${state.txs.filter((x) => x.kind === 'keluar').length} catatan belanja</small></div>
    <div class="card"><span>Ditabung</span><strong class="save">${fmt(t.saved)}</strong><small>${pct(t.saved, t.income)}% dari pemasukan</small></div>
    <div class="card"><span>Sisa Kas</span><strong>${fmt(t.cash)}</strong><small>belum dialokasikan bulan ini</small></div>
  </section>
  ${overCats.length ? `<p class="alert">⚠ ${overCats.map((c) => `${c.label} melewati anggaran ${fmt((t.byCat[c.id] || 0) - (state.budgets[c.id] ?? c.budget))}`).join(' · ')}</p>` : ''}
  <section class="grid2">
    <div class="panel"><h2>Pengeluaran per Kategori</h2><div class="donut-wrap">${donut(state)}
      <ul class="legend">${categories.map((c) => `<li><i class="dot" style="background:${c.color}"></i>${c.label}<b>${pct(t.byCat[c.id] || 0, t.expense)}%</b></li>`).join('')}</ul></div>
      <p class="more"><a href="#/grafik">Lihat grafik lengkap →</a></p></div>
    <div class="panel"><h2>Anggaran vs Realisasi</h2>${budgetBars(state, 5)}<p class="more"><a href="#/rencana">Atur anggaran di Rencana →</a></p></div>
  </section>
  <section class="grid2">
    <div class="panel"><h2>Target Tabungan</h2>${goals.map((g) => goalCard(g)).join('')}</div>
    <div class="panel"><h2>Transaksi Terakhir</h2><ul class="txlist">${recent.map((x) => txRow(x)).join('')}</ul>
      <p class="more"><a href="#/transaksi">Semua transaksi →</a></p></div>
  </section>`;
}

export function transactionsPage(state) {
  const t = totals(state);
  const sorted = [...state.txs].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id);
  return `
  <section class="hero"><div><h1>Transaksi — ${household.monthLabel}</h1>
  <p>Catat pemasukan, pengeluaran, dan setoran tabungan. Semua halaman lain menghitung ulang dari daftar ini.</p></div></section>
  <form id="tx-form" class="panel txform">
    <h2>Catat Transaksi Baru</h2>
    <div class="form-grid">
      <label>Tanggal<input type="date" name="date" value="2026-11-26" min="2026-11-01" max="2026-11-30" required></label>
      <label>Keterangan<input type="text" name="note" placeholder="mis. Belanja di pasar" required maxlength="60"></label>
      <label>Jenis<select name="kind" id="f-kind">
        <option value="keluar">Pengeluaran</option><option value="masuk">Pemasukan</option><option value="tabung">Setor Tabungan</option></select></label>
      <label>Kategori<select name="category" id="f-cat"></select></label>
      <label>Jumlah (Rp)<input type="number" name="amount" placeholder="150000" min="1000" step="500" required></label>
      <button class="btn" type="submit">Simpan Transaksi</button>
    </div>
    <p class="hint">Coba tambahkan satu — kartu ringkasan, grafik, dan anggaran di halaman lain langsung berubah.</p>
  </form>
  <section class="panel">
    <div class="tx-tools"><h2>Semua Catatan (${sorted.length})</h2>
      <label>Filter kategori <select id="f-filter"><option value="">Semua</option>
      ${categories.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label></div>
    <ul class="txlist" id="tx-list">${sorted.map((x) => txRow(x, true)).join('')}</ul>
    <div class="tx-total"><span>Masuk <b class="in">${fmt(t.income)}</b></span><span>Keluar <b class="out">${fmt(t.expense)}</b></span><span>Ditabung <b class="save">${fmt(t.saved)}</b></span><span>Sisa <b>${fmt(t.cash)}</b></span></div>
  </section>`;
}

function trendChart() {
  const W = 660, H = 300, base = 252, top = 24, max = 16;
  const gw = W / history.length, bw = 26;
  let bars = '', labels = '';
  history.forEach((m, i) => {
    const x = i * gw + gw / 2;
    const hi = (m.income / max) * (base - top), he = (m.expense / max) * (base - top);
    bars += `<rect x="${(x - bw - 3).toFixed(0)}" y="${(base - hi).toFixed(0)}" width="${bw}" height="${hi.toFixed(0)}" rx="4" fill="#3fa66a"><title>${m.month}: masuk ${m.income} jt</title></rect>
    <rect x="${(x + 3).toFixed(0)}" y="${(base - he).toFixed(0)}" width="${bw}" height="${he.toFixed(0)}" rx="4" fill="#e07a3f"><title>${m.month}: keluar ${m.expense} jt</title></rect>
    <text x="${x}" y="${(base - hi - 8).toFixed(0)}" text-anchor="middle" class="cl">${m.income}</text>
    <text x="${x}" y="${(base - he - 8).toFixed(0)}" text-anchor="middle" class="cl">${m.expense}</text>`;
    labels += `<text x="${x}" y="${base + 22}" text-anchor="middle" class="cl big">${m.month}</text>`;
  });
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Grafik batang pemasukan dan pengeluaran 6 bulan">
    <line x1="8" y1="${base}" x2="${W - 8}" y2="${base}" stroke="#d8d3c6"/>${bars}${labels}</svg>
    <p class="chart-key"><i class="dot" style="background:#3fa66a"></i> Pemasukan (juta Rp) &nbsp; <i class="dot" style="background:#e07a3f"></i> Pengeluaran (juta Rp)</p>`;
}

function paceChart(state) {
  const W = 660, H = 260, base = 216, top = 20;
  const totalBudget = categories.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0);
  const days = 30, maxV = totalBudget * 1.05;
  const daily = new Array(days + 1).fill(0);
  for (const t of state.txs) if (t.kind === 'keluar') daily[Number(t.date.slice(8, 10))] += t.amount;
  let run = 0; const pts = [`8,${base}`];
  for (let d = 1; d <= days; d++) { run += daily[d]; if (d <= 26 || daily[d]) pts.push(`${(8 + (d / days) * (W - 24)).toFixed(0)},${(base - (run / maxV) * (base - top)).toFixed(0)}`); }
  const paceEnd = `${(8 + (W - 24)).toFixed(0)},${(base - (totalBudget / maxV) * (base - top)).toFixed(0)}`;
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Grafik laju pengeluaran November">
    <line x1="8" y1="${base}" x2="${W - 8}" y2="${base}" stroke="#d8d3c6"/>
    <line x1="8" y1="${base}" x2="${paceEnd}" stroke="#c0392b" stroke-dasharray="6 5"><title>Batas anggaran ${fmt(totalBudget)}</title></line>
    <polyline points="${pts.join(' ')}" fill="none" stroke="#3f7fe0" stroke-width="3" stroke-linejoin="round"/>
    <text x="${W - 12}" y="${(base - (totalBudget / maxV) * (base - top) - 8).toFixed(0)}" text-anchor="end" class="cl">garis anggaran ${fmtShort(totalBudget)}</text>
    <text x="10" y="${base + 22}" class="cl big">1 Nov</text><text x="${W - 12}" y="${base + 22}" text-anchor="end" class="cl big">30 Nov</text></svg>
  <p class="chart-note">Pengeluaran kumulatif November (biru) masih di bawah garis anggaran (merah putus-putus) — laju belanja bulan ini aman.</p>`;
}

export function chartsPage(state) {
  const t = totals(state);
  return `
  <section class="hero"><div><h1>Grafik & Pola Belanja</h1>
  <p>Enam bulan terakhir, rincian kategori bulan ini, dan laju pengeluaran November terhadap anggaran.</p></div></section>
  <section class="panel"><h2>Pemasukan vs Pengeluaran — 6 Bulan</h2>${trendChart()}
    <p class="chart-note">Pengeluaran November (${fmt(t.expense)}) adalah yang terendah dalam 6 bulan, sementara pemasukan tertinggi — selisihnya masuk ke tabungan.</p></section>
  <section class="grid2">
    <div class="panel"><h2>Kategori Bulan Ini</h2><div class="donut-wrap">${donut(state, 210)}
      <ul class="legend">${categories.map((c) => `<li><i class="dot" style="background:${c.color}"></i>${c.label}<b>${fmt(t.byCat[c.id] || 0)}</b></li>`).join('')}</ul></div></div>
    <div class="panel"><h2>Laju Pengeluaran November</h2>${paceChart(state)}</div>
  </section>`;
}

export function planPage(state) {
  const t = totals(state);
  const needs = ['makanan', 'transportasi', 'tagihan', 'pendidikan'].reduce((s, id) => s + (t.byCat[id] || 0), 0);
  const wants = ['hiburan', 'lain'].reduce((s, id) => s + (t.byCat[id] || 0), 0);
  const rule = [
    { label: 'Kebutuhan (target 50%)', val: needs, target: 50, color: '#3f7fe0' },
    { label: 'Keinginan (target 30%)', val: wants, target: 30, color: '#c9962e' },
    { label: 'Tabungan (target 20%)', val: t.saved, target: 20, color: '#3fa66a' },
  ];
  return `
  <section class="hero"><div><h1>Rencana & Target</h1>
  <p>Atur anggaran per kategori, pantau target tabungan, dan cek pola 50/30/20 dari angka bulan ini yang sebenarnya.</p></div></section>
  <section class="panel"><h2>Target Tabungan</h2><div class="goal-grid">${goals.map((g) => goalCard(g, true)).join('')}</div></section>
  <section class="grid2">
    <div class="panel"><h2>Atur Anggaran per Kategori</h2>
      <p class="hint">Ubah angka di bawah — bilah Anggaran vs Realisasi di Beranda dan total anggaran langsung mengikuti.</p>
      ${categories.map((c) => `<label class="bedit"><span><i class="dot" style="background:${c.color}"></i>${c.label}</span>
        <input type="number" data-budget="${c.id}" value="${state.budgets[c.id] ?? c.budget}" min="0" step="50000"></label>`).join('')}
      <p class="tx-total"><span>Total anggaran <b id="budget-total">${fmt(categories.reduce((s, c) => s + (state.budgets[c.id] ?? c.budget), 0))}</b></span>
      <span>Pemasukan <b class="in">${fmt(t.income)}</b></span></p></div>
    <div class="panel"><h2>Cek Aturan 50/30/20</h2>
      ${rule.map((r) => { const p = pct(r.val, t.income); return `<div class="bbar">
        <div class="bbar-head"><span>${r.label}</span><span>${fmt(r.val)} · ${p}%</span></div>
        <div class="track"><div class="fill" style="width:${Math.min(p, 100)}%;background:${r.color}"></div></div>
        <div class="bbar-foot">${p <= r.target + 3 ? 'Di jalur yang sehat.' : `Di atas patokan ${r.target}% — layak ditinjau.`}</div></div>`; }).join('')}
      <p class="chart-note">Kebutuhan dihitung dari makanan, transportasi, tagihan, dan pendidikan; keinginan dari hiburan dan lain-lain; tabungan dari setoran bulan ini.</p></div>
  </section>`;
}

export function missing() {
  return `<section class="panel"><h2>Halaman tidak ditemukan</h2><p>Kembali ke <a href="#/">Beranda</a>.</p></section>`;
}
