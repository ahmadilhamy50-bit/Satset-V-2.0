// src/components/Eksekutif/EksekutifView.jsx
import React, { useMemo } from 'react';

export default function EksekutifView({ appData }) {
  // 1. Kalkulasi Keuangan Real-time
  const totalOps = useMemo(() => appData.kas?.operasional || 0, [appData.kas]);
  const totalInfak = useMemo(() => appData.kas?.infak || 0, [appData.kas]);

  // 2. Kalkulasi Inventaris
  const totalAsetCount = useMemo(() => (appData.inventaris || []).length, [appData.inventaris]);
  const totalNilaiAset = useMemo(() => {
    return (appData.inventaris || []).reduce((acc, inv) => acc + (Number(inv.hargaPerolehan || inv.harga || 0)), 0);
  }, [appData.inventaris]);

  const kondisiBaik = useMemo(() => {
    return (appData.inventaris || []).filter(i => (i.kondisi || '').toLowerCase() === 'baik').length;
  }, [appData.inventaris]);

  const kondisiRusak = useMemo(() => {
    return (appData.inventaris || []).filter(i => (i.kondisi || '').toLowerCase().includes('rusak') || (i.kondisi || '').toLowerCase().includes('perbaikan')).length;
  }, [appData.inventaris]);

  // 3. Kalkulasi Pemeliharaan Sarpras (WO)
  const woList = useMemo(() => appData.pemeliharaan || [], [appData.pemeliharaan]);
  const woProses = useMemo(() => woList.filter(w => w.status === 'diproses').length, [woList]);
  const woDitunda = useMemo(() => woList.filter(w => w.status === 'ditunda').length, [woList]);
  const woSelesai = useMemo(() => woList.filter(w => w.status === 'selesai').length, [woList]);
  const totalBiayaWo = useMemo(() => woList.reduce((acc, w) => acc + (Number(w.biaya) || 0), 0), [woList]);

  // 4. Log Aktivitas Terakhir (Gabungan Keuangan, Inventaris & Sarpras)
  const recentActivities = useMemo(() => {
    const list = [];

    // Aktivitas Transaksi Keuangan
    (appData.transaksi || []).slice(0, 3).forEach(trx => {
      list.push({
        id: `trx-${trx.id}`,
        tipe: 'keuangan',
        judul: trx.ket || 'Mutasi Keuangan',
        sub: `Kas Target: ${trx.detailKas} • Rp ${(trx.nominal || 0).toLocaleString('id-ID')}`,
        tgl: trx.tgl,
        badgeBg: trx.tipe === 'penerimaan' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-rose-100 text-rose-800 border-rose-200',
        icon: trx.tipe === 'penerimaan' ? '💰' : '💸',
        label: trx.tipe === 'penerimaan' ? 'Pemasukan' : 'Pengeluaran'
      });
    });

    // Aktivitas Permintaan / Penanganan WO Sarpras
    (appData.pemeliharaan || []).slice(0, 3).forEach(wo => {
      list.push({
        id: `wo-${wo.id}`,
        tipe: 'sarpras',
        judul: `WO: ${wo.fasilitas}`,
        sub: `Pemohon: ${wo.dimintaOleh} • Status: ${wo.status.toUpperCase()}`,
        tgl: wo.tglPermintaan,
        badgeBg: 'bg-indigo-100 text-indigo-800 border-indigo-200',
        icon: '🛠️',
        label: 'Sarpras WO'
      });
    });

    // Aktivitas Aset Inventaris
    (appData.inventaris || []).slice(0, 3).forEach(inv => {
      list.push({
        id: `inv-${inv.id}`,
        tipe: 'inventaris',
        judul: `Aset: ${inv.nama}`,
        sub: `Lokasi: ${inv.lokasi} • Kondisi: ${inv.kondisi}`,
        tgl: inv.tahun ? `${inv.tahun}-01-01` : 'Terbaru',
        badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
        icon: '📦',
        label: 'Inventaris'
      });
    });

    // Urutkan berdasarkan tanggal terbaru
    return list.sort((a, b) => new Date(b.tgl) - new Date(a.tgl)).slice(0, 5);
  }, [appData]);

  return (
    <div className="space-y-4 pb-20 font-sans">
      
      {/* 👑 HEADER EXEKUTIF (Pastel Ceria Gradient) */}
      <div className="bg-gradient-to-r from-teal-800 via-emerald-800 to-slate-900 text-white p-4 rounded-3xl shadow-lg border border-teal-700/50 space-y-2 relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-28 h-28 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex justify-between items-center relative z-10">
          <span className="text-[10px] font-extrabold uppercase tracking-wider bg-emerald-400/20 text-emerald-200 px-3 py-1 rounded-full border border-emerald-400/30 shadow-sm backdrop-blur-md">
            👑 Pemantauan Eksekutif
          </span>
          <span className="text-[10px] font-semibold text-teal-100/80">
            {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' })}
          </span>
        </div>
        
        <div className="pt-1 relative z-10">
          <h2 className="text-xl font-black tracking-tight text-white">Dashboard Kepala Sekolah</h2>
          <p className="text-xs text-teal-100/90 font-medium">Transparansi Keuangan, Asset & Pemeliharaan Sarpras</p>
        </div>
      </div>

      {/* 💳 SEKSI 1: STATUS KAS (Pastel Mint & Soft Indigo) */}
      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-black text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <span>💳</span> Saldo Kas Real-time
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Card Kas Operasional */}
          <div className="bg-gradient-to-br from-emerald-50 to-teal-100/70 p-4 rounded-2xl border border-emerald-200/80 shadow-sm space-y-1 relative overflow-hidden">
            <span className="text-[10px] text-emerald-800 font-extrabold uppercase tracking-wide block">
              Kas Operasional
            </span>
            <p className="text-base font-black text-emerald-950">
              Rp {totalOps.toLocaleString('id-ID')}
            </p>
            <div className="text-[9px] text-emerald-700 font-bold pt-1 border-t border-emerald-200/60 flex items-center justify-between">
              <span>Status Operasional</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
          </div>

          {/* Card Kas Infak */}
          <div className="bg-gradient-to-br from-indigo-50 to-purple-100/70 p-4 rounded-2xl border border-indigo-200/80 shadow-sm space-y-1 relative overflow-hidden">
            <span className="text-[10px] text-indigo-800 font-extrabold uppercase tracking-wide block">
              Kas Infak / Keagamaan
            </span>
            <p className="text-base font-black text-indigo-950">
              Rp {totalInfak.toLocaleString('id-ID')}
            </p>
            <div className="text-[9px] text-indigo-700 font-bold pt-1 border-t border-indigo-200/60 flex items-center justify-between">
              <span>Swakelola Keagamaan</span>
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
            </div>
          </div>
        </div>
      </div>

      {/* 📦 SEKSI 2: INVENTARIS & ASSET (Pastel Rose & Sky) */}
      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-black text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <span>📦</span> Ringkasan Aset Sekolah
          </h3>
        </div>

        <div className="bg-gradient-to-br from-slate-50 to-sky-50/50 p-4 rounded-2xl border border-sky-100 shadow-sm space-y-3">
          <div className="grid grid-cols-2 gap-2 text-xs border-b border-sky-100 pb-3">
            <div className="p-3 bg-white/80 rounded-xl border border-slate-100 space-y-0.5 shadow-2xs">
              <span className="text-[10px] text-slate-500 font-bold block">Total Unit Aset</span>
              <span className="text-base font-black text-slate-800">{totalAsetCount} <span className="text-xs font-normal text-slate-500">Barang</span></span>
            </div>
            <div className="p-3 bg-white/80 rounded-xl border border-slate-100 space-y-0.5 text-right shadow-2xs">
              <span className="text-[10px] text-slate-500 font-bold block">Estimasi Valuasi</span>
              <span className="text-xs font-black text-teal-700 block mt-1">Rp {totalNilaiAset.toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div className="flex items-center justify-between p-2.5 bg-emerald-100/60 border border-emerald-200/70 text-emerald-900 rounded-xl font-bold">
              <span className="flex items-center gap-1">🟢 Baik</span>
              <span className="text-xs font-black bg-white/80 px-2 py-0.5 rounded-lg border border-emerald-200">{kondisiBaik}</span>
            </div>
            <div className="flex items-center justify-between p-2.5 bg-rose-100/60 border border-rose-200/70 text-rose-900 rounded-xl font-bold">
              <span className="flex items-center gap-1">🔴 Rusak</span>
              <span className="text-xs font-black bg-white/80 px-2 py-0.5 rounded-lg border border-rose-200">{kondisiRusak}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 🛠️ SEKSI 3: WORK ORDER SARPRAS (Pastel Amber & Soft Yellow) */}
      <div className="space-y-2">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-black text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <span>🛠️</span> Pemeliharaan Sarpras (WO)
          </h3>
        </div>

        <div className="bg-gradient-to-br from-amber-50/60 to-orange-50/40 p-4 rounded-2xl border border-amber-200/70 shadow-sm space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
            <div className="p-2.5 bg-white/80 border border-sky-200/70 text-sky-900 rounded-xl shadow-2xs">
              <span className="block text-sm font-black text-sky-700">{woProses}</span>
              <span>🔵 Proses</span>
            </div>
            <div className="p-2.5 bg-white/80 border border-amber-200/70 text-amber-900 rounded-xl shadow-2xs">
              <span className="block text-sm font-black text-amber-700">{woDitunda}</span>
              <span>🟡 Ditunda</span>
            </div>
            <div className="p-2.5 bg-white/80 border border-emerald-200/70 text-emerald-900 rounded-xl shadow-2xs">
              <span className="block text-sm font-black text-emerald-700">{woSelesai}</span>
              <span>🟢 Selesai</span>
            </div>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-amber-200/60 text-xs">
            <span className="text-slate-600 font-bold text-[11px]">Total Biaya Perbaikan:</span>
            <span className="font-extrabold text-slate-900 bg-white/80 px-2.5 py-1 rounded-lg border border-amber-200">
              Rp {totalBiayaWo.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      {/* 🕒 SEKSI 4: KARTU RIWAYAT AKTIVITAS TERAKHIR (Fitur Baru) */}
      <div className="space-y-2 pt-1">
        <div className="flex justify-between items-center px-1">
          <h3 className="text-xs font-black text-slate-600 uppercase tracking-wider flex items-center gap-1.5">
            <span>🕒</span> Log Aktivitas Terakhir
          </h3>
          <span className="text-[10px] font-bold text-slate-400">Terbaru & Real-time</span>
        </div>

        <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2.5">
          {recentActivities.length > 0 ? (
            recentActivities.map((act) => (
              <div key={act.id} className="p-2.5 bg-slate-50/80 hover:bg-slate-100/80 rounded-xl border border-slate-100 transition-colors flex items-start justify-between gap-2.5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="text-base shrink-0 p-1 bg-white rounded-lg border border-slate-200/80 shadow-2xs">
                    {act.icon}
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded border ${act.badgeBg}`}>
                        {act.label}
                      </span>
                      <h4 className="font-bold text-xs text-slate-800 truncate">{act.judul}</h4>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium truncate mt-0.5">
                      {act.sub}
                    </p>
                  </div>
                </div>
                <span className="text-[9px] font-mono text-slate-400 shrink-0 font-semibold pt-0.5">
                  {act.tgl}
                </span>
              </div>
            ))
          ) : (
            <p className="text-xs text-slate-400 py-4 text-center italic">Belum ada riwayat aktivitas tercatat.</p>
          )}
        </div>
      </div>

      {/* FOOTER INFORMASI */}
      <div className="bg-slate-100/80 p-3 rounded-2xl border border-slate-200/80 text-center space-y-0.5">
        <p className="text-[10px] text-slate-500 font-bold">
          ⚡ Terhubung langsung dengan basis data Supabase PWA SATSET.
        </p>
      </div>

    </div>
  );
}