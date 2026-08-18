// ============================================================
// 📁 helpers/validationHelpers.js
// 📝 DESKRIPSI: Helper untuk validasi input
// ============================================================

/**
 * Validasi transaksi pemasukan
 * @param {Object} payload - Data transaksi
 * @returns {Object} { valid, message }
 */
export const validatePemasukan = (payload) => {
  const nominal = parseFloat(payload.nominal) || 0;
  
  if (nominal <= 0) {
    return { valid: false, message: 'Nominal pemasukan harus lebih dari 0' };
  }
  
  if (!payload.tanggal) {
    return { valid: false, message: 'Tanggal transaksi wajib diisi' };
  }
  
  return { valid: true, message: '' };
};

/**
 * Validasi transaksi pengeluaran
 * @param {Object} payload - Data transaksi
 * @returns {Object} { valid, message }
 */
export const validatePengeluaran = (payload) => {
  const total = parseFloat(payload.totalNominal) || 0;
  
  if (total <= 0) {
    return { valid: false, message: 'Total pengeluaran harus lebih dari 0' };
  }
  
  if (!payload.tanggal) {
    return { valid: false, message: 'Tanggal transaksi wajib diisi' };
  }
  
  if (payload.items && payload.items.some(i => !i.namaBarang?.trim())) {
    return { valid: false, message: 'Semua nama barang dalam rincian wajib diisi' };
  }
  
  return { valid: true, message: '' };
};

/**
 * Validasi aset baru
 * @param {Object} payload - Data aset
 * @returns {Object} { valid, message }
 */
export const validateAset = (payload) => {
  if (!payload.nama?.trim()) {
    return { valid: false, message: 'Nama barang wajib diisi' };
  }
  
  if (!payload.lokasiId) {
    return { valid: false, message: 'Pilih lokasi penempatan barang' };
  }
  
  return { valid: true, message: '' };
};