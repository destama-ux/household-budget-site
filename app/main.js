// KasRumah — a household budget site on hash routes, all state held in this page.
// The seed data lives in data.js; transactions added on the Transaksi page and budgets edited on
// the Rencana page live in `state` here, and every page re-renders from it, so a change anywhere
// shows up everywhere. Nothing is fetched: the site works fully offline from its own files.
//
//   #/            dashboard      #/transaksi   the ledger + add form
//   #/grafik      charts         #/rencana     savings goals + budget editor
//
// window.__shotReady is false while a page renders and true once it is on screen, so a screenshot
// script knows when to capture.

import { categories, goals, incomeSources, seedTransactions } from './data.js';
import { chartsPage, dashboard, missing, planPage, transactionsPage, txRow } from './views.js';

const state = {
  txs: seedTransactions.map((t, i) => ({ ...t, id: i + 1 })),
  budgets: Object.fromEntries(categories.map((c) => [c.id, c.budget])),
};
let nextId = state.txs.length + 1;

const app = document.getElementById('app');
const titles = { '': 'Beranda', transaksi: 'Transaksi', grafik: 'Grafik', rencana: 'Rencana' };

function fillCategoryOptions(kind) {
  const sel = document.getElementById('f-cat');
  if (!sel) return;
  const list = kind === 'masuk' ? incomeSources : kind === 'tabung' ? goals : categories;
  sel.innerHTML = list.map((c) => `<option value="${c.id}">${c.label}</option>`).join('');
}

function wireLedger() {
  const form = document.getElementById('tx-form');
  if (!form) return;
  fillCategoryOptions('keluar');
  document.getElementById('f-kind').addEventListener('change', (e) => fillCategoryOptions(e.target.value));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const fd = new FormData(form);
    const amount = Number(fd.get('amount'));
    if (!amount || amount <= 0) return;
    state.txs.push({
      id: nextId++,
      date: String(fd.get('date') || '2026-11-26'),
      note: String(fd.get('note') || 'Transaksi').trim(),
      kind: String(fd.get('kind')),
      category: String(fd.get('category')),
      amount,
    });
    render();
  });
  document.getElementById('f-filter').addEventListener('change', (e) => {
    const want = e.target.value;
    const list = [...state.txs].sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)
      .filter((t) => !want || t.category === want);
    document.getElementById('tx-list').innerHTML = list.map((t) => txRow(t, true)).join('') || '<li class="tx">Tidak ada catatan pada kategori ini.</li>';
  });
  document.getElementById('tx-list').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-del]');
    if (!btn) return;
    state.txs = state.txs.filter((t) => t.id !== Number(btn.dataset.del));
    render();
  });
}

function wirePlan() {
  document.querySelectorAll('[data-budget]').forEach((input) => {
    input.addEventListener('change', () => {
      const v = Number(input.value);
      if (Number.isFinite(v) && v >= 0) state.budgets[input.dataset.budget] = v;
      render();
    });
  });
}

function render() {
  window.__shotReady = false;
  const route = location.hash.replace(/^#\//, '').split('/')[0];
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('on', a.dataset.route === route));
  document.title = `KasRumah — ${titles[route] ?? 'Tidak ditemukan'}`;
  app.innerHTML =
    route === '' ? dashboard(state) :
    route === 'transaksi' ? transactionsPage(state) :
    route === 'grafik' ? chartsPage(state) :
    route === 'rencana' ? planPage(state) : missing();
  if (route === 'transaksi') wireLedger();
  if (route === 'rencana') wirePlan();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
