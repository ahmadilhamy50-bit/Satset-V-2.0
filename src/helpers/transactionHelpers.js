// ============================================================
// 📁 helpers/transactionHelpers.js
// 📝 DESKRIPSI: Helper untuk formatting data transaksi
// ============================================================

/**
 * Format data pemasukan dari Supabase ke format UI
 * @param {Object} item - Data dari Supabase
 * @returns {Object} Data terformat untuk UI
 */
export const formatPemasukan = (item) => ({
  id: item.id,
  no: item.no_referensi || `IN-${item.id?.slice(0, 6) || '000000'}`,
  tgl: item.tanggal,
  tipe: 'penerimaan',
  nominal: Number(item.jumlah_total || 0),
  ket: item.keterangan || 'Penerimaan Kas',
  detailKas: item.kas?.nama_kas || 'Kas Operasional'
});

/**
 * Format data pengeluaran dari Supabase ke format UI
 * @param {Object} item - Data dari Supabase
 * @returns {Object} Data terformat untuk UI
 */
export const formatPengeluaran = (item) => ({
  id: item.id,
  no: item.no_kwitansi || `OUT-${item.id?.slice(0, 6) || '000000'}`,
  tgl: item.tanggal,
  tipe: 'pengeluaran',
  nominal: Number(item.jumlah || 0),
  totalNominal: Number(item.jumlah || 0),
  ket: item.keterangan || 'Pengeluaran Kas',
  detailKas: item.kas?.nama_kas || 'Kas Operasional'
});

/**
 * Format data mutasi kas dari Supabase ke format UI
 * @param {Object} item - Data dari Supabase
 * @returns {Object} Data terformat untuk UI
 */
export const formatMutasiKas = (item) => ({
  id: item.id,
  no: `MUT-${item.id?.slice(0, 6) || '000000'}`,
  tgl: item.tanggal,
  tipe: item.jenis_mutasi === 'MASUK' ? 'penerimaan' : 'pengeluaran',
  nominal: Number(item.jumlah || 0),
  ket: item.keterangan || 'Mutasi Kas',
  detailKas: item.kas?.nama_kas || 'Kas'
});

/**
 * Format transaksi untuk aktivitas terkini (dashboard)
 * @param {Object} t - Data transaksi
 * @returns {Object} Data terformat untuk aktivitas terkini
 */
export const formatAktivitasTerkini = (t) => ({
  id: `act-${t.id}`,
  ikon: t.tipe === 'penerimaan' ? '📥' : '📤',
  judul: t.tipe === 'penerimaan' ? `Pemasukan: ${t.ket}` : `Pengeluaran: ${t.ket}`,
  deskripsi: `${t.detailKas} • Rp ${t.nominal.toLocaleString('id-ID')}`,
  waktu: t.tgl ? new Date(t.tgl).toLocaleDateString('id-ID') : 'Baru saja'
});