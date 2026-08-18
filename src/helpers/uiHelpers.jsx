// ============================================================
// 📁 helpers/uiHelpers.jsx
// 📝 DESKRIPSI: Helper untuk komponen UI kecil
// ============================================================
import React from 'react';

/**
 * Render badge kondisi aset
 * @param {string} kondisiRaw - Kondisi aset (baik, rusak, dll)
 * @returns {JSX.Element} Badge dengan warna sesuai kondisi
 */
export const renderBadgeKondisi = (kondisiRaw) => {
  const k = (kondisiRaw || '').toLowerCase();

  if (k.includes('baik')) {
    return (
      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md text-[9px] font-extrabold uppercase shrink-0">
        🟢 BAIK
      </span>
    );
  }
  if (k.includes('ringan') || k.includes('perbaikan')) {
    return (
      <span className="px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-md text-[9px] font-extrabold uppercase shrink-0 shadow-sm">
        🟡 RUSAK RINGAN
      </span>
    );
  }
  if (k.includes('berat') || k.includes('rusak')) {
    return (
      <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded-md text-[9px] font-extrabold uppercase shrink-0">
        🔴 RUSAK BERAT
      </span>
    );
  }
  if (k.includes('dihapus')) {
    return (
      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 line-through rounded-md text-[9px] font-extrabold uppercase shrink-0">
        ⚪ DIHAPUSKAN
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[9px] font-extrabold uppercase shrink-0">
      {kondisiRaw}
    </span>
  );
};

/**
 * Format mata uang Rupiah
 * @param {number} amount - Nominal yang akan diformat
 * @returns {string} Format Rupiah (contoh: Rp 1.000.000)
 */
export const formatRupiah = (amount) => {
  const num = Number(amount) || 0;
  return `Rp ${num.toLocaleString('id-ID')}`;
};