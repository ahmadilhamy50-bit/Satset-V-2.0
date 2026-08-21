import React, { useState, useRef } from 'react';
import { Icons, SATSET_BRAND, themePresets } from '../../lib/initialData';
import { supabase } from '../../lib/supabaseClient'; // ✅ TAMBAHKAN IMPORT SUPABASE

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
  setShowAboutModal,
  triggerToast // ✅ TAMBAHKAN PROPS triggerToast
}) {
  const restoreFileInputRef = useRef(null);

  const [isEditProfil, setIsEditProfil] = useState(false);
  // State untuk Modal Ubah Saldo Kas
  const [showSaldoModal, setShowSaldoModal] = useState(false);
  const [tempKasOps, setTempKasOps] = useState(appData?.kas?.operasional || 0);
  const [tempKasInfak, setTempKasInfak] = useState(appData?.kas?.infak || 0);

  // State Tambahan untuk Keamanan
  const [inputPin, setInputPin] = useState('');
  const [alasanPenyesuaian, setAlasanPenyesuaian] = useState('');
  
  // State Accordion & Modal Konfirmasi Reset
  const [isDatabaseAccordionOpen, setIsDatabaseAccordionOpen] = useState(false);
  const [showResetConfirmModal, setShowResetConfirmModal] = useState(false);
  const [confirmResetText, setConfirmResetText] = useState('');
  
  // ✅ TAMBAHKAN: State untuk loading
  const [isResetting, setIsResetting] = useState(false);

  // ============================================
  // 🗑️ FUNGSI RESET DATA DEMO (VERSI AMAN)
  // ============================================
  const handleResetDemoData = async () => {
    // Validasi input kosong
    if (!confirmResetText || confirmResetText.trim().toUpperCase() !== 'HAPUS') {
      alert('⚠️ Konfirmasi gagal. Silakan ketik "HAPUS" dengan benar.');
      return;
    }

    // Cegah double click
    if (isResetting) return;
    
    setIsResetting(true);

    try {
      console.log('🔄 Memulai proses reset data...');
      
      // ==========================================
      // 1. KOSONGKAN STATE REACT
      // ==========================================
      // Kita tetap menyimpan data Master (Pengaturan, Requester, Kategori, Lokasi)
      const emptyData = {
        ...appData,
        transaksi: [],
        inventaris: [],
        pemeliharaan: [],
        mutasiAsetHistory: [],
        aktivitasTerkini: [
          {
            id: 'akt-reset-' + Date.now(),
            jenis: 'sistem',
            ikon: '⚙️',
            judul: 'Sistem Diinisialisasi',
            deskripsi: 'Data demo telah dibersihkan. Aplikasi siap digunakan!',
            waktu: 'Baru saja'
          }
        ]
      };
      
      setAppData(emptyData);
      console.log('✅ State React dikosongkan');

      // ==========================================
      // 2. HAPUS DATA DI LOCAL STORAGE
      // ==========================================
      const storageKeys = [
        'satset_app_data',
        'satset_inventaris',
        'satset_transaksi',
        'satset_pemeliharaan',
        'satset_mutasiAsetHistory'
      ];
      
      storageKeys.forEach(key => {
        localStorage.removeItem(key);
        console.log(`🗑️ LocalStorage key dihapus: ${key}`);
      });
      
      // Simpan data kosong + flag reset
      localStorage.setItem('satset_app_data', JSON.stringify(emptyData));
      localStorage.setItem('satset_data_reset', 'true');
      localStorage.setItem('satset_data_version', Date.now().toString());
      console.log('✅ LocalStorage diperbarui dengan data kosong');

      // ==========================================
      // 3. HAPUS DATA DI SUPABASE (HANYA DATA TRANSAKSIONAL)
      // ==========================================
      console.log('🔄 Menghapus data Supabase (Hanya data transaksional)...');
      
      // ⚠️ PERBAIKAN PENTING: Hapus hanya tabel mutasi_kas, inventaris, dan pemeliharaan
      // Tabel referensi (kas, pengaturan, lokasi, asal_penerimaan, kategori_pengeluaran) TIDAK dihapus!
      const tableNames = ['mutasi_kas', 'inventaris', 'pemeliharaan'];
      
      const deletePromises = tableNames.map(table => 
        supabase.from(table).delete().neq('id', 0)
      );

      const results = await Promise.allSettled(deletePromises);
      
      // Cek hasil penghapusan
      let supabaseError = false;
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`❌ Gagal hapus tabel ${tableNames[index]}:`, result.reason);
          supabaseError = true;
        } else {
          console.log(`✅ Tabel ${tableNames[index]} berhasil dikosongkan`);
        }
      });

      // ==========================================
      // 4. TUTUP MODAL & RESET STATE
      // ==========================================
      setShowResetConfirmModal(false);
      setConfirmResetText('');

      // ==========================================
      // 5. NOTIFIKASI
      // ==========================================
      if (supabaseError) {
        const msg = '⚠️ Data lokal dibersihkan, namun terjadi kendala pada database Supabase. Saldo dan Master data aman.';
        alert(msg);
        if (triggerToast) triggerToast(msg);
      } else {
        const msg = '✅ Berhasil! Data demo dibersihkan. Saldo kas dan data master tetap aman.';
        alert(msg);
        if (triggerToast) triggerToast('🧹 Data demo berhasil dibersihkan! Saldo tetap aman.');
      }

      console.log('✅ Proses reset data selesai!');
      
    } catch (err) {
      console.error("❌ Gagal membersihkan data:", err);
      const msg = `⚠️ Gagal membersihkan data: ${err.message || 'Unknown error'}`;
      alert(msg);
      if (triggerToast) triggerToast(msg);
    } finally {
      setIsResetting(false);
    }
  };

  // ============================================
  // 🗑️ FUNGSI handleSaveProfil
  // ============================================
  const handleSaveProfil = async () => {
    try {
      const profil = appData?.pengaturan || {};

      // 💡 1. Ambil nilai slider (Porsi Kas Ops) dan konversi ke Porsi Infak
      const rasioOps = Number(profil.rasioOpsPct ?? 30); // default 30%
      const rasioInfak = Math.max(0, Math.min(100, 100 - rasioOps)); // porsi infak

      // 💡 2. Susun Payload. Kunci: Hanya kolom yang ada di tabel Supabase!
      // - rasio_infak_operasional diisi dengan porsi infak
      // - TIDAK mengirim rasio_ops_pct (kolom ini tidak ada di database)
      const payload = {
        nama_sekolah: profil.namaSekolah || '',
        nama_kepsek: profil.namaKepsek || '',
        nip_kepsek: profil.nipKepsek || '',
        nama_pengelola: profil.namaPengelola || '',
        nip_pengelola: profil.nipPengelola || '',
        rasio_infak_operasional: rasioInfak,
        created_at: savedData.created_at, // TAMBAHKAN INI
        updated_at: savedData.updated_at  // TAMBAHKAN INI
        // updated_at akan diisi otomatis oleh Supabase
      };

      let targetId = profil.id;

      // 💡 3. Jika ID belum ada di state, cari ID dari database
      if (!targetId) {
        const { data: existingData } = await supabase
          .from('pengaturan')
          .select('id')
          .limit(1)
          .maybeSingle();

        if (existingData?.id) {
          targetId = existingData.id;
        }
      }

      let savedData;

      // 💡 4. Eksekusi Simpan (Update jika ada ID, Insert jika belum)
      if (targetId) {
        const { data, error } = await supabase
          .from('pengaturan')
          .update(payload)
          .eq('id', targetId)
          .select()
          .single();

        if (error) throw error;
        savedData = data;
      } else {
        const { data, error } = await supabase
          .from('pengaturan')
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        savedData = data;
      }

      // 💡 5. Update state React agar UI slider tetap sinkron
      // Simpan rasio_infak_operasional dari DB sebagai rasioOpsPct di React
       setAppData(prev => ({
        ...prev,
        pengaturan: {
          id: savedData.id,
          namaSekolah: savedData.nama_sekolah || '',
          namaKepsek: savedData.nama_kepsek || '',
          nipKepsek: savedData.nip_kepsek || '',
          namaPengelola: savedData.nama_pengelola || '',
          nipPengelola: savedData.nip_pengelola || '',
          // KONVERSI: DB simpan Infak, React butuh Ops
          rasioOpsPct: 100 - Number(savedData.rasio_infak_operasional)
        }
      }));

      // 💡 6. SIMPAN KE LOCAL STORAGE AGAR TAHAN REFRESH
      localStorage.setItem('satset_pengaturan', JSON.stringify({
        id: savedData.id,
        namaSekolah: savedData.nama_sekolah || '',
        namaKepsek: savedData.nama_kepsek || '',
        nipKepsek: savedData.nip_kepsek || '',
        namaPengelola: savedData.nama_pengelola || '',
        nipPengelola: savedData.nip_pengelola || '',
        rasioOpsPct: 100 - Number(savedData.rasio_infak_operasional)
      }));

      setIsEditProfil(false);
      if (typeof triggerToast === 'function') {
        triggerToast('✅ Profil sekolah & nisbah infak berhasil disimpan!');
      }

    } catch (err) {
      console.error('Gagal simpan profil:', err);
      if (typeof triggerToast === 'function') {
        triggerToast(`⚠️ Gagal menyimpan profil: ${err.message || 'Cek koneksi'}`);
      }
    }
  };

  // ============================================
  // 💰 FUNGSI SAVE SALDO AWAL
  // ============================================
  const handleSaveSaldoAwal = async () => {
    // 1. Verifikasi PIN Otorisasi
    if (inputPin !== '757580') {
      alert('⚠️ PIN Otorisasi Salah! Perubahan saldo ditolak.');
      return;
    }

    if (!alasanPenyesuaian.trim()) {
      alert('⚠️ Harap isi alasan penyesuaian saldo untuk keperluan audit!');
      return;
    }

    try {
      // 1. Update saldo di tabel kas Supabase
      const saldoOpsBaru = Number(tempKasOps);
      const saldoInfakBaru = Number(tempKasInfak);

      const { error: updateOpsErr } = await supabase
        .from('kas')
        .update({ saldo: saldoOpsBaru })
        .eq('kode_kas', 'KAS-OPS');

      if (updateOpsErr) throw updateOpsErr;

      const { error: updateInfakErr } = await supabase
        .from('kas')
        .update({ saldo: saldoInfakBaru })
        .eq('kode_kas', 'KAS-INFAK');

      if (updateInfakErr) throw updateInfakErr;

      // 2. Update State React & LocalStorage
      setAppData((prev) => ({
        ...prev,
        kas: { operasional: saldoOpsBaru, infak: saldoInfakBaru }
      }));

      // Reset form modal
      setShowSaldoModal(false);
      setInputPin('');
      setAlasanPenyesuaian('');
      triggerToast('✅ Saldo awal kas berhasil diperbarui!');

    } catch (err) {
      console.error('Gagal simpan saldo ke Supabase:', err);
      alert(`⚠️ Gagal menyimpan: ${err.message || 'Cek koneksi'}`);
    }
  };
  
  // ============================================
  // 📝 RENDER KOMPONEN
  // ============================================
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-extrabold text-slate-800">Setel Pengaturan Sistem</h2>
        <p className="text-xs text-slate-500">Konfigurasi Profil, Tema, Master Data & Cadangan</p>
      </div>

      <div className="space-y-3">
        {/* SEKSI 0: TENTANG APLIKASI SATSET */}
        <div className="bg-gradient-to-r from-emerald-700 to-teal-900 text-white rounded-2xl p-4 shadow-sm border border-emerald-700 space-y-3">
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

          <p className="text-[11px] text-emerald-100/90 leading-snug bg-black/20 p-2.5 rounded-xl border border-white/10 text-justify">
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
              
              {/* HEADER TOMBOL EDIT / SIMPAN */}
              <div className="flex justify-between items-center pb-2 border-b border-slate-200/70">
                <span className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Pengaturan Profil</span>
                {!isEditProfil ? (
                  <button
                    onClick={() => setIsEditProfil(true)}
                    className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-all active:scale-95"
                  >
                    <Icons.Edit size={14} /> Edit
                  </button>
                ) : (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsEditProfil(false)}
                      className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-all"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handleSaveProfil}
                      className="px-3.5 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1.5 transition-all active:scale-95"
                    >
                      <Icons.Save size={14} /> Simpan
                    </button>
                  </div>
                )}
              </div>

              {/* FORM INPUT / READONLY */}
              <div className="space-y-3">
                {/* NAMA SEKOLAH */}
                <div>
                  <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama Sekolah</label>
                  <input
                    type="text"
                    readOnly={!isEditProfil}
                    value={appData.pengaturan?.namaSekolah ?? ''}
                    title={appData.pengaturan?.namaSekolah ?? ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, namaSekolah: val } }));
                    }}
                    className={`w-full p-2.5 rounded-xl border font-bold text-xs truncate transition-all ${
                      !isEditProfil 
                        ? 'bg-slate-100/60 text-slate-600 opacity-60 border-slate-200 cursor-not-allowed shadow-inner' 
                        : 'bg-white text-slate-800 opacity-100 border-emerald-500 shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none'
                    }`}
                  />
                </div>

                {/* KEPALA SEKOLAH & NIP */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kepala Sekolah</label>
                    <input
                      type="text"
                      readOnly={!isEditProfil}
                      value={appData.pengaturan?.namaKepsek ?? ''}
                      title={appData.pengaturan?.namaKepsek ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, namaKepsek: val } }));
                      }}
                      className={`w-full p-2 rounded-xl border font-bold text-xs truncate transition-all ${
                        !isEditProfil 
                          ? 'bg-slate-100/60 text-slate-600 opacity-60 border-slate-200 cursor-not-allowed shadow-inner' 
                          : 'bg-white text-slate-800 opacity-100 border-emerald-500 shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">NIP Kepala Sekolah</label>
                    <input
                      type="text"
                      readOnly={!isEditProfil}
                      value={appData.pengaturan?.nipKepsek ?? ''}
                      title={appData.pengaturan?.nipKepsek ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, nipKepsek: val } }));
                      }}
                      className={`w-full p-2 rounded-xl border font-mono text-xs truncate transition-all ${
                        !isEditProfil 
                          ? 'bg-slate-100/60 text-slate-600 opacity-60 border-slate-200 cursor-not-allowed shadow-inner' 
                          : 'bg-white text-slate-800 opacity-100 border-emerald-500 shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none'
                      }`}
                    />
                  </div>
                </div>

                {/* WK. SARPRAS & NIP */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Wk. Sarpras / Pengelola</label>
                    <input
                      type="text"
                      readOnly={!isEditProfil}
                      value={appData.pengaturan?.namaPengelola ?? ''}
                      title={appData.pengaturan?.namaPengelola ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, namaPengelola: val } }));
                      }}
                      className={`w-full p-2 rounded-xl border font-bold text-xs truncate transition-all ${
                        !isEditProfil 
                          ? 'bg-slate-100/60 text-slate-600 opacity-60 border-slate-200 cursor-not-allowed shadow-inner' 
                          : 'bg-white text-slate-800 opacity-100 border-emerald-500 shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none'
                      }`}
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">NIP Wk. Sarpras / Pengelola</label>
                    <input
                      type="text"
                      readOnly={!isEditProfil}
                      value={appData.pengaturan?.nipPengelola ?? ''}
                      title={appData.pengaturan?.nipPengelola ?? ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, nipPengelola: val } }));
                      }}
                      className={`w-full p-2 rounded-xl border font-mono text-xs truncate transition-all ${
                        !isEditProfil 
                          ? 'bg-slate-100/60 text-slate-600 opacity-60 border-slate-200 cursor-not-allowed shadow-inner' 
                          : 'bg-white text-slate-800 opacity-100 border-emerald-500 shadow-sm focus:ring-2 focus:ring-emerald-500 focus:outline-none'
                      }`}
                    />
                  </div>
                </div>

                {/* SLIDER NISBAH INFAK */}
                <div className="p-3 bg-indigo-50/80 border border-indigo-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-indigo-900 font-bold text-xs">
                    <Icons.Info size={16} />
                    <span>Aturan Nisbah Kas Infak</span>
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex justify-between font-bold text-indigo-900">
                      <span>Porsi Kas Ops: {appData.pengaturan.rasioOpsPct}%</span>
                      <span>Porsi Kas Infak: {100 - appData.pengaturan.rasioOpsPct}%</span>
                    </div>

                    {!isEditProfil ? (
                      <div className="w-full h-2 bg-indigo-200 rounded-full relative mt-1 overflow-hidden">
                        <div 
                          className="absolute top-0 left-0 h-2 bg-indigo-700 rounded-full transition-all"
                          style={{ width: `${appData.pengaturan.rasioOpsPct}%` }}
                        ></div>
                      </div>
                    ) : (
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={appData.pengaturan?.rasioOpsPct ?? 30}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10);
                          setAppData(prev => ({ ...prev, pengaturan: { ...prev.pengaturan, rasioOpsPct: val } }));
                        }}
                        className="w-full accent-indigo-700 cursor-pointer"
                      />
                    )}
                  </div>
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

        {/* MODAL EDIT SALDO KAS */}
        {showSaldoModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xs w-full p-5 space-y-4 shadow-2xl border border-slate-100 text-slate-800">
              
              <div className="text-center space-y-1">
                <h3 className="font-extrabold text-base text-slate-900">Atur Saldo Awal Kas</h3>
                <p className="text-[11px] text-slate-500">Masukkan saldo nyata sekolah saat ini</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Kas Operasional (Rp)
                  </label>
                  <input
                    type="number"
                    value={tempKasOps}
                    onChange={(e) => setTempKasOps(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 block mb-1">
                    Kas Infak (Rp)
                  </label>
                  <input
                    type="number"
                    value={tempKasInfak}
                    onChange={(e) => setTempKasInfak(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                </div>
              </div>

              {/* Input Alasan Audit */}
              <div>
                <label className="text-[10px] font-bold text-slate-600 block mb-1">Alasan Penyesuaian</label>
                <input
                  type="text"
                  placeholder="Misal: Hasil Opname Kas Fisik / Koreksi Note"
                  value={alasanPenyesuaian}
                  onChange={(e) => setAlasanPenyesuaian(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl outline-none"
                />
              </div>

              {/* Input PIN Otorisasi */}
              <div>
                <label className="text-[10px] font-bold text-rose-600 block mb-1">PIN Otorisasi Super Admin</label>
                <input
                  type="password"
                  maxLength={6}
                  placeholder="Masukkan PIN"
                  value={inputPin}
                  onChange={(e) => setInputPin(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold border border-rose-200 bg-rose-50/50 rounded-xl outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  onClick={() => setShowSaldoModal(false)}
                  className="w-1/2 py-2.5 bg-slate-100 text-slate-600 rounded-xl font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  onClick={handleSaveSaldoAwal}
                  className={`${activeTheme?.button || 'bg-emerald-800 text-white'} w-1/2 py-2.5 rounded-xl font-bold text-xs shadow-xs`}
                >
                  Simpan
                </button>
              </div>

            </div>
          </div>
        )}

        {/* MODAL POP-UP KONFIRMASI RESET DATA DEMO - ✅ DIPERBAIKI */}
        {showResetConfirmModal && (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-fadeIn">
            <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl border border-slate-100 text-slate-800 my-auto">
              
              {/* Icon Warning */}
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto text-2xl shadow-inner">
                ⚠️
              </div>

              <div className="text-center space-y-1.5">
                <h3 className="font-extrabold text-base text-slate-900">
                  Hapus Semua Data Demo?
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Semua riwayat <span className="font-bold text-slate-700">transaksi, inventaris, dan pemeliharaan</span> akan dikosongkan untuk persiapan penggunaan pertama kali.
                </p>
                <p className="text-[10px] text-rose-600 font-bold mt-1">
                  ⚠️ Data di Supabase dan localStorage akan dihapus permanen!
                </p>
              </div>

              <div className="bg-rose-50 p-3 rounded-2xl border border-rose-100 space-y-1.5">
                <label className="text-[10px] font-bold text-rose-700 block">
                  Ketik kata "HAPUS" untuk mengonfirmasi:
                </label>
                <input
                  type="text"
                  placeholder="Ketik HAPUS"
                  value={confirmResetText}
                  onChange={(e) => setConfirmResetText(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-bold text-center border border-rose-200 bg-white rounded-xl focus:ring-2 focus:ring-rose-500 outline-none uppercase"
                  autoFocus
                  disabled={isResetting}
                />
              </div>

              <div className="flex gap-2 pt-1">
                <button
                  onClick={() => {
                    setShowResetConfirmModal(false);
                    setConfirmResetText('');
                  }}
                  disabled={isResetting}
                  className="w-1/2 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl font-bold text-xs transition-colors disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  onClick={handleResetDemoData} // ✅ Panggil fungsi yang LENGKAP
                  disabled={isResetting || confirmResetText.trim().toUpperCase() !== 'HAPUS'}
                  className={`w-1/2 py-2.5 rounded-xl font-bold text-xs shadow-xs transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
                    isResetting || confirmResetText.trim().toUpperCase() !== 'HAPUS'
                      ? 'bg-slate-300 text-slate-500'
                      : 'bg-rose-600 hover:bg-rose-700 text-white'
                  }`}
                >
                  {isResetting ? '⏳ Menghapus...' : 'Ya, Bersihkan'}
                </button>
              </div>

            </div>
          </div>
        )}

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