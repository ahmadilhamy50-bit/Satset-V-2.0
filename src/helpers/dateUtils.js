// ============================================================
// 📁 helpers/dateUtils.js
// 📝 DESKRIPSI: Helper untuk manipulasi tanggal
// ============================================================

/**
 * Dapatkan rentang tanggal mingguan untuk laporan
 * @param {number} weeksAgo - Jumlah minggu ke belakang (0 = minggu ini)
 * @returns {Object} { startStr, endStr, label }
 */
export function getPastWeekRange(weeksAgo = 0) {
  const now = new Date();
  const day = now.getDay();
  const diffToMonday = (day === 0 ? -6 : 1) - day;
  
  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday - (weeksAgo * 7));
  
  const saturday = new Date(monday);
  saturday.setDate(monday.getDate() + 5);

  return {
    startStr: monday.toISOString().slice(0, 10),
    endStr: saturday.toISOString().slice(0, 10),
    label: `Minggu (${monday.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} - ${saturday.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})`
  };
}

/**
 * Dapatkan rentang tanggal bulanan untuk laporan
 * @param {number} monthsAgo - Jumlah bulan ke belakang (0 = bulan ini)
 * @returns {Object} { startStr, endStr, label }
 */
export function getPastMonthRange(monthsAgo = 0) {
  const now = new Date();
  const targetDate = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();
  
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);

  return {
    startStr: firstDay.toISOString().slice(0, 10),
    endStr: lastDay.toISOString().slice(0, 10),
    label: targetDate.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })
  };
}

/**
 * Format waktu menjadi relatif (contoh: "2 jam yang lalu")
 * @param {string|Date} dateString - Timestamp dari database
 * @returns {string} String waktu relatif
 */
export function formatRelativeTime(dateString) {
  if (!dateString) return 'Baru saja';
  
  const now = new Date();
  const past = new Date(dateString);
  const diffInSeconds = Math.floor((now - past) / 1000);
  
  // Jika waktu kurang dari 60 detik
  if (diffInSeconds < 60) return 'Baru saja';
  
  const intervals = [
    { label: 'tahun', seconds: 31536000 },
    { label: 'bulan', seconds: 2592000 },
    { label: 'hari', seconds: 86400 },
    { label: 'jam', seconds: 3600 },
    { label: 'menit', seconds: 60 }
  ];
  
  for (const interval of intervals) {
    const count = Math.floor(diffInSeconds / interval.seconds);
    if (count >= 1) {
      // Format plural (jam/jam, hari/hari) dalam Bahasa Indonesia
      const plural = count > 1 ? '' : ''; // Bahasa Indonesia tidak pakai 's'
      return `${count} ${interval.label}${plural} lalu`;
    }
  }
  return 'Baru saja';
}