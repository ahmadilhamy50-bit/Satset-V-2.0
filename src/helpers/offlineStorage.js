// ============================================================
// 📁 helpers/offlineStorage.js
// 📝 DESKRIPSI: Helper untuk penyimpanan offline (localStorage)
// 🔜 NANTI: Upgrade ke IndexedDB
// ============================================================

const OFFLINE_QUEUE_KEY = 'satset_pending_transactions';

/**
 * Simpan transaksi ke antrian offline
 * @param {string} type - 'penerimaan' atau 'pengeluaran'
 * @param {Object} payload - Data transaksi
 */
export const saveToOfflineQueue = (type, payload) => {
  const queue = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
  queue.push({ 
    id: `offline-${Date.now()}`, 
    type, 
    payload,
    timestamp: new Date().toISOString()
  });
  localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(queue));
};

/**
 * Ambil semua transaksi dari antrian offline
 * @returns {Array} Array of offline transactions
 */
export const getOfflineQueue = () => {
  return JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
};

/**
 * Hapus semua antrian offline (setelah sync berhasil)
 */
export const clearOfflineQueue = () => {
  localStorage.removeItem(OFFLINE_QUEUE_KEY);
};

/**
 * Dapatkan jumlah transaksi pending
 * @returns {number} Jumlah transaksi yang menunggu sync
 */
export const getPendingCount = () => {
  return getOfflineQueue().length;
};