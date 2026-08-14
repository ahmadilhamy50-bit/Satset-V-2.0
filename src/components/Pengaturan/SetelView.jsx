import React, { useRef } from 'react';
import { Icons, SATSET_BRAND, themePresets } from '../../lib/initialData';

export default function SetelView({
  appData,
  setAppData,
  role,
  activeTheme,
  currentThemeKey,
  handleThemeChange,
  openAccordion,
  toggleAccordion,
  newReqNama,
  setNewReqNama,
  newReqJabatan,
  setNewReqJabatan,
  newReqKontak,
  setNewReqKontak,
  handleAddRequester,
  handleDeleteRequester,
  newKatNama,
  setNewKatNama,
  handleAddKategori,
  handleDeleteKategori,
  handleExportBackup,
  handleImportRestore,
  setShowAboutModal
}) {
  const restoreFileInputRef = useRef(null);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-slate-800">Setel Pengaturan Sistem</h2>
        <p className="text-xs text-slate-500">Konfigurasi Profil, Tema, Master Data & Cadangan</p>
      </div>

      <div className="space-y-3">
        {/* SEKSI 0: TENTANG APLIKASI SATSET */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white rounded-2xl p-4 shadow-sm border border-emerald-700 space-y-3">
          <div className="flex items-center gap-3">
            <img 
              src={SATSET_BRAND.logoSrc} 
              alt="Logo SATSET" 
              className="w-12 h-12 object-contain bg-white/10 p-1 rounded-2xl border border-white/20 shrink-0" 
            />
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm font-black text-white uppercase tracking-wider">{SATSET_BRAND.namaAplikasi}</h3>
                <span className="bg-amber-400 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded uppercase">Official</span>
              </div>
              <p className="text-[10px] text-amber-300 font-bold">{SATSET_BRAND.tagline}</p>
              <p className="text-[10px] text-emerald-200 font-medium">{SATSET_BRAND.kepanjangan}</p>
            </div>
          </div>

          <p className="text-[11px] text-emerald-100/90 leading-snug bg-black/20 p-2.5 rounded-xl border border-white/10">
            {SATSET_BRAND.deskripsiResmi}
          </p>

          <div className="flex justify-between items-center text-[10px] font-bold text-emerald-200 pt-1">
            <span>{SATSET_BRAND.versi}</span>
            <button
              onClick={() => setShowAboutModal(true)}
              className="px-3 py-1 bg-amber-400 text-slate-950 rounded-lg hover:bg-amber-300 font-extrabold transition-colors shadow"
            >
              Buka Profil SATSET →
            </button>
          </div>
        </div>

        {/* SEKSI 1: PROFIL SEKOLAH */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleAccordion('profil')}
            className="w-full p-4 flex items-center justify-between text-left bg-white hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className={`p-2 ${activeTheme.badge} rounded-xl`}>
                <Icons.School size={18} />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  🏫 Profil Sekolah & Nisbah Infak
                </h3>
                <p className="text-[10px] text-slate-500">Nama sekolah & alokasi % kas infak</p>
              </div>
            </div>
            <Icons.ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 ${openAccordion === 'profil' ? 'rotate-180' : ''}`} />
          </button>

          {openAccordion === 'profil' && (
            <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/50">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama Sekolah</label>
                <input 
                  type="text"
                  value={appData.pengaturan.namaSekolah}
                  onChange={(e) => {
                    const val = e.target.value;
                    setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, namaSekolah: val } }));
                  }}
                  className="w-full p-2.5 bg-white border rounded-xl text-xs font-bold text-slate-800"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama Kepala Sekolah</label>
                  <input 
                    type="text"
                    value={appData.pengaturan.namaKepsek}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, namaKepsek: val } }));
                    }}
                    className="w-full p-2 bg-white border rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">NIP Kepala Sekolah</label>
                  <input 
                    type="text"
                    value={appData.pengaturan.nipKepsek}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, nipKepsek: val } }));
                    }}
                    className="w-full p-2 bg-white border rounded-xl text-xs font-mono text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama Wk. Sarpras / Pengelola</label>
                  <input 
                    type="text"
                    value={appData.pengaturan.namaPengelola}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, namaPengelola: val } }));
                    }}
                    className="w-full p-2 bg-white border rounded-xl text-xs font-semibold text-slate-800"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">NIP Wk. Sarpras / Pengelola</label>
                  <input 
                    type="text"
                    value={appData.pengaturan.nipPengelola}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, nipPengelola: val } }));
                    }}
                    className="w-full p-2 bg-white border rounded-xl text-xs font-mono text-slate-800"
                  />
                </div>
              </div>

              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl space-y-2">
                <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                  <Icons.Info size={16} />
                  <span>Aturan Nisbah Kas Infak</span>
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex justify-between font-bold text-indigo-900">
                    <span>Porsi Kas Ops: {appData.pengaturan.rasioOpsPct}%</span>
                    <span>Porsi Kas Infak: {100 - appData.pengaturan.rasioOpsPct}%</span>
                  </div>

                  <input 
                    type="range"
                    min="0"
                    max="100"
                    step="5"
                    value={appData.pengaturan.rasioOpsPct}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, rasioOpsPct: val } }));
                    }}
                    className="w-full accent-indigo-700 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* SEKSI 2: TEMA TAMPILAN */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleAccordion('tema')}
            className="w-full p-4 flex items-center justify-between text-left bg-white hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className={`p-2 ${activeTheme.badge} rounded-xl`}>
                <Icons.Palette size={18} />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  🎨 Preset Tema Tampilan
                </h3>
                <p className="text-[10px] text-slate-500">Pilih skema warna khusus perangkat HP ini</p>
              </div>
            </div>
            <Icons.ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 ${openAccordion === 'tema' ? 'rotate-180' : ''}`} />
          </button>

          {openAccordion === 'tema' && (
            <div className="p-4 border-t border-slate-100 space-y-2 bg-slate-50/50">
              {Object.values(themePresets).map((preset) => (
                <button
                  key={preset.key}
                  onClick={() => handleThemeChange(preset.key)}
                  className={`p-3 w-full rounded-2xl border flex items-center justify-between transition-all ${
                    currentThemeKey === preset.key 
                      ? `${preset.border} border-2 bg-white shadow-sm` 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-xl ${preset.card} flex items-center justify-center text-white text-xs shadow-sm font-bold`}>
                      Aa
                    </div>
                    <div className="text-left">
                      <span className="font-extrabold text-xs text-slate-800 block">{preset.nama}</span>
                      <span className="text-[10px] text-slate-500 font-medium">Klik untuk terapkan</span>
                    </div>
                  </div>

                  {currentThemeKey === preset.key && (
                    <span className="text-[10px] bg-slate-900 text-white px-2.5 py-1 rounded-full font-bold">
                      Aktif ✓
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* SEKSI 3: MASTER DATA PEMOHON */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleAccordion('requester')}
            className="w-full p-4 flex items-center justify-between text-left bg-white hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className={`p-2 ${activeTheme.badge} rounded-xl`}>
                <Icons.UserCheck size={18} />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  👥 Master Data Pemohon (Requester)
                </h3>
                <p className="text-[10px] text-slate-500">Kelola unit & penanggung jawab tiket WO</p>
              </div>
            </div>
            <Icons.ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 ${openAccordion === 'requester' ? 'rotate-180' : ''}`} />
          </button>

          {openAccordion === 'requester' && (
            <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/50">
              <form onSubmit={handleAddRequester} className="p-3 bg-white rounded-2xl border border-slate-200 space-y-2 text-xs shadow-sm">
                <span className="font-bold text-slate-700 text-[11px] block">+ Tambah Pemohon Baru</span>
                <div className="grid grid-cols-2 gap-2">
                  <input 
                    type="text"
                    placeholder="Nama Lengkap"
                    value={newReqNama}
                    onChange={(e) => setNewReqNama(e.target.value)}
                    className="p-2 bg-slate-50 border rounded-xl font-medium text-xs text-slate-800"
                  />
                  <input 
                    type="text"
                    placeholder="Jabatan / Unit"
                    value={newReqJabatan}
                    onChange={(e) => setNewReqJabatan(e.target.value)}
                    className="p-2 bg-slate-50 border rounded-xl font-medium text-xs text-slate-800"
                  />
                </div>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="No. HP / Kontak"
                    value={newReqKontak}
                    onChange={(e) => setNewReqKontak(e.target.value)}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-medium text-xs text-slate-800"
                  />
                  <button 
                    type="submit"
                    className={`px-3 py-2 ${activeTheme.button} font-bold rounded-xl text-xs shrink-0 flex items-center gap-1 shadow`}
                  >
                    <Icons.Plus size={14} /> Simpan
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {appData.requesterList.map((req) => (
                  <div key={req.id} className="p-2.5 bg-white border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                    <div>
                      <h4 className="font-bold text-slate-800 text-xs">{req.nama}</h4>
                      <p className="text-[10px] text-slate-500">{req.jabatan} • Kontak: {req.kontak}</p>
                    </div>
                    {role === 'admin' && (
                      <button
                        onClick={() => handleDeleteRequester(req.id, req.nama)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Hapus Pemohon"
                      >
                        <Icons.Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* SEKSI 4: MASTER KATEGORI ASET */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleAccordion('kategori')}
            className="w-full p-4 flex items-center justify-between text-left bg-white hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className={`p-2 ${activeTheme.badge} rounded-xl`}>
                <Icons.Tag size={18} />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  🏷️ Master Data Kategori Aset
                </h3>
                <p className="text-[10px] text-slate-500">Kelola kelompok jenis inventaris sekolah</p>
              </div>
            </div>
            <Icons.ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 ${openAccordion === 'kategori' ? 'rotate-180' : ''}`} />
          </button>

          {openAccordion === 'kategori' && (
            <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/50">
              <form onSubmit={handleAddKategori} className="p-3 bg-white rounded-2xl border border-slate-200 space-y-2 text-xs shadow-sm">
                <span className="font-bold text-slate-700 text-[11px] block">+ Tambah Kategori Aset Baru</span>
                <div className="flex gap-2">
                  <input 
                    type="text"
                    placeholder="Contoh: Meubelair / Mebel"
                    value={newKatNama}
                    onChange={(e) => setNewKatNama(e.target.value)}
                    className="w-full p-2 bg-slate-50 border rounded-xl font-medium text-xs text-slate-800"
                  />
                  <button 
                    type="submit"
                    className={`px-3 py-2 ${activeTheme.button} font-bold rounded-xl text-xs shrink-0 flex items-center gap-1 shadow`}
                  >
                    <Icons.Plus size={14} /> Simpan
                  </button>
                </div>
              </form>

              <div className="space-y-1.5">
                {appData.kategoriAsetList.map((kat, idx) => (
                  <div key={idx} className="p-2.5 bg-white border border-slate-200 rounded-xl flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-800">{kat}</span>
                    {role === 'admin' && (
                      <button
                        onClick={() => handleDeleteKategori(kat)}
                        className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Hapus Kategori"
                      >
                        <Icons.Trash2 size={16} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* SEKSI 5: BACKUP & RESTORE */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden transition-all">
          <button
            type="button"
            onClick={() => toggleAccordion('backup')}
            className="w-full p-4 flex items-center justify-between text-left bg-white hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <span className={`p-2 ${activeTheme.badge} rounded-xl`}>
                <Icons.Database size={18} />
              </span>
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">
                  💾 Pusat Cadangan & Pemulihan Data
                </h3>
                <p className="text-[10px] text-slate-500">Ekspor/impor seluruh data aplikasi ke berkas JSON</p>
              </div>
            </div>
            <Icons.ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 ${openAccordion === 'backup' ? 'rotate-180' : ''}`} />
          </button>

          {openAccordion === 'backup' && (
            <div className="p-4 border-t border-slate-100 space-y-3 bg-slate-50/50">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleExportBackup}
                  className={`py-2.5 px-3 ${activeTheme.button} font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors`}
                >
                  <Icons.Download size={16} /> Unduh Backup (JSON)
                </button>

                <button
                  onClick={() => restoreFileInputRef.current && restoreFileInputRef.current.click()}
                  className="py-2.5 px-3 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Icons.Upload size={16} /> Pulihkan Data (Restore)
                </button>

                <input
                  type="file"
                  ref={restoreFileInputRef}
                  onChange={handleImportRestore}
                  accept=".json"
                  className="hidden"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}