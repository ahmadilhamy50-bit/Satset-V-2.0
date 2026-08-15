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
  // DAFTAR LENGKAP TABEL YANG HARUS DIHAPUS
  // ============================================
  const TABLES_TO_DELETE = [
    // 1. Data transaksi (child tables)
    { table: 'transaksi', label: 'Transaksi' },
    { table: 'mutasi_kas', label: 'Mutasi Kas' }, // ⚠️ KRITIS!
    { table: 'pengeluaran', label: 'Pengeluaran' },
    { table: 'pemasukan', label: 'Pemasukan' },
    
    // 2. Data pemeliharaan & inventaris
    { table: 'pemeliharaan', label: 'Pemeliharaan' },
    { table: 'inventaris', label: 'Inventaris' },
    
    // 3. Data master
    { table: 'asal_penerimaan', label: 'Asal Penerimaan' },
    { table: 'lokasi', label: 'Lokasi' },
    { table: 'kategori_pengeluaran', label: 'Kategori Pengeluaran' },
    
    // 4. Data kas (paling akhir)
    { table: 'kas', label: 'Kas' } // ⚠️ RESET KE 0!
  ];

  // ============================================
  // FUNGSI HAPUS SEMUA DATA
  // ============================================
  const deleteAllSupabaseData = async () => {
    console.log('🔄 Menghapus semua data Supabase...');
    
    let totalDeleted = 0;
    const results = [];
    
    for (const item of TABLES_TO_DELETE) {
      try {
        console.log(`🗑️ Menghapus ${item.label} (${item.table})...`);
        
        // Coba metode 1: DELETE dengan neq 0
        const { error, count } = await supabase
          .from(item.table)
          .delete()
          .neq('id', 0);
        
        if (error) {
          console.log(`⚠️ Metode 1 gagal untuk ${item.label}:`, error.message);
          
          // Metode 2: DELETE dengan not null (untuk UUID)
          const { error: error2, count: count2 } = await supabase
            .from(item.table)
            .delete()
            .not('id', 'is', null);
          
          if (error2) {
            console.error(`❌ Gagal hapus ${item.label}:`, error2);
            results.push({ ...item, status: 'failed', error: error2.message });
          } else {
            console.log(`✅ ${item.label}: ${count2 || 0} data dihapus (metode 2)`);
            totalDeleted += count2 || 0;
            results.push({ ...item, status: 'success', count: count2 || 0 });
          }
        } else {
          console.log(`✅ ${item.label}: ${count || 0} data dihapus (metode 1)`);
          totalDeleted += count || 0;
          results.push({ ...item, status: 'success', count: count || 0 });
        }
        
      } catch (err) {
        console.error(`❌ Error pada ${item.label}:`, err);
        results.push({ ...item, status: 'error', error: err.message });
      }
    }
    
    console.log(`📊 Total data dihapus: ${totalDeleted}`);
    return { totalDeleted, results };
  };

  // ============================================
  // 🗑️ FUNGSI RESET DATA DEMO (LENGKAP)
  // ============================================
  const handleResetDemoData = async () => {
    // Validasi input
    if (!confirmResetText || confirmResetText.trim().toUpperCase() !== 'HAPUS') {
      alert('⚠️ Konfirmasi gagal. Silakan ketik "HAPUS" dengan benar.');
      return;
    }

    if (isResetting) return;
    setIsResetting(true);

    try {
      console.log('🔄 Memulai proses reset data lengkap...');
      
      // ==========================================
      // 1. HAPUS DATA DI SUPABASE
      // ==========================================
      const { totalDeleted, results } = await deleteAllSupabaseData();
      
      // ==========================================
      // 2. VERIFIKASI SEMUA TABEL
      // ==========================================
      console.log('🔄 Verifikasi semua tabel...');
      
      const verifyTables = [
        'transaksi', 'mutasi_kas', 'pengeluaran', 'pemasukan',
        'pemeliharaan', 'inventaris', 'asal_penerimaan', 'lokasi',
        'kategori_pengeluaran', 'kas'
      ];
      
      let totalRemaining = 0;
      const remainingData = {};
      
      for (const table of verifyTables) {
        const { count, error } = await supabase
          .from(table)
          .select('*', { count: 'exact', head: true });
        
        if (error) {
          console.error(`❌ Gagal verifikasi ${table}:`, error);
          remainingData[table] = 'Error';
        } else {
          remainingData[table] = count || 0;
          totalRemaining += count || 0;
          console.log(`📊 ${table}: ${count || 0} data tersisa`);
        }
      }
      
      console.log(`📊 TOTAL DATA TERSISA: ${totalRemaining}`);

      // ==========================================
      // 3. KOSONGKAN STATE REACT
      // ==========================================
      const emptyData = {
        ...appData,
        transaksi: [],
        inventaris: [],
        pemeliharaan: [],
        mutasiAsetHistory: [],
        kas: {
          operasional: 0,   // ✅ RESET KE 0
          infak: 0          // ✅ RESET KE 0
        },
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
      
      // ==========================================
      // 4. HAPUS LOCAL STORAGE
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
      
      localStorage.setItem('satset_app_data', JSON.stringify(emptyData));
      localStorage.setItem('satset_data_reset', 'true');
      localStorage.setItem('satset_data_version', Date.now().toString());
      
      // ==========================================
      // 5. NOTIFIKASI
      // ==========================================
      setShowResetConfirmModal(false);
      setConfirmResetText('');
      
      if (totalRemaining > 0) {
        const detailMsg = Object.entries(remainingData)
          .filter(([_, count]) => count > 0)
          .map(([table, count]) => `  ${table}: ${count}`)
          .join('\n');
        
        alert(
          `⚠️ Data lokal dibersihkan, namun masih ada data di Supabase:\n\n` +
          `${detailMsg}\n\n` +
          `Total: ${totalRemaining} data\n\n` +
          `💡 Silakan periksa supabase atau hapus manual.`
        );
        if (triggerToast) triggerToast(`⚠️ Masih ada ${totalRemaining} data di Supabase`);
      } else {
        alert(
          `✅ Berhasil! Seluruh data demo telah dikosongkan.\n\n` +
          `📊 ${totalDeleted} data dihapus dari Supabase\n` +
          `💰 Saldo kas direset ke Rp 0`
        );
        if (triggerToast) triggerToast('🧹 Semua data demo & database berhasil dibersihkan total!');
      }
      
      console.log('✅ Proses reset data selesai!');
      
    } catch (err) {
      console.error("❌ Gagal membersihkan data:", err);
      alert(`⚠️ Gagal membersihkan data: ${err.message || 'Unknown error'}`);
      if (triggerToast) triggerToast('❌ Gagal reset data');
    } finally {
      setIsResetting(false);
    }
  };

  // ============================================
  // 💰 FUNGSI SAVE SALDO AWAL
  // ============================================
  const handleSaveSaldoAwal = () => {
    // 1. Verifikasi PIN Otorisasi
    if (inputPin !== '757580') {
      alert('⚠️ PIN Otorisasi Salah! Perubahan saldo ditolak.');
      return;
    }

    if (!alasanPenyesuaian.trim()) {
      alert('⚠️ Harap isi alasan penyesuaian saldo untuk keperluan audit!');
      return;
    }

    const saldoOpsLama = appData?.kas?.operasional || 0;
    const saldoInfakLama = appData?.kas?.infak || 0;

    const selisihOps = Number(tempKasOps) - saldoOpsLama;
    const selisihInfak = Number(tempKasInfak) - saldoInfakLama;

    const newAuditTransactions = [];
    const tglHariIni = new Date().toISOString().split('T')[0];

    // 2. Buat Jurnal Penyesuaian Kas Operasional jika ada selisih
    if (selisihOps !== 0) {
      newAuditTransactions.push({
        id: 'trx-adj-ops-' + Date.now(),
        no: `ADJ-OPS/${Date.now().toString().slice(-4)}`,
        tipe: selisihOps > 0 ? 'penerimaan' : 'pengeluaran',
        jenisPengeluaran: 'penyesuaian',
        sumber: 'Kas Operasional',
        nominal: Math.abs(selisihOps),
        tgl: tglHariIni,
        ket: `[AUDIT ADJUSTMENT] ${alasanPenyesuaian} (Selisih: Rp ${selisihOps.toLocaleString('id-ID')})`,
        detailKas: 'Kas Operasional'
      });
    }

    // 3. Buat Jurnal Penyesuaian Kas Infak jika ada selisih
    if (selisihInfak !== 0) {
      newAuditTransactions.push({
        id: 'trx-adj-inf-' + Date.now(),
        no: `ADJ-INF/${Date.now().toString().slice(-4)}`,
        tipe: selisihInfak > 0 ? 'penerimaan' : 'pengeluaran',
        jenisPengeluaran: 'penyesuaian',
        sumber: 'Infak',
        nominal: Math.abs(selisihInfak),
        tgl: tglHariIni,
        ket: `[AUDIT ADJUSTMENT] ${alasanPenyesuaian} (Selisih: Rp ${selisihInfak.toLocaleString('id-ID')})`,
        detailKas: 'Kas Infak'
      });
    }

    // 4. Update Data Aplikasi
    setAppData((prev) => ({
      ...prev,
      kas: {
        operasional: Number(tempKasOps),
        infak: Number(tempKasInfak)
      },
      transaksi: [...newAuditTransactions, ...prev.transaksi],
      aktivitasTerkini: [
        {
          id: 'akt-adj-' + Date.now(),
          jenis: 'keuangan',
          ikon: '⚖️',
          judul: 'Penyesuaian Saldo Kas Manual',
          deskripsi: `Oleh Admin. Alasan: ${alasanPenyesuaian}`,
          waktu: 'Baru saja'
        },
        ...prev.aktivitasTerkini
      ]
    }));

    // Reset form modal
    setShowSaldoModal(false);
    setInputPin('');
    setAlasanPenyesuaian('');
    alert('✅ Saldo berhasil disesuaikan dan dicatat dalam Jurnal Audit!');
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

        {/* KELOMPOK MENU: MANAJEMEN DATABASE & SALDO */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden transition-all duration-200">
          
          {/* Header Accordion */}
          <button
            onClick={() => setIsDatabaseAccordionOpen(!isDatabaseAccordionOpen)}
            className="w-full p-4 flex items-center justify-between bg-white hover:bg-slate-50 transition-colors text-left"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 font-bold text-base">
                🗄️
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Manajemen Database & Saldo
                </h3>
                <p className="text-[10px] text-slate-400">Pengaturan saldo kas awal & pembersihan data demo</p>
              </div>
            </div>
            <span className={`text-xs text-slate-400 transition-transform duration-200 ${isDatabaseAccordionOpen ? 'rotate-180' : ''}`}>
              ▼
            </span>
          </button>

          {/* Konten Isi Accordion */}
          {isDatabaseAccordionOpen && (
            <div className="p-4 pt-1 border-t border-slate-100 space-y-2.5 bg-slate-50/50">
              
              {/* Tombol Set Saldo Awal */}
              <button
                onClick={() => {
                  setTempKasOps(appData?.kas?.operasional || 0);
                  setTempKasInfak(appData?.kas?.infak || 0);
                  setShowSaldoModal(true);
                }}
                className="w-full flex items-center justify-between p-3 rounded-xl bg-white hover:bg-slate-100/80 border border-slate-200 transition-all text-left shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <span className="text-base">💰</span>
                  <div>
                    <p className="text-xs font-bold text-slate-800">Atur Saldo Awal Kas</p>
                    <p className="text-[10px] text-slate-500">Sesuaikan nominal Kas Operasional & Infak</p>
                  </div>
                </div>
                <span className="text-xs text-slate-400">➔</span>
              </button>

              {/* Tombol Hapus Data Demo - ✅ DIPERBAIKI */}
              <button
                onClick={() => {
                  setConfirmResetText(''); // Reset input
                  setShowResetConfirmModal(true);
                }}
                disabled={isResetting}
                className={`w-full flex items-center justify-between p-3 rounded-xl transition-all text-left shadow-2xs ${
                  isResetting 
                    ? 'bg-slate-100 border-slate-200 cursor-not-allowed opacity-60' 
                    : 'bg-rose-50/80 hover:bg-rose-100/80 border border-rose-200/80 group'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-base">{isResetting ? '⏳' : '🗑️'}</span>
                  <div>
                    <p className="text-xs font-bold text-rose-700">
                      {isResetting ? 'Sedang Membersihkan...' : 'Bersihkan Data Demo'}
                    </p>
                    <p className="text-[10px] text-rose-500">
                      {isResetting ? 'Mohon tunggu...' : 'Kosongkan aset, transaksi & WO untuk pakai baru'}
                    </p>
                  </div>
                </div>
                <span className={`text-xs ${isResetting ? 'text-slate-400' : 'text-rose-400 group-hover:translate-x-0.5 transition-transform'}`}>
                  {isResetting ? '⏳' : '➔'}
                </span>
              </button>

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