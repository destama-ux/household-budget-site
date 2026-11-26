// KasRumah seed data — the Prasetyo household, Jakarta, November 2026.
// Every figure on the site is computed from these lists at render time, so the dashboard, the charts
// and the plan page can never disagree with each other. Amounts are whole rupiah.

export const household = {
  name: 'Keluarga Prasetyo',
  city: 'Jakarta',
  monthLabel: 'November 2026',
  members: '2 dewasa · 1 anak',
};

// Monthly spending categories, each with the budget the family set for it and the colour the
// charts use for it everywhere on the site.
export const categories = [
  { id: 'makanan',    label: 'Makanan & Dapur',      budget: 3200000, color: '#e07a3f' },
  { id: 'transportasi', label: 'Transportasi',       budget: 1100000, color: '#3f7fe0' },
  { id: 'tagihan',    label: 'Tagihan & Utilitas',   budget: 1450000, color: '#7a5fd0' },
  { id: 'rumah',      label: 'Belanja Rumah',        budget: 900000,   color: '#3fa66a' },
  { id: 'kesehatan',  label: 'Kesehatan',            budget: 600000,   color: '#d0557a' },
  { id: 'pendidikan', label: 'Pendidikan',           budget: 1300000,  color: '#2a9d8f' },
  { id: 'hiburan',    label: 'Hiburan & Gaya Hidup', budget: 800000,   color: '#c9962e' },
  { id: 'lain',       label: 'Lain-lain',            budget: 400000,   color: '#8a8f98' },
];

export const incomeSources = [
  { id: 'gaji', label: 'Gaji' },
  { id: 'usaha', label: 'Usaha Sampingan' },
  { id: 'lainnya', label: 'Lainnya' },
];

// kind: 'masuk' (income), 'keluar' (spending), 'tabung' (moved into savings — shown separately,
// not counted as spending). category matches a categories id for 'keluar', an incomeSources id
// for 'masuk', and a goals id for 'tabung'.
export const seedTransactions = [
  { date: '2026-11-01', note: 'Gaji bulanan — Bima',            kind: 'masuk',  category: 'gaji',       amount: 12500000 },
  { date: '2026-11-01', note: 'Kontrakan & iuran lingkungan',   kind: 'keluar', category: 'tagihan',    amount: 850000 },
  { date: '2026-11-02', note: 'Belanja bulanan di supermarket', kind: 'keluar', category: 'makanan',    amount: 685000 },
  { date: '2026-11-03', note: 'Bensin & e-toll seminggu',       kind: 'keluar', category: 'transportasi', amount: 300000 },
  { date: '2026-11-04', note: 'Token listrik 500 ribu',         kind: 'keluar', category: 'tagihan',    amount: 500000 },
  { date: '2026-11-05', note: 'SPP Nadia — November',           kind: 'keluar', category: 'pendidikan', amount: 950000 },
  { date: '2026-11-06', note: 'Pasar tradisional & sayur',      kind: 'keluar', category: 'makanan',    amount: 342000 },
  { date: '2026-11-07', note: 'Makan di luar sekeluarga',       kind: 'keluar', category: 'hiburan',    amount: 287000 },
  { date: '2026-11-08', note: 'Sabun, deterjen & alat bersih',  kind: 'keluar', category: 'rumah',      amount: 214000 },
  { date: '2026-11-09', note: 'Ojek online & parkir',           kind: 'keluar', category: 'transportasi', amount: 176000 },
  { date: '2026-11-10', note: 'Internet rumah 100 Mbps',        kind: 'keluar', category: 'tagihan',    amount: 349000 },
  { date: '2026-11-11', note: 'Ayam, telur & bumbu dapur',      kind: 'keluar', category: 'makanan',    amount: 298000 },
  { date: '2026-11-12', note: 'Les matematika Nadia',           kind: 'keluar', category: 'pendidikan', amount: 350000 },
  { date: '2026-11-13', note: 'Vitamin & obat di apotek',       kind: 'keluar', category: 'kesehatan',  amount: 186000 },
  { date: '2026-11-14', note: 'Proyek desain — klien kafe',     kind: 'masuk',  category: 'usaha',      amount: 1850000 },
  { date: '2026-11-14', note: 'Setor ke dana darurat',          kind: 'tabung', category: 'darurat',    amount: 2000000 },
  { date: '2026-11-15', note: 'Belanja mingguan di supermarket', kind: 'keluar', category: 'makanan',   amount: 512000 },
  { date: '2026-11-16', note: 'Servis motor & ganti oli',       kind: 'keluar', category: 'transportasi', amount: 385000 },
  { date: '2026-11-17', note: 'Air PDAM & iuran sampah',        kind: 'keluar', category: 'tagihan',    amount: 148000 },
  { date: '2026-11-18', note: 'Buku & alat tulis Nadia',        kind: 'keluar', category: 'pendidikan', amount: 132000 },
  { date: '2026-11-19', note: 'Setor ke tabungan liburan',      kind: 'tabung', category: 'liburan',    amount: 750000 },
  { date: '2026-11-20', note: 'Jajan & kopi akhir pekan',       kind: 'keluar', category: 'hiburan',    amount: 158000 },
  { date: '2026-11-21', note: 'Sayur & lauk di pasar',          kind: 'keluar', category: 'makanan',    amount: 276000 },
  { date: '2026-11-22', note: 'Lampu & perbaikan keran',        kind: 'keluar', category: 'rumah',      amount: 243000 },
  { date: '2026-11-23', note: 'Kontrol gigi Nadia',             kind: 'keluar', category: 'kesehatan',  amount: 300000 },
  { date: '2026-11-24', note: 'Jual kamera lama',               kind: 'masuk',  category: 'lainnya',    amount: 350000 },
  { date: '2026-11-25', note: 'Bensin & parkir',                kind: 'keluar', category: 'transportasi', amount: 214000 },
  { date: '2026-11-26', note: 'Belanja dapur akhir bulan',      kind: 'keluar', category: 'makanan',    amount: 431000 },
];

// Savings goals. monthly is what the family plans to set aside each month; saved is what is
// already there, including this month's 'tabung' transfers listed above.
export const goals = [
  { id: 'darurat', label: 'Dana Darurat',        target: 30000000, saved: 18750000, monthly: 2000000, note: '6× pengeluaran bulanan — jaring pengaman keluarga.' },
  { id: 'liburan', label: 'Liburan ke Yogyakarta', target: 8000000, saved: 5200000,  monthly: 750000,  note: 'Kereta, 4 malam penginapan, dan kuliner — Juni 2027.' },
  { id: 'laptop',  label: 'Laptop untuk Nadia',  target: 11500000, saved: 4600000,  monthly: 600000,  note: 'Untuk sekolah dan les desain — target Maret 2027.' },
];

// Six months of totals (juta rupiah) for the trend chart. November is the live month above.
export const history = [
  { month: 'Jun', income: 13.9, expense: 10.4 },
  { month: 'Jul', income: 14.2, expense: 11.1 },
  { month: 'Agu', income: 14.35, expense: 10.9 },
  { month: 'Sep', income: 14.35, expense: 11.6 },
  { month: 'Okt', income: 14.5, expense: 10.2 },
  { month: 'Nov', income: 14.7, expense: 8.29 },
];
