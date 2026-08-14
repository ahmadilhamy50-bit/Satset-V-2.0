import React from 'react';
import { Icons, SATSET_BRAND } from '../../lib/initialData';

export default function BerandaView({
  appData,
  counts,
  activeTheme,
  setShowAboutModal,
  setShowQuickScanModal,
  setActiveTab
}) {
  return (
    <div className="space-y-4">
      {/* Executive Summary Card */}
      <div className={`${activeTheme.card} text-white p-4 rounded-2xl shadow-md space-y-2 transition-colors duration-300 relative overflow-hidden`}>
        <div className="flex justify-between items-start relative z-10">
          <div>
            <span className="text-[11px] font-extrabold text-amber-300 tracking-wide block uppercase">{appData.pengaturan.namaSekolah}</span>
            <h2 className="text-lg font-bold">Ringkasan Operasional</h2>
          </div>
          <button 
            onClick={() => setShowAboutModal(true)}
            className="text-[10px] bg-white/20 hover:bg-white/30 text-white px-2 py-1 rounded-lg backdrop-blur-sm font-semibold flex items-center gap-1 border border-white/20"
          >
            <span>{SATSET_BRAND.namaAplikasi}</span>
            <Icons.Info size={12} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-2 relative z-10">
          <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <span className="text-[11px] opacity-90 font-medium block">Kas Operasional</span>
            <span className="text-base font-extrabold text-white">
              Rp {appData.kas.operasional.toLocaleString('id-ID')}
            </span>
          </div>

          <div className="bg-white/10 backdrop-blur-sm p-3 rounded-xl border border-white/10">
            <span className="text-[11px] opacity-90 font-medium block">Kas Infak ({100 - appData.pengaturan.rasioOpsPct}%)</span>
            <span className="text-base font-extrabold text-white">
              Rp {appData.kas.infak.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>

      {/* Scan QR Button */}
      <button
        onClick={() => setShowQuickScanModal(true)}
        className="w-full py-3.5 px-4 bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs rounded-2xl shadow-md flex items-center justify-between transition-all active:scale-[0.98] border border-slate-700"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
            <Icons.QrCode size={22} />
          </div>
          <div className="text-left">
            <span className="block text-sm font-bold">Pindai / Scan QR Aset</span>
            <span className="block text-[10px] text-slate-400 font-normal">Cek detail, lokasi & histori pemeliharaan aset secara instan</span>
          </div>
        </div>
        <span className="text-xs bg-emerald-500 text-slate-950 font-black px-2.5 py-1 rounded-lg">
          SCAN →
        </span>
      </button>

      {/* Counters */}
      <div className="grid grid-cols-2 gap-3">
        <div 
          onClick={() => setActiveTab('inventaris')}
          className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer space-y-2"
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-600 uppercase">Inventaris</span>
            <span className={`p-1 ${activeTheme.badge} rounded-lg`}><Icons.Box size={16} /></span>
          </div>
          <div>
            <span className="text-xl font-extrabold text-slate-800">{counts.totalAset}</span>
            <span className="text-xs text-slate-500"> Unit Aset</span>
          </div>
          <div className="flex gap-2 text-[10px] font-bold">
            <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">✅ {counts.baik} Baik</span>
            <span className="text-rose-700 bg-rose-50 px-2 py-0.5 rounded-md">⚠️ {counts.rusak + counts.perbaikan} Perlu</span>
          </div>
        </div>

        <div 
          onClick={() => setActiveTab('pemeliharaan')}
          className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer space-y-2"
        >
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-600 uppercase">Pemeliharaan</span>
            <span className="p-1 bg-amber-50 text-amber-600 rounded-lg"><Icons.Wrench size={16} /></span>
          </div>
          <div>
            <span className="text-xl font-extrabold text-slate-800">{counts.woDiproses + counts.woBaru}</span>
            <span className="text-xs text-slate-500"> WO Aktif</span>
          </div>
          <div className="flex gap-1.5 text-[10px] font-bold">
            <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md">🟡 {counts.woDiproses} Proses</span>
            <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md">🟢 {counts.woSelesai} Selesai</span>
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className={`p-1.5 ${activeTheme.badge} rounded-lg`}>
              <Icons.History size={16} />
            </span>
            <div>
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Aktivitas Terkini</h3>
              <p className="text-[10px] text-slate-500">Log mutasi, WO & kas sekolah</p>
            </div>
          </div>
        </div>

        <div className="space-y-2.5 divide-y divide-slate-100">
          {appData.aktivitasTerkini.map((akt) => (
            <div key={akt.id} className="pt-2.5 first:pt-0 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-sm shrink-0 mt-0.5 border border-slate-200">
                {akt.ikon}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-baseline gap-2">
                  <h4 className="text-xs font-bold text-slate-800 truncate">{akt.judul}</h4>
                  <span className="text-[10px] text-slate-400 shrink-0 font-medium">{akt.waktu}</span>
                </div>
                <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-snug">{akt.deskripsi}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}