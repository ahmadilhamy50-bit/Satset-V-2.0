import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  Icons, 
  SATSET_BRAND, 
  themePresets, 
  initialData 
} from './lib/initialData.jsx';
import { supabase } from './lib/supabaseClient.js';
import EksekutifView from './components/Eksekutif/EksekutifView.jsx';
import BerandaView from './components/Dashboard/BerandaView.jsx';
import KeuanganView from './components/Keuangan/KeuanganView.jsx';
import InventarisView from './components/Inventaris/InventarisView.jsx';
import SarprasView from './components/Pemeliharaan/SarprasView.jsx';
import SetelView from './components/Pengaturan/SetelView.jsx';
import { compressImage } from './lib/utils.js';

// Helper Function: Dapatkan Rentang Tanggal Mingguan Runtut
function getPastWeekRange(weeksAgo = 0) {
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

// Helper Function: Dapatkan Rentang Tanggal Bulanan Runtut
function getPastMonthRange(monthsAgo = 0) {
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

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col items-center justify-start p-0 sm:p-4">
      <div className="w-full max-w-md bg-slate-50 min-h-screen sm:min-h-[840px] sm:max-h-[920px] sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col relative border border-slate-200">
        
        {/* 🚀 HALAMAN PEMBUKA / SPLASH SCREEN */}
        {showSplash ? (
          <div className="fixed inset-0 sm:absolute z-50 bg-gradient-to-br from-teal-900 via-emerald-900 to-slate-950 text-white flex flex-col items-center justify-between p-8 text-center animate-fadeIn">
            
            {/* Bagian Atas: Spacer */}
            <div className="w-full pt-4">
              <span className="text-[10px] font-extrabold uppercase tracking-widest bg-emerald-400/20 text-emerald-300 px-3 py-1 rounded-full border border-emerald-400/30 backdrop-blur-md">
                {appData?.pengaturan?.namaSekolah || 'SMPN 3 PULAU LAUT TENGAH'}
              </span>
            </div>

            {/* Bagian Tengah: Logo, Nama, Kepanjangan & Tagline */}
            <div className="flex flex-col items-center space-y-4 my-auto">
              
              {/* Bingkai Logo Seragam */}
              <div className="w-24 h-24 bg-white/10 p-2 rounded-3xl border border-white/20 shadow-2xl backdrop-blur-md flex items-center justify-center animate-bounce">
                <img 
                  src={SATSET_BRAND.logoSrc || '/Satset-512.png'} 
                  alt="Logo SATSET" 
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    if (e.target.nextSibling) {
                      e.target.nextSibling.style.display = 'block';
                    }
                  }}
                />
                <span className="text-4xl hidden">🏫</span>
              </div>

              {/* Teks Identitas Aplikasi */}
              <div className="space-y-1">
                <h1 className="text-3xl font-black tracking-tight text-white">{SATSET_BRAND.namaAplikasi}</h1>
                <p className="text-xs font-bold text-amber-300 tracking-wide uppercase">{SATSET_BRAND.tagline}</p>
                <p className="text-xs text-emerald-200/90 font-medium max-w-[240px] mx-auto leading-relaxed pt-1">
                  {SATSET_BRAND.kepanjangan}
                </p>
              </div>

            </div>

            {/* Bagian Bawah: Indicator Loading & Versi */}
            <div className="w-full space-y-3 pb-4">
              <div className="flex items-center justify-center gap-2">
                <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
                <span className="text-[11px] font-semibold text-teal-200/80">Memuat Aplikasi...</span>
              </div>
              <p className="text-[9px] text-slate-400 font-mono">
                {SATSET_BRAND.versi || 'v2.5 PWA Build 2026'}
              </p>
            </div>

          </div>
        ) : (
          /* TAMPILAN UTAMA APLIKASI ANDA SETELAH SPLASH SCREEN */
          <>
            {/* Top Header */}
            <header className="...">
              {/* ... isi header Anda ... */}
            </header>

            {/* Main Content & Navigasi */}
            {/* ... */}
          </>
        )}

      </div>
    </div>
  );
}

const renderBadgeKondisi = (kondisiRaw) => {
  const k = (kondisiRaw || '').toLowerCase();

  if (k.includes('baik')) {
    return (
      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md text-[9px] font-extrabold uppercase">
        🟢 BAIK
      </span>
    );
  }
  if (k.includes('ringan') || k.includes('perbaikan')) {
    return (
      <span className="px-2 py-0.5 bg-amber-100 text-amber-800 rounded-md text-[9px] font-extrabold uppercase">
        🟡 RUSAK RINGAN
      </span>
    );
  }
  if (k.includes('berat') || k.includes('rusak')) {
    return (
      <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded-md text-[9px] font-extrabold uppercase">
        🔴 RUSAK BERAT
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[9px] font-extrabold uppercase">
      {kondisiRaw}
    </span>
  );
};

export default function App() {
  // State untuk Splash Screen Pembuka
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    // Sembunyikan splash screen otomatis setelah 2.5 detik
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);

    return () => clearTimeout(timer);
  }, []);

  // ... state dan logika App.jsx Anda lainnya tetap ...
  // Read Role awal dari LocalStorage (Default: 'bendahara' atau 'kepala_sekolah')
  const [role, setRole] = useState(() => {
    return localStorage.getItem('satset_user_role') || 'kepala_sekolah';
  });

  // Master PIN Default
  const [pinConfig, setPinConfig] = useState(() => {
    const savedPin = localStorage.getItem('satset_pin_config');
    return savedPin ? JSON.parse(savedPin) : {
      bendahara: '1234',
      kepala_sekolah: '5555',
      admin: '757580'
    };
  });

  // Fungsi Verifikasi & Ganti Peran
  const handleSwitchRoleWithPin = (targetRole, inputPin) => {
    const validPin = pinConfig[targetRole];

    if (inputPin === validPin) {
      setRole(targetRole);
      localStorage.setItem('satset_user_role', targetRole);
      
      // Auto-redirect ke tab yang sesuai
      if (targetRole === 'kepala_sekolah') setActiveTab('dashboard');
      else if (targetRole === 'bendahara') setActiveTab('inventaris');
      else setActiveTab('dashboard');

      triggerToast(`✅ Akses Berhasil! Mode diubah ke ${targetRole.replace('_', ' ').toUpperCase()}`);
      return true;
    } else {
      triggerToast('❌ PIN Akses Salah! Silakan coba lagi.');
      return false;
    }
  };
  const [activeTab, setActiveTab] = useState('dashboard'); 
  const [appData, setAppData] = useState(initialData);

  const lastBackPressTime = useRef(0);

  // Accordion Pengaturan State
  const [openAccordion, setOpenAccordion] = useState(null);

  // Embedded Sub-tab States
  const [keuanganSubTab, setKeuanganSubTab] = useState('transaksi'); 
  const [invSubTab, setInvSubTab] = useState('daftar'); 
  const [sarprasSubTab, setSarprasSubTab] = useState('aktif'); 

  // Dashboard Scan QR & About Modal State
  const [showQuickScanModal, setShowQuickScanModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);

  // Keuangan States
  const [keuanganSegment, setKeuanganSegment] = useState('mingguan'); 
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [selectedMonthYear, setSelectedMonthYear] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  
  const [keuanganViewMode, setKeuanganViewMode] = useState('master'); 
  const [selectedReportCard, setSelectedReportCard] = useState(null);
  const [detailFilterKas, setDetailFilterKas] = useState('semua'); 
  const [showOfficialPdfModal, setShowOfficialPdfModal] = useState(false);

  // Sarpras States
  const [sarprasSegment, setSarprasSegment] = useState('bulanan'); 
  const [sarprasViewMode, setSarprasViewMode] = useState('master'); 
  const [selectedSarprasReportCard, setSelectedSarprasReportCard] = useState(null);
  const [showSarprasPdfModal, setShowSarprasPdfModal] = useState(false);

  // Inventaris States
  const [invSegment, setInvSegment] = useState('semesteran'); 
  const [invViewMode, setInvViewMode] = useState('master'); 
  const [selectedInvReportCard, setSelectedInvReportCard] = useState(null);
  const [showInvPdfModal, setShowInvPdfModal] = useState(false);

  // Inventaris Filters & Pagination (10 item per load)
  const [filterLokasi, setFilterLokasi] = useState('semua');
  const [filterKondisi, setFilterKondisi] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetailItem, setSelectedDetailItem] = useState(null);
  const [visibleAssetCount, setVisibleAssetCount] = useState(10);

  // Sarpras Filters
  const [filterWoStatus, setFilterWoStatus] = useState('semua');
  const [showBuatWoModal, setShowBuatWoModal] = useState(false);
  const [selectedWoForStatusCustom, setSelectedWoForStatusCustom] = useState(null);
  const [selectedWoForSelesai, setSelectedWoForSelesai] = useState(null);

  // Theme Preset State
  const [currentThemeKey, setCurrentThemeKey] = useState(() => {
    return localStorage.getItem('satset_theme_preset') || 'emerald';
  });

  const activeTheme = useMemo(() => {
    return themePresets[currentThemeKey] || themePresets.emerald;
  }, [currentThemeKey]);

  const handleThemeChange = (themeKey) => {
    setCurrentThemeKey(themeKey);
    localStorage.setItem('satset_theme_preset', themeKey);
    triggerToast(`🎨 Tema Berhasil Diubah ke: ${themePresets[themeKey].nama}`);
  };

  const [newReqNama, setNewReqNama] = useState('');
  const [newReqJabatan, setNewReqJabatan] = useState('');
  const [newReqKontak, setNewReqKontak] = useState('');
  const [newKatNama, setNewKatNama] = useState('');

  // Modals & Feedback State
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showTambahAsetModal, setShowTambahAsetModal] = useState(false);
  const [showMutasiModal, setShowMutasiModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(null);
  const [showToast, setShowToast] = useState('');
  const [showSwitchRoleModal, setShowSwitchRoleModal] = useState(false);

  useEffect(() => {
    async function fetchLokasiMaster() {
      const { data } = await supabase.from('lokasi').select('*');
      if (data && data.length > 0) {
        setAppData(prev => ({ ...prev, lokasiList: data }));
      }
    }
    fetchLokasiMaster();
  }, []);

  // Tambahkan di App.jsx jika ingin sinkronisasi Supabase untuk Inventaris
  useEffect(() => {
    async function fetchInventarisData() {
      const { data, error } = await supabase
        .from('inventaris')
        .select('*, lokasi(nama_lokasi)');

      if (!error && data) {
        const formatted = data.map(item => ({
          id: item.id,
          kodeQr: item.kode_barang,
          nama: item.nama_barang,
          kategori: item.kategori,
          lokasi: item.lokasi?.nama_lokasi || 'Tanpa Lokasi',
          kondisi: (item.kondisi || 'baik').toLowerCase(),
          tahun: item.tahun_pengadaan,
          hargaPerolehan: Number(item.harga_perolehan || 0),
          sumberDana: item.sumber_dana || 'Infak / Swakelola'
        }));

        setAppData(prev => ({ ...prev, inventaris: formatted }));
      }
    }

    fetchInventarisData();
  }, []);

  const triggerToast = (msg) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(''), 3500);
  };

  const isAnyModalOpen = useMemo(() => {
    return showTransactionModal || showTambahAsetModal || showMutasiModal || !!selectedDetailItem || 
          showBuatWoModal || !!selectedWoForSelesai || !!selectedWoForStatusCustom || !!showQrModal || 
          showOfficialPdfModal || showSarprasPdfModal || showInvPdfModal || showQuickScanModal || showAboutModal;
  }, [showTransactionModal, showTambahAsetModal, showMutasiModal, selectedDetailItem, showBuatWoModal, selectedWoForSelesai, selectedWoForStatusCustom, showQrModal, showOfficialPdfModal, showSarprasPdfModal, showInvPdfModal, showQuickScanModal, showAboutModal]);

  const closeAllModals = () => {
    setShowTransactionModal(false);
    setShowTambahAsetModal(false);
    setShowMutasiModal(false);
    setSelectedDetailItem(null);
    setShowBuatWoModal(false);
    setSelectedWoForSelesai(null);
    setSelectedWoForStatusCustom(null);
    setShowQrModal(null);
    setShowOfficialPdfModal(false);
    setShowSarprasPdfModal(false);
    setShowInvPdfModal(false);
    setShowQuickScanModal(false);
    setShowAboutModal(false);
  };

  useEffect(() => {
    window.history.pushState({ tab: activeTab }, '');

    const handlePopState = () => {
      if (isAnyModalOpen) {
        closeAllModals();
        window.history.pushState({ tab: activeTab }, '');
        return;
      }

      if (keuanganSubTab === 'rekap' && keuanganViewMode === 'detail') {
        setKeuanganViewMode('master');
        setSelectedReportCard(null);
        window.history.pushState({ tab: activeTab }, '');
        return;
      }

      if (sarprasSubTab === 'rekap' && sarprasViewMode === 'detail') {
        setSarprasViewMode('master');
        setSelectedSarprasReportCard(null);
        window.history.pushState({ tab: activeTab }, '');
        return;
      }

      if (invSubTab === 'rekap' && invViewMode === 'detail') {
        setInvViewMode('master');
        setSelectedInvReportCard(null);
        window.history.pushState({ tab: activeTab }, '');
        return;
      }

      if (activeTab !== 'dashboard') {
        setActiveTab('dashboard');
        window.history.pushState({ tab: 'dashboard' }, '');
        return;
      }

      const now = Date.now();
      if (now - lastBackPressTime.current < 2000) {
        // Exit
      } else {
        lastBackPressTime.current = now;
        triggerToast('⚠️ Tekan sekali lagi tombol Back untuk keluar');
        window.history.pushState({ tab: 'dashboard' }, '');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeTab, isAnyModalOpen, keuanganSubTab, keuanganViewMode, sarprasSubTab, sarprasViewMode, invSubTab, invViewMode]);

  const handleExportBackup = () => {
    try {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(appData, null, 2));
      const downloadAnchor = document.createElement('a');
      const dateStr = new Date().toISOString().slice(0, 10);
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `SATSET_Backup_${dateStr}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      triggerToast('📥 Cadangan Data Berhasil Diunduh!');
    } catch (err) {
      triggerToast('❌ Gagal mengunduh file cadangan data.');
    }
  };

  const handleImportRestore = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed && parsed.pengaturan && parsed.kas && parsed.inventaris) {
          setAppData(parsed);
          triggerToast('📤 Data Berhasil Dipulihkan dari File!');
        } else {
          triggerToast('⚠️ File JSON tidak valid / format tidak sesuai.');
        }
      } catch (err) {
        triggerToast('❌ Gagal membaca file JSON. Pastikan file valid.');
      }
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = '';
  };

  const counts = useMemo(() => {
    const inv = appData.inventaris || [];
    const wo = appData.pemeliharaan || [];
    return {
      totalAset: inv.length,
      baik: inv.filter(i => i.kondisi === 'baik').length,
      rusak: inv.filter(i => i.kondisi === 'rusak').length,
      perbaikan: inv.filter(i => i.kondisi === 'perbaikan').length,
      woBaru: wo.filter(w => w.status === 'baru').length,
      woDiproses: wo.filter(w => w.status === 'diproses').length,
      woSelesai: wo.filter(w => w.status === 'selesai').length
    };
  }, [appData]);

  const handleAddRequester = (e) => {
    e.preventDefault();
    if (!newReqNama || !newReqJabatan) return triggerToast('Isi nama dan jabatan pemohon!');

    const newReq = {
      id: `req-${Date.now()}`,
      nama: newReqNama,
      jabatan: newReqJabatan,
      kontak: newReqKontak || '-'
    };

    setAppData(prev => ({
      ...prev,
      requesterList: [...prev.requesterList, newReq]
    }));

    setNewReqNama('');
    setNewReqJabatan('');
    setNewReqKontak('');
    triggerToast(`👤 Pemohon Baru (${newReqNama}) Berhasil Ditambahkan!`);
  };

  const handleDeleteRequester = (id, nama) => {
    setAppData(prev => ({
      ...prev,
      requesterList: prev.requesterList.filter(r => r.id !== id)
    }));
    triggerToast(`🗑️ Data Pemohon (${nama}) Berhasil Dihapus.`);
  };

  const handleAddKategori = (e) => {
    e.preventDefault();
    if (!newKatNama.trim()) return triggerToast('Ketikkan nama kategori aset!');
    if (appData.kategoriAsetList.includes(newKatNama.trim())) return triggerToast('Kategori sudah ada!');

    setAppData(prev => ({
      ...prev,
      kategoriAsetList: [...prev.kategoriAsetList, newKatNama.trim()]
    }));

    setNewKatNama('');
    triggerToast(`🏷️ Kategori Aset (${newKatNama.trim()}) Berhasil Ditambahkan!`);
  };

  const handleDeleteKategori = (katNama) => {
    setAppData(prev => ({
      ...prev,
      kategoriAsetList: prev.kategoriAsetList.filter(k => k !== katNama)
    }));
    triggerToast(`🗑️ Kategori (${katNama}) Berhasil Dihapus.`);
  };

  const handleSaveTransaction = async (trxPayload) => {
    const timestamp = Date.now();

    try {
      if (trxPayload.tipe === 'penerimaan') {
        const nominalNum = parseFloat(trxPayload.nominal) || 0;
        if (nominalNum <= 0) return triggerToast('Nominal penerimaan harus valid');

        const { data: asalList, error: asalErr } = await supabase
          .from('asal_penerimaan')
          .select('id, nama_sumber, kategori, is_split_auto');

        if (asalErr) throw asalErr;

        let asalId = null;

        if (trxPayload.sumberDana === 'Infak') {
          const infakSource = asalList?.find(a => a.is_split_auto === true || a.kategori === 'infak_jumat');
          asalId = infakSource?.id;
        } else {
          const nonInfakSource = asalList?.find(a => a.is_split_auto === false);
          asalId = nonInfakSource?.id || asalList?.[0]?.id;
        }

        const noRef = `IN-${timestamp.toString().slice(-6)}`;

        // 💡 FORMAT BARU:
        // Kategori utama = sumberDana (misal: "Denda Siswa"). 
        // Trigger Supabase otomatis menambahkan kata "Penerimaan " di depan kata ini.
        // Jika ada uraian tambahan (misal: "diserahkan oleh ibu nida"), kita gabungkan dengan pemisah " - "
        const sumberNama = trxPayload.sumberDana || 'Penerimaan';
        const uraianClean = (trxPayload.uraian || '').trim();

        // Hasil akhir sebelum dikirim: "Denda Siswa - diserahkan oleh ibu nida"
        // (Setelah diproses Trigger Supabase menjadi: "Penerimaan Denda Siswa - diserahkan oleh ibu nida")
        const deskripsiFinal = uraianClean 
          ? `${sumberNama} - ${uraianClean}` 
          : sumberNama;

        const { error: inErr } = await supabase
          .from('pemasukan')
          .insert([{
            no_referensi: noRef,
            tanggal: trxPayload.tanggal,
            asal_penerimaan_id: asalId,
            jumlah_total: nominalNum,
            keterangan: deskripsiFinal
          }]);

        if (inErr) throw inErr;

        if (trxPayload.sumberDana === 'Infak') {
          triggerToast('✅ Pemasukan Infak tersimpan! Otomatis di-split 70/30 oleh Supabase.');
        } else {
          triggerToast(`✅ Pemasukan ${trxPayload.sumberDana} tersimpan 100% ke Kas Operasional.`);
        }

      } else {
        const totalNum = parseFloat(trxPayload.totalNominal) || 0;
        if (totalNum <= 0) return triggerToast('Total pengeluaran harus valid');

        const { data: kasList, error: kasErr } = await supabase.from('kas').select('id, kode_kas');
        if (kasErr) throw kasErr;

        const targetKode = trxPayload.kasSumber === 'Kas Infak' ? 'KAS-INFAK' : 'KAS-OPS';
        const targetKas = kasList?.find(k => k.kode_kas === targetKode);

        const noKwitansi = `OUT-${timestamp.toString().slice(-6)}`;

        const { error: outErr } = await supabase
          .from('pengeluaran')
          .insert([{
            no_kwitansi: noKwitansi,
            tanggal: trxPayload.tanggal,
            kas_id: targetKas?.id,
            jumlah: totalNum,
            penerima_manfaat: trxPayload.supplier || 'Penyedia / Vendor',
            keterangan: trxPayload.uraian || `Pengeluaran ${trxPayload.jenisPengeluaran}`
          }]);

        if (outErr) throw outErr;
        triggerToast('✅ Pengeluaran berhasil dicatat ke Supabase!');
      }

      setActiveTab('dashboard');
      setTimeout(() => setActiveTab('keuangan'), 50);

    } catch (err) {
      console.error('Error insert ke Supabase:', err);
      triggerToast(`⚠️ Gagal menyimpan ke Supabase: ${err.message || 'Periksa koneksi'}`);
    }

    setShowTransactionModal(false);
  };

  const handleSaveTambahAset = async (asetPayload) => {
    try {
      const timestamp = Date.now();
      const kodeBarang = asetPayload.kodeQr || `AST-${timestamp.toString().slice(-6)}`;

      let kondisiDb = 'Baik';
      if (asetPayload.kondisi === 'rusak') kondisiDb = 'Rusak Berat';
      else if (asetPayload.kondisi === 'perbaikan') kondisiDb = 'Rusak Ringan';

      const { data: inserted, error } = await supabase
        .from('inventaris')
        .insert([{
          kode_barang: kodeBarang,
          nama_barang: asetPayload.nama,
          kategori: asetPayload.kategori || 'Umum',
          lokasi_id: asetPayload.lokasiId,
          kondisi: kondisiDb,
          tahun_pengadaan: parseInt(asetPayload.tahun, 10) || new Date().getFullYear(),
          harga_perolehan: parseFloat(asetPayload.harga) || 0,
          sumber_dana: asetPayload.sumberDana || 'Infak / Swakelola'
        }])
        .select('*, lokasi(nama_lokasi, kode_lokasi)');

      if (error) throw error;

      if (inserted && inserted.length > 0) {
        const item = inserted[0];
        const selectedLok = (appData.lokasiList || []).find(l => l.id === item.lokasi_id);
        
        const newFormattedAsset = {
          id: item.id,
          kodeQr: item.kode_barang,
          nama: item.nama_barang,
          kategori: item.kategori,
          lokasi: item.lokasi?.nama_lokasi || selectedLok?.nama_lokasi || 'Tanpa Lokasi',
          lokasiId: item.lokasi_id,
          kondisi: (asetPayload.kondisi || 'baik').toLowerCase(),
          tahun: item.tahun_pengadaan,
          harga: Number(item.harga_perolehan || 0),
          sumberDana: item.sumber_dana,
          foto: item.qr_code_url || null
        };

        setAppData(prev => ({
          ...prev,
          inventaris: [newFormattedAsset, ...(prev.inventaris || [])]
        }));
      }

      triggerToast('✅ Aset baru berhasil terdaftar di Supabase!');
    } catch (err) {
      console.error('Error simpan aset ke Supabase:', err);
      triggerToast(`⚠️ Gagal menyimpan aset: ${err.message || 'Periksa koneksi'}`);
    }

    setShowTambahAsetModal(false);
  };
  
  const handleSaveBuatWo = async (woPayload) => {
    const timestamp = Date.now();
    const dateStr = woPayload.tanggal || new Date().toISOString().slice(0, 10);
    const mm = String(new Date(dateStr).getMonth() + 1).padStart(2, '0');
    const yy = String(new Date(dateStr).getFullYear()).slice(-2);
    
    // 💡 PENYESUAIAN PENTING: Gunakan 3 digit acak timestamp agar NO TICKET TIDAK BENTROK/DUPLIKAT
    const randomUnique = timestamp.toString().slice(-3);
    const noTicketStr = `WO-SRP/${mm}${yy}/${randomUnique}`;

    // 1. Simpan Sementara ke State Lokal React (Preservasi Struktur Existing)
    const newWO = {
      id: `wo-${timestamp}`,
      noWo: noTicketStr,
      fasilitas: woPayload.fasilitas || 'Fasilitas Sekolah',
      invId: woPayload.invId || null,
      dimintaOleh: woPayload.dimintaOleh || woPayload.pelapor || 'Warga Sekolah',
      prioritas: woPayload.prioritas || 'Sedang',
      isMandiri: woPayload.isMandiri !== undefined ? woPayload.isMandiri : true,
      deskripsi: woPayload.deskripsi || '-',
      fotoBefore: woPayload.fotoBefore || null,
      fotoAfter: null,
      status: 'diproses', 
      biaya: 0,
      tglPermintaan: dateStr,
      tglSelesai: null,
      catatanStatus: null
    };

    setAppData(prev => ({
      ...prev,
      pemeliharaan: [newWO, ...(prev.pemeliharaan || [])]
    }));

    if (typeof setShowBuatWoModal === 'function') {
      setShowBuatWoModal(false);
    }

    // 2. Insert ke Database Supabase
    try {
      // Pastikan inventaris_id valid berupa UUID / ID Supabase
      const validInventarisId = (woPayload.invId && String(woPayload.invId).length > 20) 
        ? woPayload.invId 
        : null;

      const payloadSupabase = {
        no_ticket: noTicketStr,
        inventaris_id: validInventarisId,
        deskripsi_kerusakan: woPayload.deskripsi,
        pelapor: woPayload.dimintaOleh || woPayload.pelapor || 'Warga Sekolah',
        status: 'diproses',
        foto_before: woPayload.fotoBefore || null
      };

      const { data, error } = await supabase
        .from('pemeliharaan')
        .insert([payloadSupabase])
        .select();

      if (error) {
        console.error('❌ Error Supabase Insert:', error);
        triggerToast && triggerToast(`⚠️ Gagal simpan ke Supabase: ${error.message}`);
      } else {
        triggerToast && triggerToast('✅ Work Order Berhasil Tersimpan di Supabase!');
        
        // Refresh/Re-fetch data jika fungsi pemicu tersedia
        if (typeof fetchSarprasData === 'function') {
          fetchSarprasData();
        }
      }
    } catch (err) {
      console.error('❌ Network Error:', err);
      triggerToast && triggerToast('⚠️ Kendala Jaringan / Supabase Offline');
    }
  };

  const handleSaveStatusCustomWo = async ({ woId, statusTarget, tglUpdate, alasan }) => {
    setAppData(prev => ({
      ...prev,
      pemeliharaan: (prev.pemeliharaan || []).map(w =>
        w.id === woId ? { 
          ...w, 
          status: statusTarget, 
          catatanStatus: alasan,
          tglUpdate: tglUpdate
        } : w
      )
    }));

    setSelectedWoForStatusCustom(null);
    triggerToast(`🟢 Status WO Berhasil Diperbarui ke: ${statusTarget.toUpperCase()}`);

    try {
      await supabase
        .from('pemeliharaan')
        .update({ 
          status: statusTarget, 
          keterangan_penanganan: alasan,
          tgl_selesai: statusTarget === 'dibatalkan' ? tglUpdate : null
        })
        .eq('id', woId);
    } catch (err) {
      console.warn('Sync Supabase Warning:', err);
    }
  };

  const handleSaveSelesaiWo = async (selesaiPayload) => {
    const dateStr = selesaiPayload.tglSelesai || new Date().toISOString().slice(0, 10);
    const biayaNum = parseFloat(selesaiPayload.biaya) || 0;

    setAppData(prev => ({
      ...prev,
      pemeliharaan: (prev.pemeliharaan || []).map(w =>
        w.id === selesaiPayload.woId ? {
          ...w,
          status: 'selesai',
          biaya: biayaNum,
          tglSelesai: dateStr
        } : w
      )
    }));

    setSelectedWoForSelesai(null);
    triggerToast('🟢 Work Order Berhasil Ditandai Selesai!');

    try {
      const { error } = await supabase
        .from('pemeliharaan')
        .update({
          status: 'selesai',
          tgl_selesai: dateStr,
          biaya: biayaNum,
          keterangan_penanganan: selesaiPayload.catatan || 'Selesai ditangani'
        })
        .eq('id', selesaiPayload.woId);

      if (error) {
        console.warn('Sync Supabase Warning:', error.message);
      }
    } catch (err) {
      console.warn('Network / Supabase error:', err);
    }
  };

  const handleShareWhatsApp = (title, summaryText) => {
    const textStr = `*${title.toUpperCase()}*\n${appData.pengaturan.namaSekolah}\n\n${summaryText}\n\n_Dicetak otomatis via ${SATSET_BRAND.namaAplikasi} (${SATSET_BRAND.tagline})_`;
    
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textStr)
        .then(() => triggerToast('🟢 Teks Laporan Berhasil Disalin! Buka WhatsApp untuk menempel.'))
        .catch(() => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(textStr)}`, '_blank'));
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(textStr)}`, '_blank');
    }
  };

  const filteredInventaris = useMemo(() => {
    return (appData.inventaris || []).filter(item => {
      const matchLokasi = filterLokasi === 'semua' || item.lokasi === filterLokasi;
      
      // Perbaikan Matching Kondisi Fleksibel
      const itemKondisi = (item.kondisi || '').toLowerCase();
      let matchKondisi = filterKondisi === 'semua';

      if (filterKondisi === 'baik') {
        matchKondisi = itemKondisi.includes('baik');
      } else if (filterKondisi === 'rusak') {
        matchKondisi = itemKondisi.includes('rusak') || itemKondisi.includes('berat') || itemKondisi.includes('ringan');
      } else if (filterKondisi === 'perbaikan') {
        matchKondisi = itemKondisi.includes('perbaikan') || itemKondisi.includes('ringan');
      }

      const matchSearch = (item.nama || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (item.kodeQr || '').toLowerCase().includes(searchQuery.toLowerCase());

      return matchLokasi && matchKondisi && matchSearch;
    });
  }, [appData.inventaris, filterLokasi, filterKondisi, searchQuery]);

  const paginatedInventaris = useMemo(() => {
    return filteredInventaris.slice(0, visibleAssetCount);
  }, [filteredInventaris, visibleAssetCount]);

  const filteredWoList = useMemo(() => {
    const allWo = appData.pemeliharaan || [];
    const activeWo = allWo.filter(w => {
      if (filterWoStatus === 'semua') return true;
      return w.status === filterWoStatus;
    });
    return activeWo.slice(0, 7); 
  }, [appData.pemeliharaan, filterWoStatus]);

  const toggleAccordion = (key) => {
    setOpenAccordion(prev => prev === key ? null : key);
  };

  // Kalkulasi Kartu Laporan Keuangan
  const keuanganCards = useMemo(() => {
    const trxs = appData.transaksi || [];
    
    if (keuanganSegment === 'mingguan') {
      if (customStartDate && customEndDate) {
        const trxOps = trxs.filter(t => t.detailKas?.includes('Kas Operasional') && t.tgl >= customStartDate && t.tgl <= customEndDate);
        const trxInfak = trxs.filter(t => t.detailKas?.includes('Kas Infak') && t.tgl >= customStartDate && t.tgl <= customEndDate);
        const saldoAwalOps = trxs.filter(t => t.detailKas?.includes('Kas Operasional') && t.tgl < customStartDate)
          .reduce((s, t) => s + (t.tipe === 'penerimaan' ? (t.nominal || 0) : -(t.nominal || t.totalNominal || 0)), 0);
        const saldoAwalInfak = trxs.filter(t => t.detailKas?.includes('Kas Infak') && t.tgl < customStartDate)
          .reduce((s, t) => s + (t.tipe === 'penerimaan' ? (t.nominal || 0) : -(t.nominal || t.totalNominal || 0)), 0);

        return [{
          id: 'card-m-custom',
          title: 'Mingguan (Kustom Filter)',
          subtitle: `Periode: ${customStartDate} s.d ${customEndDate}`,
          startDate: customStartDate,
          endDate: customEndDate,
          saldoAwalOps,
          saldoAwalInfak,
          trxListOps: trxOps,
          trxListInfak: trxInfak,
          isAllKas: true
        }];
      }

      const cards = [];
      for (let i = 0; i < 6; i++) {
        const range = getPastWeekRange(i);
        const trxOps = trxs.filter(t => t.detailKas?.includes('Kas Operasional') && t.tgl >= range.startStr && t.tgl <= range.endStr);
        const trxInfak = trxs.filter(t => t.detailKas?.includes('Kas Infak') && t.tgl >= range.startStr && t.tgl <= range.endStr);

        const saldoAwalOps = trxs.filter(t => t.detailKas?.includes('Kas Operasional') && t.tgl < range.startStr)
          .reduce((s, t) => s + (t.tipe === 'penerimaan' ? (t.nominal || 0) : -(t.nominal || t.totalNominal || 0)), 0);

        const saldoAwalInfak = trxs.filter(t => t.detailKas?.includes('Kas Infak') && t.tgl < range.startStr)
          .reduce((s, t) => s + (t.tipe === 'penerimaan' ? (t.nominal || 0) : -(t.nominal || t.totalNominal || 0)), 0);

        cards.push({
          id: `card-m-${i}`,
          title: i === 0 ? 'Minggu Ini (Berjalan)' : i === 1 ? 'Minggu Lalu' : `Minggu Ke-${i + 1} Lalu`,
          subtitle: range.label,
          startDate: range.startStr,
          endDate: range.endStr,
          saldoAwalOps,
          saldoAwalInfak,
          trxListOps: trxOps,
          trxListInfak: trxInfak,
          isAllKas: true
        });
      }
      return cards;
    }

    if (keuanganSegment === 'bulanan') {
      const [yearStr, monthStr] = selectedMonthYear.split('-');
      const yearNum = parseInt(yearStr, 10);
      const monthNum = parseInt(monthStr, 10);

      const startBulan = `${yearStr}-${monthStr}-01`;
      const lastDayObj = new Date(yearNum, monthNum, 0);
      const endBulan = `${yearStr}-${monthStr}-${String(lastDayObj.getDate()).padStart(2, '0')}`;

      const monthLabel = new Date(yearNum, monthNum - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

      const trxOps = trxs.filter(t => t.detailKas?.includes('Kas Operasional') && t.tgl >= startBulan && t.tgl <= endBulan);
      const trxInfak = trxs.filter(t => t.detailKas?.includes('Kas Infak') && t.tgl >= startBulan && t.tgl <= endBulan);

      const saldoAwalOps = trxs.filter(t => t.detailKas?.includes('Kas Operasional') && t.tgl < startBulan)
        .reduce((s, t) => s + (t.tipe === 'penerimaan' ? (t.nominal || 0) : -(t.nominal || t.totalNominal || 0)), 0);

      const saldoAwalInfak = trxs.filter(t => t.detailKas?.includes('Kas Infak') && t.tgl < startBulan)
        .reduce((s, t) => s + (t.tipe === 'penerimaan' ? (t.nominal || 0) : -(t.nominal || t.totalNominal || 0)), 0);

      return [{
        id: `card-b-selected-${selectedMonthYear}`,
        title: `Bulan ${monthLabel}`,
        subtitle: `Rekapitulasi Transaksi Bulan ${monthLabel}`,
        startDate: startBulan,
        endDate: endBulan,
        saldoAwalOps,
        saldoAwalInfak,
        trxListOps: trxOps,
        trxListInfak: trxInfak,
        isAllKas: true
      }];
    }

    // Per Sektor / Kas Overall
    return [
      {
        id: 'card-s-all',
        title: 'Semua KAS (Terpadu Berurutan)',
        subtitle: 'Laporan Kas Operasional & Kas Infak Lengkap',
        saldoAwalOps: 0,
        saldoAwalInfak: 0,
        trxListOps: trxs.filter(t => t.detailKas?.includes('Kas Operasional')),
        trxListInfak: trxs.filter(t => t.detailKas?.includes('Kas Infak')),
        isAllKas: true
      }
    ];
  }, [appData.transaksi, keuanganSegment, customStartDate, customEndDate, selectedMonthYear]);

  const invCards = useMemo(() => {
    const invList = appData.inventaris || [];
    return [
      {
        id: 'inv-sem1',
        title: 'Semester Ganjil TA 2026/2027',
        subtitle: 'Rekapitulasi Mutasi & Kondisi Aset Juli - Desember 2026',
        itemList: invList
      }
    ];
  }, [appData.inventaris]);

  // Di App.jsx (Menggantikan `sarprasCards` lama)
  const sarprasCards = useMemo(() => {
    const woList = appData.pemeliharaan || [];

    // 1. Tampilan Rekap Semesteran
    if (sarprasSegment === 'semesteran') {
      const now = new Date();
      const currentYear = now.getFullYear();

      // Semester Ganjil: Juli - Desember
      const semGanjilStart = `${currentYear}-07-01`;
      const semGanjilEnd = `${currentYear}-12-31`;

      // Semester Genap: Januari - Juni
      const semGenapStart = `${currentYear}-01-01`;
      const semGenapEnd = `${currentYear}-06-30`;
      

      return [
        {
          id: `srp-card-sem-ganjil-${currentYear}`,
          title: `Semester Ganjil TA ${currentYear}/${currentYear + 1}`,
          subtitle: `Rekap Pemeliharaan Sarpras Juli - Desember ${currentYear}`,
          woList: woList.filter(w => w.tglPermintaan >= semGanjilStart && w.tglPermintaan <= semGanjilEnd)
        },
        {
          id: `srp-card-sem-genap-${currentYear}`,
          title: `Semester Genap TA ${currentYear - 1}/${currentYear}`,
          subtitle: `Rekap Pemeliharaan Sarpras Januari - Juni ${currentYear}`,
          woList: woList.filter(w => w.tglPermintaan >= semGenapStart && w.tglPermintaan <= semGenapEnd)
        }
      ];
    }
    
    // 2. Tampilan Rekap Bulanan (Default)
    const cards = [];
    for (let i = 0; i < 4; i++) {
      const range = getPastMonthRange(i);
      cards.push({
        id: `srp-card-b${i}`,
        title: `Bulan ${range.label}`,
        subtitle: `Rekap Pekerjaan Sarpras Bulan ${range.label}`,
        woList: woList.filter(w => w.tglPermintaan >= range.startStr && w.tglPermintaan <= range.endStr)
      });
    }
    return cards;
  }, [appData.pemeliharaan, sarprasSegment]);

  const currentDetailTransactions = useMemo(() => {
    if (!selectedReportCard) return [];
    const allForCard = [...selectedReportCard.trxListOps, ...selectedReportCard.trxListInfak];
    const sorted = allForCard.sort((a, b) => new Date(b.tgl) - new Date(a.tgl));

    if (detailFilterKas === 'ops') {
      return sorted.filter(t => t.detailKas?.includes('Kas Operasional'));
    }
    if (detailFilterKas === 'infak') {
      return sorted.filter(t => t.detailKas?.includes('Kas Infak'));
    }
    return sorted;
  }, [selectedReportCard, detailFilterKas]);

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col items-center justify-start p-0 sm:p-4">
      <div className="w-full max-w-md bg-slate-50 min-h-screen sm:min-h-[840px] sm:max-h-[920px] sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col relative border border-slate-200">
        
       {/* Top Header */}
        <header className={`${activeTheme.header} p-3.5 sticky top-0 z-20 shadow-md flex justify-between items-center transition-colors duration-300 print:hidden`}>
          <div className="flex items-center gap-3">
            
            {/* LOGO IDENTIK DENGAN HALAMAN SETEL */}
            <button 
              onClick={() => setShowAboutModal(true)}
              className="shrink-0 transition-transform active:scale-95"
              title="Tentang Aplikasi"
            >
              <img 
                src={SATSET_BRAND.logoSrc} 
                alt="Logo SATSET" 
                className="w-12 h-12 object-contain bg-white/10 p-1 rounded-2xl border border-white/20 shrink-0" 
              />
            </button>

            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="font-extrabold text-xl tracking-wide leading-none">{SATSET_BRAND.namaAplikasi}</h1>
                <span className={`${activeTheme.headerBadge} text-[9px] px-1.5 py-0.5 rounded-md tracking-wider uppercase font-extrabold`}>PWA</span>
              </div>
              <p className="text-[10px] font-bold text-amber-300 tracking-wide mt-0.5">{SATSET_BRAND.tagline}</p>
              {SATSET_BRAND.kepanjangan && (
                <p className="text-[11px] text-emerald-200 font-medium tracking-wide opacity-90">{SATSET_BRAND.kepanjangan}</p>
              )}
            </div>
          </div>

          {/* TOMBOL INDIKATOR & TRIGGER POP-UP ROLE */}
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowSwitchRoleModal(true)}
              className="flex items-center gap-1.5 bg-black/30 hover:bg-black/40 text-white px-2.5 py-1.5 rounded-full text-[11px] font-bold border border-white/20 transition-all active:scale-95 backdrop-blur-sm shadow-inner"
              title="Klik untuk Ganti Peran (PIN Protected)"
            >
              <span className={`w-2 h-2 rounded-full ${
                role === 'admin' ? 'bg-emerald-400 animate-pulse' :
                role === 'kepala_sekolah' ? 'bg-amber-400' : 'bg-blue-400'
              }`} />
              <span className="capitalize">
                {role === 'kepala_sekolah' ? 'Kepsek' : role === 'bendahara' ? 'Bendahara' : 'Admin'}
              </span>
            </button>
          </div>
        </header>

        {/* Dynamic Toast Feedback */}
        {showToast && (
          <div className="absolute top-16 left-4 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center justify-between animate-bounce print:hidden">
            <span>{showToast}</span>
            <button onClick={() => setShowToast('')} className="text-slate-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Viewport Main Body */}
        <main className="flex-1 overflow-y-auto pb-28 p-4 space-y-4">
          
          {activeTab === 'dashboard' && (
            role === 'kepala_sekolah' ? (
              <EksekutifView appData={appData} activeTheme={activeTheme} />
            ) : (
              <BerandaView
                appData={appData}
                counts={counts}
                activeTheme={activeTheme}
                setShowAboutModal={setShowAboutModal}
                setShowQuickScanModal={setShowQuickScanModal}
                setActiveTab={setActiveTab}
              />
            )
          )}

          {activeTab === 'keuangan' && (
            <div className="space-y-3">
              <KeuanganView
                appData={appData}
                setAppData={setAppData}
                role={role}
                activeTheme={activeTheme}
                printOfficialPdf={printOfficialPdf}
                keuanganSubTab={keuanganSubTab}
                setKeuanganSubTab={setKeuanganSubTab}
                keuanganSegment={keuanganSegment}
                setKeuanganSegment={setKeuanganSegment}
                keuanganViewMode={keuanganViewMode}
                setKeuanganViewMode={setKeuanganViewMode}
                selectedReportCard={selectedReportCard}
                setSelectedReportCard={setSelectedReportCard}
                detailFilterKas={detailFilterKas}
                setDetailFilterKas={setDetailFilterKas}
                keuanganCards={keuanganCards}
                currentDetailTransactions={currentDetailTransactions}
                setShowTransactionModal={setShowTransactionModal}
                setShowOfficialPdfModal={setShowOfficialPdfModal}
                handleShareWhatsApp={handleShareWhatsApp}
                customStartDate={customStartDate}
                setCustomStartDate={setCustomStartDate}
                customEndDate={customEndDate}
                setCustomEndDate={setCustomEndDate}
                selectedMonthYear={selectedMonthYear}
                setSelectedMonthYear={setSelectedMonthYear}
              />
            </div>
          )}

          {activeTab === 'inventaris' && (
            <div className="space-y-3">
              <InventarisView
                appData={appData}
                role={role}
                activeTheme={activeTheme}
                printOfficialPdf={printOfficialPdf}
                invSubTab={invSubTab}
                setInvSubTab={setInvSubTab}
                invSegment={invSegment}
                setInvSegment={setInvSegment}
                invViewMode={invViewMode}
                setInvViewMode={setInvViewMode}
                selectedInvReportCard={selectedInvReportCard}
                setSelectedInvReportCard={setSelectedInvReportCard}
                filterLokasi={filterLokasi}
                setFilterLokasi={setFilterLokasi}
                filterKondisi={filterKondisi}
                setFilterKondisi={setFilterKondisi}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filteredInventaris={paginatedInventaris}
                invCards={invCards}
                setSelectedDetailItem={setSelectedDetailItem}
                setShowTambahAsetModal={setShowTambahAsetModal}
                setShowMutasiModal={setShowMutasiModal}
                setShowInvPdfModal={setShowInvPdfModal}
                handleShareWhatsApp={handleShareWhatsApp}
              />

              {invSubTab === 'daftar' && visibleAssetCount < filteredInventaris.length && (
                <button
                  onClick={() => setVisibleAssetCount(prev => prev + 10)}
                  className="w-full py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition-colors shadow-sm"
                >
                  Tampilkan Lebih Banyak Aset ({visibleAssetCount} dari {filteredInventaris.length})
                </button>
              )}
            </div>
          )}

          {activeTab === 'pemeliharaan' && (
            <SarprasView
              appData={appData}
              setAppData={setAppData}
              role={role}
              activeTheme={activeTheme}
              sarprasSubTab={sarprasSubTab}
              setSarprasSubTab={setSarprasSubTab}
              sarprasSegment={sarprasSegment}
              setSarprasSegment={setSarprasSegment}
              sarprasViewMode={sarprasViewMode}
              setSarprasViewMode={setSarprasViewMode}
              selectedSarprasReportCard={selectedSarprasReportCard}
              setSelectedSarprasReportCard={setSelectedSarprasReportCard}
              filterWoStatus={filterWoStatus}
              setFilterWoStatus={setFilterWoStatus}
              filteredWoList={filteredWoList}
              sarprasCards={sarprasCards}
              setShowBuatWoModal={setShowBuatWoModal}
              setSelectedWoForSelesai={setSelectedWoForSelesai}
              setSelectedWoForStatusCustom={setSelectedWoForStatusCustom}
              setShowSarprasPdfModal={setShowSarprasPdfModal}
              handleShareWhatsApp={handleShareWhatsApp}
              printOfficialPdf={printOfficialPdf}

            />
          )}

          {activeTab === 'pengaturan' && (
            <SetelView
              appData={appData}
              setAppData={setAppData}
              role={role}
              activeTheme={activeTheme}
              currentThemeKey={currentThemeKey}
              handleThemeChange={handleThemeChange}
              openAccordion={openAccordion}
              toggleAccordion={toggleAccordion}
              newReqNama={newReqNama}
              setNewReqNama={setNewReqNama}
              newReqJabatan={newReqJabatan}
              setNewReqJabatan={setNewReqJabatan}
              newReqKontak={newReqKontak}
              setNewReqKontak={setNewReqKontak}
              handleAddRequester={handleAddRequester}
              handleDeleteRequester={handleDeleteRequester}
              newKatNama={newKatNama}
              setNewKatNama={setNewKatNama}
              handleAddKategori={handleAddKategori}
              handleDeleteKategori={handleDeleteKategori}
              handleExportBackup={handleExportBackup}
              handleImportRestore={handleImportRestore}
              setShowAboutModal={setShowAboutModal}
            />
          )}

        </main>

        {/* 💡 LANGKAH 4: BOTTOM NAVIGATION DENGAN FILTER PERAN */}
        <nav className="bg-white border-t border-slate-200 py-2.5 px-3 fixed sm:absolute bottom-0 left-0 right-0 z-30 flex justify-around items-center print:hidden">
          
          {/* 1. DASHBOARD / EKSEKUTIF (Hanya untuk Admin & Kepala Sekolah) */}
          {(role === 'admin' || role === 'kepala_sekolah') && (
            <button 
              onClick={() => setActiveTab('dashboard')} 
              className={`flex flex-col items-center gap-1 p-1 rounded-xl text-[10px] font-bold transition-colors ${
                activeTab === 'dashboard' ? activeTheme.navActive : 'text-slate-400'
              }`}
            >
              <Icons.Home size={20} />
              <span>{role === 'kepala_sekolah' ? 'Eksekutif' : 'Beranda'}</span>
            </button>
          )}

          {/* 2. INVENTARIS (Hanya untuk Admin & Bendahara) */}
          {(role === 'admin' || role === 'bendahara') && (
            <button 
              onClick={() => setActiveTab('inventaris')} 
              className={`flex flex-col items-center gap-1 p-1 rounded-xl text-[10px] font-bold transition-colors ${
                activeTab === 'inventaris' ? activeTheme.navActive : 'text-slate-400'
              }`}
            >
              <Icons.Box size={20} />
              <span>Inventaris</span>
            </button>
          )}

          {/* 3. KEUANGAN (Khusus Admin Sarpras Utama) */}
          {role === 'admin' && (
            <button 
              onClick={() => setActiveTab('keuangan')} 
              className={`flex flex-col items-center gap-1 p-1 rounded-xl text-[10px] font-bold transition-colors ${
                activeTab === 'keuangan' ? activeTheme.navActive : 'text-slate-400'
              }`}
            >
              <Icons.Wallet size={20} />
              <span>Keuangan</span>
            </button>
          )}

          {/* 4. SARPRAS / WO (Khusus Admin Sarpras Utama) */}
          {role === 'admin' && (
            <button 
              onClick={() => setActiveTab('pemeliharaan')} 
              className={`flex flex-col items-center gap-1 p-1 rounded-xl text-[10px] font-bold transition-colors ${
                activeTab === 'pemeliharaan' ? activeTheme.navActive : 'text-slate-400'
              }`}
            >
              <Icons.Wrench size={20} />
              <span>Sarpras</span>
            </button>
          )}

          {/* 5. SETEL TEMA (Aktif untuk SEMUA PERAN: Admin, Bendahara, Kepsek) */}
          <button 
            onClick={() => setActiveTab('pengaturan')} 
            className={`flex flex-col items-center gap-1 p-1 rounded-xl text-[10px] font-bold transition-colors ${
              activeTab === 'pengaturan' ? activeTheme.navActive : 'text-slate-400'
            }`}
          >
            <Icons.Settings size={20} />
            <span>Setel</span>
          </button>
        </nav>

        {/* MODAL UNIFIED TRANSACTION */}
        {showTransactionModal && (
          <ModalUnifiedTransaction
            onClose={() => setShowTransactionModal(false)}
            onSave={handleSaveTransaction}
            rasioOpsPct={appData.pengaturan?.rasioOpsPct || 30}
            inventarisList={appData.inventaris || []}
            activeTheme={activeTheme}
            triggerToast={triggerToast}
          />
        )}

        {/* MODAL OFFICIAL FINANCIAL PDF WITH SALDO AWAL */}
        {showOfficialPdfModal && selectedReportCard && (
          <ModalOfficialPdfKeuangan
            onClose={() => setShowOfficialPdfModal(false)}
            reportCard={selectedReportCard}
            appData={appData}
            activeTheme={activeTheme}
          />
        )}

        {/* MODAL TAMBAH ASET INVENTARIS */}
        {showTambahAsetModal && (
          <ModalTambahAset
            onClose={() => setShowTambahAsetModal(false)}
            onSave={handleSaveTambahAset}
            kategoriList={appData.kategoriAsetList || ['Elektronik', 'Mebel', 'Atribut Kelas', 'Perlengkapan IBADAH']}
            lokasiList={appData.lokasiList || []}
            activeTheme={activeTheme}
            triggerToast={triggerToast}
          />
        )}

        {/* MODAL QUICK SCAN QR */}
        {showQuickScanModal && (
          <ModalQuickScan
            onClose={() => setShowQuickScanModal(false)}
            inventarisList={appData.inventaris || []}
            onSelectAsset={(item) => {
              setShowQuickScanModal(false);
              setSelectedDetailItem(item);
            }}
            triggerToast={triggerToast}
          />
        )}

        {/* MODAL DETAIL ASET */}
        {selectedDetailItem && (
          <ModalDetailAset
            item={selectedDetailItem}
            onClose={() => setSelectedDetailItem(null)}
            activeTheme={activeTheme}
            appData={appData}
            setAppData={setAppData}
            triggerToast={triggerToast}
          />
        )}
        
        {/* MODAL PDF INVENTARIS */}
        {showInvPdfModal && (
          <ModalInvPdf
            onClose={() => setShowInvPdfModal(false)}
            reportCard={selectedInvReportCard}
            appData={appData}
            activeTheme={activeTheme}
          />
        )}

        {/* MODAL BUAT WORK ORDER */}
        {showBuatWoModal && (
          <ModalBuatWO 
            onClose={() => setShowBuatWoModal(false)}
            onSave={handleSaveBuatWo}
            inventarisList={appData.inventaris || []}
            requesterList={appData.requesterList || []}
            activeTheme={activeTheme}
            triggerToast={triggerToast}
          />
        )}

        {/* MODAL SELESAI WORK ORDER */}
        {selectedWoForSelesai && (
          <ModalSelesaiWO
            wo={selectedWoForSelesai}
            onClose={() => setSelectedWoForSelesai(null)}
            onSave={handleSaveSelesaiWo}
            activeTheme={activeTheme}
            triggerToast={triggerToast}
          />
        )}

        {/* MODAL UPDATE STATUS CUSTOM WO */}
        {selectedWoForStatusCustom && (
          <ModalUpdateStatusWO
            wo={selectedWoForStatusCustom.wo}
            statusTarget={selectedWoForStatusCustom.statusTarget}
            onClose={() => setSelectedWoForStatusCustom(null)}
            onSave={handleSaveStatusCustomWo}
            activeTheme={activeTheme}
            triggerToast={triggerToast}
          />
        )}

        {/* MODAL PDF SARPRAS */}
        {showSarprasPdfModal && (
          <ModalSarprasPdf
            onClose={() => setShowSarprasPdfModal(false)}
            reportCard={selectedSarprasReportCard}
            appData={appData}
            activeTheme={activeTheme}
          />
        )}

        {/* MODAL KUSTOM POP-UP GANTI PERAN BER-PIN */}
        {showSwitchRoleModal && (
          <ModalSwitchRoleWithPin
            onClose={() => setShowSwitchRoleModal(false)}
            onSwitchRole={handleSwitchRoleWithPin}
            currentRole={role}
            activeTheme={activeTheme}
          />
        )}

        {/* MODAL TENTANG APLIKASI */}
        {showAboutModal && (
          <AboutModal onClose={() => setShowAboutModal(false)} />
        )}

      </div>
    </div>
  );
}

// Sub-komponen Modal Transaksi
function ModalUnifiedTransaction({ onClose, onSave, rasioOpsPct, inventarisList, activeTheme, triggerToast }) {
  const [tipe, setTipe] = useState('penerimaan'); 
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));

  const [sumberDana, setSumberDana] = useState('Infak');
  const [nominalIn, setNominalIn] = useState('');
  const [uraianIn, setUraianIn] = useState('');

  const [jenisPengeluaran, setJenisPengeluaran] = useState('rutin');
  const [kasSumber, setKasSumber] = useState('Kas Operasional');
  const [supplier, setSupplier] = useState('');
  const [uraianOut, setUraianOut] = useState('');
  const [barangId, setBarangId] = useState('');
  const [fotoNota, setFotoNota] = useState(null);

  const [items, setItems] = useState([
    { id: 1, namaBarang: '', qty: 1, hargaSatuan: 0 }
  ]);

  const totalPengeluaran = useMemo(() => {
    return items.reduce((sum, item) => {
      const q = parseFloat(item.qty) || 0;
      const h = parseFloat(item.hargaSatuan) || 0;
      return sum + (q * h);
    }, 0);
  }, [items]);

  const handleAddItem = () => {
    setItems(prev => [...prev, { id: Date.now(), namaBarang: '', qty: 1, hargaSatuan: 0 }]);
  };

  const handleItemChange = (id, field, value) => {
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        if (field === 'qty') return { ...item, qty: Math.max(1, parseInt(value, 10) || 1) };
        if (field === 'hargaSatuan') {
          const raw = value.toString().replace(/[^0-9]/g, '');
          return { ...item, hargaSatuan: parseInt(raw, 10) || 0 };
        }
        return { ...item, [field]: value };
      }
      return item;
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (tipe === 'penerimaan') {
      const numIn = parseFloat(nominalIn.replace(/[^0-9]/g, '')) || 0;
      if (numIn <= 0) return triggerToast('Nominal pemasukan harus valid');
      onSave({ tipe: 'penerimaan', tanggal, sumberDana, nominal: numIn, uraian: uraianIn });
    } else {
      if (totalPengeluaran <= 0) return triggerToast('Total pengeluaran harus lebih dari 0');
      if (items.some(i => !i.namaBarang.trim())) return triggerToast('Semua nama barang dalam rincian wajib diisi');

      onSave({
        tipe: 'pengeluaran',
        jenisPengeluaran,
        tanggal,
        kasSumber,
        supplier,
        uraian: uraianOut,
        totalNominal: totalPengeluaran,
        items,
        barangId,
        fotoNota
      });
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="font-extrabold text-base text-slate-800">Form Input Transaksi Utama</h3>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
            <button
              type="button"
              onClick={() => setTipe('penerimaan')}
              className={`py-2 text-xs font-extrabold rounded-xl transition-all ${
                tipe === 'penerimaan' ? `${activeTheme.button} shadow` : 'text-slate-600'
              }`}
            >
              📥 Pemasukan
            </button>
            <button
              type="button"
              onClick={() => setTipe('pengeluaran')}
              className={`py-2 text-xs font-extrabold rounded-xl transition-all ${
                tipe === 'pengeluaran' ? 'bg-rose-700 text-white shadow' : 'text-slate-600'
              }`}
            >
              📤 Pengeluaran
            </button>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tanggal Transaksi</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
            />
          </div>

          {tipe === 'penerimaan' ? (
            <div className="space-y-3 pt-1 border-t border-slate-100">
              <div>
                <label className="text-xs font-bold text-slate-600 uppercase block mb-1">Sumber Dana</label>
                <select
                  value={sumberDana}
                  onChange={(e) => setSumberDana(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="Infak">🕌 Infak Jumat / Komite</option>
                  <option value="BOS">🏫 Dana BOS</option>
                  <option value="CSR">🤝 CSR / Sponsor</option>
                  <option value="Hibah">🎁 Hibah Tokoh Masyarakat</option>
                  <option value="Denda Siswa">⚠️ Denda / Sanksi Siswa</option>
                  <option value="Lainnya">📦 Lainnya</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase block mb-1">Jumlah / Nominal (Rp)</label>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={nominalIn}
                  onChange={(e) => {
                    const raw = e.target.value.replace(/[^0-9]/g, '');
                    setNominalIn(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                  }}
                  required
                  className="w-full p-3 bg-slate-50 border rounded-xl text-base font-extrabold text-slate-900"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 uppercase block mb-1">Uraian / Keterangan</label>
                <textarea
                  rows="2"
                  placeholder="Catatan penerimaan..."
                  value={uraianIn}
                  onChange={(e) => setUraianIn(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs text-slate-800"
                ></textarea>
              </div>
            </div>
          ) : (
            <div className="space-y-3 pt-1 border-t border-slate-100">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pilih Kas Sumber</label>
                <select
                  value={kasSumber}
                  onChange={(e) => setKasSumber(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="Kas Operasional">🏫 Kas Operasional</option>
                  <option value="Kas Infak">🕌 Kas Infak</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Uraian Pengeluaran</label>
                <input
                  type="text"
                  placeholder="Keterangan..."
                  value={uraianOut}
                  onChange={(e) => setUraianOut(e.target.value)}
                  required
                  className="w-full p-2 bg-slate-50 border rounded-xl text-xs text-slate-800"
                />
              </div>

              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <div className="flex justify-between items-center border-b pb-1">
                  <span className="text-xs font-bold text-slate-700 uppercase">Rincian Barang / Jasa</span>
                  <button type="button" onClick={handleAddItem} className="px-2.5 py-1 bg-slate-800 text-white font-bold text-[10px] rounded-lg">
                    + Tambah Item
                  </button>
                </div>

                {items.map((item) => (
                  <div key={item.id} className="p-2 bg-white rounded-xl border border-slate-200 space-y-1 text-xs shadow-sm">
                    <input
                      type="text"
                      placeholder="Nama Barang / Uraian Jasa"
                      value={item.namaBarang}
                      onChange={(e) => handleItemChange(item.id, 'namaBarang', e.target.value)}
                      required
                      className="w-full p-1.5 bg-slate-50 border rounded-lg text-xs"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => handleItemChange(item.id, 'qty', e.target.value)}
                        className="w-full p-1.5 bg-slate-50 border rounded-lg text-xs font-bold"
                      />
                      <input
                        type="text"
                        placeholder="Harga Satuan"
                        value={item.hargaSatuan ? item.hargaSatuan.toLocaleString('id-ID') : ''}
                        onChange={(e) => handleItemChange(item.id, 'hargaSatuan', e.target.value)}
                        className="w-full p-1.5 bg-slate-50 border rounded-lg text-xs font-bold"
                      />
                    </div>
                  </div>
                ))}

                <div className="p-2.5 bg-slate-900 text-white rounded-xl flex justify-between items-center text-xs shadow">
                  <span className="font-bold uppercase text-slate-300">Total:</span>
                  <span className="text-base font-extrabold text-emerald-400">Rp {totalPengeluaran.toLocaleString('id-ID')}</span>
                </div>
              </div>
            </div>
          )}

          <button
            type="submit"
            className={`w-full py-3 font-bold text-xs rounded-xl shadow ${
              tipe === 'penerimaan' ? `${activeTheme.button}` : 'bg-rose-700 hover:bg-rose-800 text-white'
            }`}
          >
            Simpan Transaksi
          </button>
        </form>
      </div>
    </div>
  );
}

// Sub-komponen Modal Registrasi Aset Baru
function ModalTambahAset({ onClose, onSave, kategoriList, lokasiList, activeTheme, triggerToast }) {
  const [nama, setNama] = useState('');
  const [kodeQr, setKodeQr] = useState('');
  const [kategori, setKategori] = useState(kategoriList[0] || 'Umum');
  const [lokasiId, setLokasiId] = useState(lokasiList[0]?.id || '');
  const [kondisi, setKondisi] = useState('baik');
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [harga, setHarga] = useState('');
  const [sumberDana, setSumberDana] = useState('BOS-APBN');

  useEffect(() => {
    if (lokasiList && lokasiList.length > 0 && !lokasiId) {
      setLokasiId(lokasiList[0].id);
    }
  }, [lokasiList, lokasiId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nama.trim()) return triggerToast('Nama barang wajib diisi!');
    if (!lokasiId) return triggerToast('Pilih lokasi penempatan barang!');

    onSave({
      nama,
      kodeQr,
      kategori,
      lokasiId,
      kondisi,
      tahun,
      harga: harga.replace(/[^0-9]/g, ''),
      sumberDana
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="font-extrabold text-base text-slate-800">Registrasi Aset Baru</h3>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Nama Barang / Aset *</label>
            <input
              type="text"
              placeholder="Contoh: Proyektor Epson EB-X400"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              required
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kode Barang / QR</label>
              <input
                type="text"
                placeholder="Auto-generated"
                value={kodeQr}
                onChange={(e) => setKodeQr(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-mono font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kategori</label>
              <select
                value={kategori}
                onChange={(e) => setKategori(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              >
                {kategoriList.map((kat, i) => (
                  <option key={i} value={kat}>{kat}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Lokasi Penempatan *</label>
              <select
                value={lokasiId}
                onChange={(e) => setLokasiId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
                required
              >
                <option value="">-- Pilih Lokasi --</option>
                {(lokasiList || []).map((lok) => (
                  <option key={lok.id} value={lok.id}>
                    {lok.nama_lokasi}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kondisi Aset</label>
              <select
                value={kondisi}
                onChange={(e) => setKondisi(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="baik">🟢 Baik</option>
                <option value="rusak">🔴 Rusak</option>
                <option value="perbaikan">🟡 Perbaikan</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tahun Pengadaan</label>
              <input
                type="number"
                value={tahun}
                onChange={(e) => setTahun(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Harga Perolehan (Rp)</label>
              <input
                type="text"
                inputMode="numeric"
                placeholder="0"
                value={harga}
                onChange={(e) => {
                  const raw = e.target.value.replace(/[^0-9]/g, '');
                  setHarga(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
                }}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Sumber Perolehan / Dana *</label>
            <select
              value={sumberDana}
              onChange={(e) => setSumberDana(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
            >
              <option value="BOS-APBN">🏫 Dana BOS (APBN / Pusat)</option>
              <option value="APBD KABUPATEN">🏛️ APBD Kabupaten / Daerah</option>
              <option value="APBD PROVINSI">🏛️ APBD Provinsi</option>
              <option value="HIBAH PEMDA">🎁 Hibah / Donasi Pemda</option>
              <option value="INFAK / SWAKELOLA">🕌 Infak / Swakelola Sekolah</option>
            </select>
          </div>

          <button
            type="submit"
            className={`w-full py-3 font-bold text-xs rounded-xl shadow ${activeTheme.button}`}
          >
            Simpan Aset ke Database
          </button>
        </form>
      </div>
    </div>
  );
}

// Sub-komponen Modal Detail & Label QR Aset dengan Edit Kondisi & Hapus Aset
function ModalDetailAset({ item, onClose, activeTheme, appData, setAppData, triggerToast }) {
  if (!item) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [kondisi, setKondisi] = useState(item.kondisi || 'baik');
  const [lokasiId, setLokasiId] = useState(item.lokasiId || '');
  const [catatan, setCatatan] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(item.kodeQr || item.kode_barang)}`;
  const namaSekolah = appData?.pengaturan?.namaSekolah || 'SMP NEGERI 3 PULAU LAUT TENGAH';

  // Handler Update Kondisi Aset ke Supabase
  const handleUpdateAset = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const selectedLok = (appData.lokasiList || []).find(l => l.id === lokasiId);
      const namaLokasiBaru = selectedLok?.nama_lokasi || item.lokasi;

      // Map kondisi ke format tampilan & database
      let kondisiDb = 'Baik';
      if (kondisi === 'rusak' || kondisi === 'rusak berat') kondisiDb = 'Rusak Berat';
      else if (kondisi === 'perbaikan' || kondisi === 'rusak ringan') kondisiDb = 'Rusak Ringan';
      else if (kondisi === 'dihapuskan') kondisiDb = 'Dihapuskan';

      // 1. Update DB Supabase
      const { error } = await supabase
        .from('inventaris')
        .update({
          kondisi: kondisiDb,
          lokasi_id: lokasiId || item.lokasiId
        })
        .eq('id', item.id);

      if (error) throw error;

      // 2. Update State Lokal React
      setAppData(prev => ({
        ...prev,
        inventaris: (prev.inventaris || []).map(inv => 
          inv.id === item.id ? {
            ...inv,
            kondisi: kondisi.toLowerCase(),
            lokasi: namaLokasiBaru,
            lokasiId: lokasiId || inv.lokasiId
          } : inv
        )
      }));

      triggerToast('✅ Status & Kondisi Aset Berhasil Diperbarui!');
      setIsEditing(false);
    } catch (err) {
      console.error('Error Update Aset:', err);
      triggerToast(`⚠️ Gagal memperbarui aset: ${err.message || 'Cek koneksi'}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handler Penghapusan Aset (Soft Delete / Hapus Resmi)
  const handleHapusAsetResmi = async () => {
    if (!window.confirm(`Apakah Anda yakin ingin mengusulkan penghapusan aset "${item.nama}"? Aset akan ditandai sebagai 'DIHAPUSKAN'.`)) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('inventaris')
        .update({ kondisi: 'Dihapuskan' })
        .eq('id', item.id);

      if (error) throw error;

      setAppData(prev => ({
        ...prev,
        inventaris: (prev.inventaris || []).map(inv => 
          inv.id === item.id ? { ...inv, kondisi: 'dihapuskan' } : inv
        )
      }));

      triggerToast('🗑️ Aset Berhasil Ditandai Dihapuskan!');
      onClose();
    } catch (err) {
      console.error('Error Hapus Aset:', err);
      triggerToast('❌ Gagal mengusulkan penghapusan aset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintLabel = () => {
    const printWindow = window.open('', '_blank', 'width=650,height=450');
    if (!printWindow) return alert('Izinkan pop-up di browser untuk mencetak label.');

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Stiker Label Aset - ${item.kodeQr || item.kode_barang}</title>
          <style>
            @page { size: 85.6mm 53.9mm; margin: 0; }
            * { box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', Arial, sans-serif; 
              margin: 0; padding: 0; background-color: #ffffff;
              display: flex; justify-content: center; align-items: center;
              height: 100vh; -webkit-print-color-adjust: exact; print-color-adjust: exact;
            }
            .credit-card-label {
              width: 85.6mm; height: 53.9mm; padding: 3.5mm 4.5mm;
              border: 1.5pt solid #0f172a; border-radius: 3mm;
              display: flex; flex-direction: column; justify-content: space-between; background: #ffffff;
            }
            .label-header {
              border-bottom: 1pt solid #cbd5e1; padding-bottom: 1.5mm;
              display: flex; justify-content: space-between; align-items: center;
            }
            .school-name {
              font-size: 8.5pt; font-weight: 900; color: #0f172a;
              text-transform: uppercase; letter-spacing: 0.3pt;
            }
            .tag-badge {
              font-size: 5.5pt; font-weight: 800; background: #047857;
              color: #ffffff; padding: 1pt 4pt; border-radius: 2pt; text-transform: uppercase;
            }
            .label-body {
              display: flex; gap: 3.5mm; align-items: center;
              margin-top: 1.5mm; margin-bottom: 1.5mm;
            }
            .qr-section { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
            .qr-img { width: 25mm; height: 25mm; object-fit: contain; }
            .code-badge {
              font-family: monospace; font-size: 6.5pt; font-weight: 800;
              background: #f1f5f9; color: #0f172a; padding: 1pt 3pt; border-radius: 2pt; margin-top: 1.5mm;
            }
            .info-section { flex: 1; display: flex; flex-direction: column; gap: 1mm; overflow: hidden; }
            .sumber-dana-title { font-size: 5.5pt; font-weight: 800; color: #64748b; text-transform: uppercase; }
            .sumber-dana-badge {
              font-size: 8.5pt; font-weight: 900; color: #0f172a;
              border-bottom: 1pt solid #e2e8f0; padding-bottom: 1mm; margin-bottom: 1mm; letter-spacing: 0.3pt;
            }
            .asset-nama {
              font-size: 8pt; font-weight: 700; color: #334155;
              line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
            }
            .info-row { font-size: 6.5pt; color: #334155; display: flex; align-items: center; gap: 2pt; }
            .info-label { font-weight: 600; color: #64748b; width: 14mm; }
            .info-value { font-weight: 600; color: #0f172a; }
            .label-footer {
              border-top: 0.5pt dashed #cbd5e1; padding-top: 1mm;
              font-size: 5pt; color: #94a3b8; text-align: center; font-weight: 600; text-transform: uppercase;
            }
          </style>
        </head>
        <body>
          <div class="credit-card-label">
            <div class="label-header">
              <span class="school-name">${namaSekolah}</span>
              <span class="tag-badge">INVENTARIS</span>
            </div>
            <div class="label-body">
              <div class="qr-section">
                <img id="qrImg" src="${qrImageUrl}" class="qr-img" />
                <span class="code-badge">${item.kodeQr || item.kode_barang}</span>
              </div>
              <div class="info-section">
                <span class="sumber-dana-title">SUMBER DANA :</span>
                <div class="sumber-dana-badge">[ ${item.sumberDana || 'INFAK / SWAKELOLA'} ]</div>
                <div class="asset-nama" title="${item.nama}">${item.nama}</div>
                <div class="info-row"><span class="info-label">Kategori</span>: <span class="info-value">${item.kategori}</span></div>
                <div class="info-row"><span class="info-label">Lokasi</span>: <span class="info-value">📍 ${item.lokasi}</span></div>
                <div class="info-row"><span class="info-label">Tahun</span>: <span class="info-value">${item.tahun}</span></div>
              </div>
            </div>
            <div class="label-footer">
              ASET RESMI SEKOLAH • DILARANG MENCOPOT/MEMINDAHKAN LABEL TANPA IZIN
            </div>
          </div>
          <script>
            const img = document.getElementById('qrImg');
            function doPrint() { window.print(); setTimeout(function() { window.close(); }, 500); }
            if (img && img.complete) { doPrint(); } 
            else if (img) { img.onload = doPrint; img.onerror = doPrint; } 
            else { doPrint(); }
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="font-extrabold text-base text-slate-800">
            {isEditing ? '✏️ Edit Kondisi & Lokasi' : 'Detail & Label QR Aset'}
          </h3>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm">✕</button>
        </div>

        {!isEditing ? (
          /* VIEW MODE: TAMPILAN DETAIL ASET */
          <div className="space-y-3 text-xs">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col items-center justify-center space-y-2 text-center">
              <div className="bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                <img src={qrImageUrl} alt={`QR ${item.kodeQr}`} className="w-32 h-32 object-contain" />
              </div>
              <div>
                <span className="font-mono text-xs font-black text-slate-800 bg-slate-200 px-2.5 py-1 rounded-lg block w-fit mx-auto">
                  {item.kodeQr || item.kode_barang}
                </span>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-0.5">
              <h4 className="font-bold text-xs text-slate-800">{item.nama}</h4>
              <p className="text-[11px] text-slate-500 font-medium">Kategori: {item.kategori}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Lokasi Penempatan</span>
                <span className="font-bold text-slate-700">📍 {item.lokasi}</span>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Kondisi Aset</span>
                <span className={`font-bold capitalize ${
                  item.kondisi?.toLowerCase().includes('baik') 
                    ? 'text-emerald-600' 
                    : item.kondisi?.toLowerCase().includes('dihapus') 
                    ? 'text-slate-500 line-through' 
                    : item.kondisi?.toLowerCase().includes('ringan') || item.kondisi?.toLowerCase().includes('perbaikan')
                    ? 'text-amber-600 font-extrabold' // 🟡 Warna Kuning/Amber untuk Rusak Ringan
                    : 'text-rose-600 font-extrabold'  // 🔴 Warna Merah untuk Rusak Berat
                }`}>
                  {item.kondisi}
                </span>
              </div>
            </div>

            {/* Tombol Aksi Lengkap */}
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1"
                >
                  <span>✏️</span> Edit Kondisi
                </button>
                <button
                  type="button"
                  onClick={handlePrintLabel}
                  className="py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1"
                >
                  <span>🖨️</span> Cetak Stiker
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleHapusAsetResmi}
                  disabled={isSubmitting}
                  className="py-2.5 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  <span>🗑️</span> Usulkan Hapus
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className={`py-2.5 ${activeTheme.button} font-bold text-xs rounded-xl shadow`}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* EDIT MODE: FORM UBAH KONDISI & LOKASI */
          <form onSubmit={handleUpdateAset} className="space-y-3 text-xs">
            <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-2xl text-[11px] text-amber-900 font-medium">
              Updating untuk: <strong>{item.nama}</strong> ({item.kodeQr})
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kondisi Barang *</label>
              <select
                value={kondisi}
                onChange={(e) => setKondisi(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="baik">🟢 Baik (Berfungsi 100%)</option>
                <option value="rusak ringan">🟡 Rusak Ringan (Bisa Diperbaiki)</option>
                <option value="rusak berat">🔴 Rusak Berat (Mati Total)</option>
                <option value="dihapuskan">⚪ Dihapuskan / Mutasi</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Pindahkan Lokasi Ruangan</label>
              <select
                value={lokasiId}
                onChange={(e) => setLokasiId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              >
                <option value="">-- Tetap di Ruangan Saat Ini ({item.lokasi}) --</option>
                {(appData.lokasiList || []).map((lok) => (
                  <option key={lok.id} value={lok.id}>{lok.nama_lokasi}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Catatan Perubahan (Opsional)</label>
              <textarea
                rows="2"
                placeholder="Alasan perubahan kondisi/lokasi..."
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                className="w-full p-2 bg-slate-50 border rounded-xl text-xs text-slate-800"
              ></textarea>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`py-2.5 ${activeTheme.button} font-bold text-xs rounded-xl shadow`}
              >
                {isSubmitting ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

// Sub-komponen Modal Quick Scan Scanner
function ModalQuickScan({ onClose, inventarisList, onSelectAsset, triggerToast }) {
  const [inputCode, setInputCode] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    if (!inputCode.trim()) return;

    const matched = inventarisList.find(
      i => i.kodeQr.toLowerCase() === inputCode.trim().toLowerCase() ||
           i.nama.toLowerCase().includes(inputCode.trim().toLowerCase())
    );

    if (matched) {
      onSelectAsset(matched);
      triggerToast(`🔎 Aset Ditemukan: ${matched.nama}`);
    } else {
      triggerToast('❌ Kode QR / Nama Aset tidak ditemukan di database.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="font-extrabold text-base text-slate-800">Pemindai QR Aset</h3>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm">✕</button>
        </div>

        <div className="space-y-4 text-xs">
          <div className="bg-slate-900 rounded-2xl p-6 text-center text-white space-y-3 relative overflow-hidden">
            <div className="w-32 h-32 mx-auto border-2 border-dashed border-emerald-400 rounded-2xl flex flex-col items-center justify-center relative animate-pulse">
              <span className="text-3xl">📷</span>
              <span className="text-[9px] text-emerald-300 font-mono mt-1">Arahkan Kamera</span>
            </div>
            <p className="text-[10px] text-slate-400">Tempelkan atau ketikkan kode unik aset untuk simulasi pemindaian cepat:</p>
          </div>

          <form onSubmit={handleSearch} className="space-y-2">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kode QR / ID Barang</label>
              <input
                type="text"
                placeholder="Masukkan Kode QR (Contoh: AST-123456)"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                className="w-full p-3 bg-slate-50 border rounded-xl font-mono text-xs font-bold text-slate-800 text-center"
                autoFocus
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow"
            >
              Cari & Buka Aset
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// Sub-Komponen Modal Tentang Aplikasi SATSET
function AboutModal({ onClose }) {
  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-sm w-full p-6 space-y-4 shadow-2xl my-auto border border-slate-100 text-slate-800 relative">
        
        {/* Tombol Tutup X */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold flex items-center justify-center text-sm transition-colors"
        >
          ✕
        </button>

        {/* Header Modal */}
        <div className="text-center space-y-2 pt-2">
          <div className="w-16 h-16 bg-emerald-800 p-2 rounded-2xl mx-auto shadow-md flex items-center justify-center">
            <img 
              src={SATSET_BRAND.logoSrc || '/Satset-512.png'} 
              alt="Logo SATSET" 
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h3 className="font-black text-xl text-slate-900 tracking-tight">{SATSET_BRAND.namaAplikasi}</h3>
            <p className="text-[11px] font-bold text-emerald-700 tracking-wide uppercase">{SATSET_BRAND.tagline}</p>
          </div>
        </div>

        {/* Deskripsi */}
        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-2 text-xs leading-relaxed text-slate-600">
          <p className="font-semibold text-slate-800 text-[11px] uppercase tracking-wider">
            {SATSET_BRAND.kepanjangan}
          </p>
          <p className="text-[11px]">
            {SATSET_BRAND.deskripsiResmi}
          </p>
        </div>

        {/* Versi & Footer */}
        <div className="border-t pt-3 flex justify-between items-center text-[10px] text-slate-400 font-mono">
          <span>Pengembalian & Sarpras</span>
          <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
            {SATSET_BRAND.versi}
          </span>
        </div>

        {/* Tombol Tutup */}
        <button
          onClick={onClose}
          className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl shadow transition-all active:scale-95"
        >
          Tutup Informasi
        </button>

      </div>
    </div>
  );
}

// Sub-Komponen Modal Permintaan WO Baru
function ModalBuatWO({ onClose, onSave, inventarisList = [], requesterList = [], activeTheme, triggerToast }) {
  const [requestorType, setRequestorType] = useState(
    requesterList.length > 0 ? `${requesterList[0].nama} (${requesterList[0].jabatan})` : 'Tim Sarpras Sekolah'
  );
  const [sumberFasilitas, setSumberFasilitas] = useState('aset');
  const [invId, setInvId] = useState('');
  const [fasilitasCustom, setFasilitasCustom] = useState('');
  const [prioritas, setPrioritas] = useState('Sedang');
  const [isMandiri, setIsMandiri] = useState(true);
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [deskripsi, setDeskripsi] = useState('');
  
  // State Foto Before Opsional
  const [fotoBefore, setFotoBefore] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFotoBeforeChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCompressing(true);
    try {
      const compressed = await compressImage(file);
      setFotoBefore(compressed);
      triggerToast('📷 Foto kondisi awal berhasil dikompresi!');
    } catch (err) {
      triggerToast('❌ Gagal mengompresi foto.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    let namaFasilitasFinal = fasilitasCustom;

    if (sumberFasilitas === 'aset') {
      const selectedItem = inventarisList.find(i => i.id === invId);
      if (!selectedItem) return triggerToast('Pilih barang aset yang ingin diperbaiki!');
      namaFasilitasFinal = selectedItem.nama;
    } else if (!namaFasilitasFinal.trim()) {
      return triggerToast('Ketikkan nama fasilitas yang rusak!');
    }

    if (!deskripsi.trim()) return triggerToast('Deskripsi kerusakan wajib diisi!');

    onSave({
      dimintaOleh: requestorType,
      fasilitas: namaFasilitasFinal,
      invId: sumberFasilitas === 'aset' ? invId : null,
      prioritas,
      isMandiri,
      tanggal,
      deskripsi,
      fotoBefore // Mengirim data foto before (bisa null jika tidak diupload)
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="font-extrabold text-base text-slate-800">Permintaan WO Pemeliharaan</h3>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Diminta Oleh (Master Requester)</label>
            <select
              value={requestorType}
              onChange={(e) => setRequestorType(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
            >
              {requesterList.map(req => (
                <option key={req.id} value={`${req.nama} (${req.jabatan})`}>
                  {req.nama} — {req.jabatan}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Jenis Objek Perbaikan</label>
            <div className="grid grid-cols-2 gap-2 mb-2">
              <button
                type="button"
                onClick={() => setSumberFasilitas('aset')}
                className={`py-2 font-bold rounded-xl border transition-all ${sumberFasilitas === 'aset' ? `${activeTheme.button}` : 'bg-slate-50 text-slate-600'}`}
              >
                Aset Terdaftar
              </button>
              <button
                type="button"
                onClick={() => setSumberFasilitas('bangunan')}
                className={`py-2 font-bold rounded-xl border transition-all ${sumberFasilitas === 'bangunan' ? `${activeTheme.button}` : 'bg-slate-50 text-slate-600'}`}
              >
                Fasilitas Umum
              </button>
            </div>

            {sumberFasilitas === 'aset' ? (
              <select
                value={invId}
                onChange={(e) => setInvId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
              >
                <option value="">-- Pilih Barang Inventaris --</option>
                {inventarisList.map(item => (
                  <option key={item.id} value={item.id}>{item.nama} ({item.lokasi})</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Contoh: Wastafel Kelas 8A, Pintu Lab, Lampu Selasar"
                value={fasilitasCustom}
                onChange={(e) => setFasilitasCustom(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
              />
            )}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Prioritas</label>
              <select
                value={prioritas}
                onChange={(e) => setPrioritas(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
              >
                <option value="Rendah">🟢 Rendah</option>
                <option value="Sedang">🟡 Sedang</option>
                <option value="Tinggi">🔴 Tinggi / Mendesak</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 block mb-1">Metode Kerjaan</label>
              <select
                value={isMandiri ? '1' : '0'}
                onChange={(e) => setIsMandiri(e.target.value === '1')}
                className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
              >
                <option value="1">💪 Swakelola Sarpras</option>
                <option value="0">🛠️ Teknisi Luar</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Tanggal Permintaan</label>
            <input
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-600 block mb-1">Deskripsi Kerusakan</label>
            <textarea
              rows="2"
              placeholder="Jelaskan kendala/kerusakan..."
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border rounded-xl font-medium text-slate-800"
            ></textarea>
          </div>

          {/* Kolom Foto Before (Opsional) */}
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase block">
              📷 Foto Kondisi Kerusakan (Opsional)
            </label>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFotoBeforeChange}
              disabled={isCompressing}
              className="w-full text-[10px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-slate-800 file:text-white hover:file:bg-slate-900"
            />
            {isCompressing && <p className="text-[9px] text-amber-600 font-bold animate-pulse">Mengompresi foto...</p>}
            {fotoBefore && (
              <div className="mt-1 relative w-20 h-20 rounded-lg overflow-hidden border border-slate-300">
                <img src={fotoBefore} alt="Preview Before" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setFotoBefore(null)}
                  className="absolute top-0.5 right-0.5 bg-rose-600 text-white w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          <button type="submit" className={`w-full py-3 ${activeTheme.button} font-bold text-xs rounded-xl shadow`}>
            Simpan & Buat Permintaan WO
          </button>
        </form>
      </div>
    </div>
  );
}

// Sub-Komponen Modal Penyelesaian WO
function ModalSelesaiWO({ wo, onClose, onSave, activeTheme, triggerToast }) {
  const [biaya, setBiaya] = useState('');
  const [catatan, setCatatan] = useState('');
  const [tglSelesai, setTglSelesai] = useState(new Date().toISOString().slice(0, 10));

  // State Foto After Opsional
  const [fotoAfter, setFotoAfter] = useState(null);
  const [isCompressing, setIsCompressing] = useState(false);

  const handleFotoAfterChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsCompressing(true);
    try {
      const compressed = await compressImage(file);
      setFotoAfter(compressed);
      triggerToast('📷 Foto hasil perbaikan berhasil dikompresi!');
    } catch (err) {
      triggerToast('❌ Gagal mengompresi foto.');
    } finally {
      setIsCompressing(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      woId: wo.id,
      biaya: biaya.replace(/[^0-9]/g, ''),
      catatan,
      tglSelesai,
      fotoAfter // Mengirim data foto after (bisa null)
    });
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="font-extrabold text-base text-slate-800">Penyelesaian Work Order</h3>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm">✕</button>
        </div>

        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
          <span className="font-mono text-[10px] font-bold text-slate-500 block">{wo.noWo}</span>
          <h4 className="font-extrabold text-slate-800">{wo.fasilitas}</h4>
          <p className="text-[11px] text-slate-500 italic">"{wo.deskripsi}"</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tanggal Selesai</label>
            <input
              type="date"
              value={tglSelesai}
              onChange={(e) => setTglSelesai(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Biaya Perbaikan / Bahan (Rp)</label>
            <input
              type="text"
              inputMode="numeric"
              placeholder="0 (Jika Swakelola Tanpa Biaya)"
              value={biaya}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '');
                setBiaya(raw ? parseInt(raw, 10).toLocaleString('id-ID') : '');
              }}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Catatan Penanganan *</label>
            <textarea
              rows="2"
              placeholder="Rincian perbaikan yang telah dilakukan..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs text-slate-800"
            ></textarea>
          </div>

          {/* Kolom Foto After (Opsional) */}
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase block">
              📸 Foto Hasil Perbaikan (Opsional)
            </label>
            <input
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFotoAfterChange}
              disabled={isCompressing}
              className="w-full text-[10px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-emerald-700 file:text-white hover:file:bg-emerald-800"
            />
            {isCompressing && <p className="text-[9px] text-amber-600 font-bold animate-pulse">Mengompresi foto...</p>}
            {fotoAfter && (
              <div className="mt-1 relative w-20 h-20 rounded-lg overflow-hidden border border-slate-300">
                <img src={fotoAfter} alt="Preview After" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setFotoAfter(null)}
                  className="absolute top-0.5 right-0.5 bg-rose-600 text-white w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow"
          >
            Simpan & Selesaikan WO
          </button>
        </form>
      </div>
    </div>
  );
}

// Sub-Komponen Modal Update Status Custom WO
function ModalUpdateStatusWO({ wo, statusTarget, onClose, onSave, activeTheme, triggerToast }) {
  const isDitunda = statusTarget === 'ditunda';
  const [tglUpdate, setTglUpdate] = useState(new Date().toISOString().slice(0, 10));
  const [alasan, setAlasan] = useState(
    isDitunda ? 'Menunggu pencairan dana BOS berikutnya' : 'Dibatalkan oleh tim Sarpras'
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!alasan.trim()) return triggerToast('Wajib mengisi alasan penundaan/pembatalan!');

    onSave({
      woId: wo.id,
      statusTarget,
      tglUpdate,
      alasan
    });
  };

  // Di dalam ModalBuatWO / ModalSelesaiWO:
  const handleFileChange = async (e, setFotoState) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const compressedResult = await compressImage(file, 800, 0.7);
      setFotoState(compressedResult); // Simpan hasil Base64 terkompresi
      triggerToast('📷 Foto berhasil dikompresi!');
    } catch (err) {
      triggerToast('❌ Gagal memproses gambar.');
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="font-extrabold text-base text-slate-800">
            {isDitunda ? '🟡 Penundaan Work Order' : '🔴 Pembatalan Work Order'}
          </h3>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm">✕</button>
        </div>

        <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-1">
          <span className="font-mono text-[10px] font-bold text-slate-500 block">{wo.noWo}</span>
          <h4 className="font-extrabold text-slate-800">{wo.fasilitas}</h4>
          <p className="text-[11px] text-slate-500 italic">"{wo.deskripsi}"</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tanggal Update Status</label>
            <input
              type="date"
              value={tglUpdate}
              onChange={(e) => setTglUpdate(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              required
            />
          </div>

          <div>
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              Alasan {isDitunda ? 'Penundaan' : 'Pembatalan'} *
            </label>
            <textarea
              rows="3"
              placeholder={isDitunda ? 'Misal: Menunggu pencairan Dana BOS / Sparepart Inden' : 'Misal: Salah input / Tidak dapat diperbaiki'}
              value={alasan}
              onChange={(e) => setAlasan(e.target.value)}
              required
              className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs text-slate-800"
            ></textarea>
          </div>

          <button
            type="submit"
            className={`w-full py-3 font-bold text-xs rounded-xl shadow text-white ${
              isDitunda ? 'bg-amber-600 hover:bg-amber-700' : 'bg-rose-600 hover:bg-rose-700'
            }`}
          >
            {isDitunda ? 'Konfirmasi Penundaan WO' : 'Konfirmasi Pembatalan WO'}
          </button>
        </form>
      </div>
    </div>
  );
}

// 1. SUB-KOMPONEN MODAL PDF KEUANGAN RESMI
export const printOfficialPdf = (reportCard, appData, tipeLaporan = 'keuangan') => {
  const printWin = window.open('', '_blank', 'width=850,height=900');
  if (!printWin) return alert('Mohon izinkan pop-up di browser untuk mengunduh PDF.');

  const isKeuangan = tipeLaporan === 'keuangan';
  const isSarpras = tipeLaporan === 'sarpras';
  const isInventaris = tipeLaporan === 'inventaris';
  const isPenghapusan = tipeLaporan === 'penghapusan';

  // --- KALKULASI KEUANGAN ---
  let saldoAwalOps = reportCard?.saldoAwalOps || 0;
  let totalMasukOps = (reportCard?.trxListOps || [])
    .filter(t => t.tipe === 'penerimaan')
    .reduce((s, t) => s + (t.nominal || 0), 0);
  let totalKeluarOps = (reportCard?.trxListOps || [])
    .filter(t => t.tipe === 'pengeluaran')
    .reduce((s, t) => s + (t.nominal || t.totalNominal || 0), 0);
  let saldoAkhirOps = saldoAwalOps + totalMasukOps - totalKeluarOps;

  let saldoAwalInfak = reportCard?.saldoAwalInfak || 0;
  let totalMasukInfak = (reportCard?.trxListInfak || [])
    .filter(t => t.tipe === 'penerimaan')
    .reduce((s, t) => s + (t.nominal || 0), 0);
  let totalKeluarInfak = (reportCard?.trxListInfak || [])
    .filter(t => t.tipe === 'pengeluaran')
    .reduce((s, t) => s + (t.nominal || t.totalNominal || 0), 0);
  let saldoAkhirInfak = saldoAwalInfak + totalMasukInfak - totalKeluarInfak;

  let totalSaldoGabungan = saldoAkhirOps + saldoAkhirInfak;

  // --- KALKULASI SARPRAS ---
  let totalBiayaSarpras = (reportCard?.woList || []).reduce((s, w) => s + (w.biaya || 0), 0);

  // --- KALKULASI INVENTARIS ---
  let totalAset = (reportCard?.itemList || []).length;

  // Membaca hargaPerolehan, harga_perolehan (Supabase), atau harga (Lokal)
  let totalValuasiAset = (reportCard?.itemList || []).reduce(
    (s, i) => s + Number(i.hargaPerolehan || i.harga_perolehan || i.harga || 0), 0
  );
  let totalAsetBaik = (reportCard?.itemList || []).filter(i => i.kondisi === 'baik').length;
  let totalAsetRusak = (reportCard?.itemList || []).filter(i => i.kondisi === 'rusak' || i.kondisi === 'perbaikan').length;

  const titleMap = {
    keuangan: 'LAPORAN KEUANGAN SEKOLAH (OPERASIONAL & INFAK)',
    sarpras: 'BERITA ACARA & REKAPITULASI PEMELIHARAAN SARPRAS',
    inventaris: 'LAPORAN REKAPITULASI INVENTARIS & KARTU RUANGAN (KIR)',
    penghapusan: 'BERITA ACARA PENGHAPUSAN / PEMUSNAHAN ASET SEKOLAH'
  };
  
  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <title>${titleMap[tipeLaporan]} - ${reportCard?.title || ''}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 15mm 25mm 15mm 25mm; /* Margin Kiri & Kanan 2,5 cm */
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            font-size: 8.5pt;
            color: #0f172a;
            margin: 0;
            padding: 0;
            line-height: 1.3;
          }
          
          /* KOP SURAT */
          .kop-container {
            text-align: center;
            border-bottom: 3px double #0f172a;
            padding-bottom: 8px;
            margin-bottom: 14px;
          }
          .kop-container h1 {
            font-size: 10.5pt;
            margin: 0;
            text-transform: uppercase;
            font-weight: 800;
            letter-spacing: 0.5px;
            color: #1e293b;
          }
          .kop-container h2 {
            font-size: 12pt;
            margin: 2px 0 3px 0;
            text-transform: uppercase;
            font-weight: 900;
            color: #0f172a;
          }
          .kop-container p {
            font-size: 7.5pt;
            margin: 0;
            font-style: italic;
            color: #475569;
          }
          
          /* JUDUL LAPORAN */
          .judul-container {
            text-align: center;
            margin-bottom: 14px;
          }
          .judul-container h3 {
            font-size: 9.5pt;
            font-weight: 800;
            text-transform: uppercase;
            text-decoration: underline;
            margin: 0 0 3px 0;
            color: #0f172a;
          }
          .judul-container p {
            font-size: 8pt;
            margin: 0;
            font-weight: 600;
            color: #475569;
          }

          /* RINGKASAN EKSEKUTIF INVENTARIS */
          .summary-box {
            background-color: #f8fafc;
            border: 1px solid #cbd5e1;
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 8pt;
          }
          .summary-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4px 12px;
            margin-top: 4px;
          }
          
          /* HEADER SEKSI KAS */
          .sec-head-ops {
            background-color: #eff6ff;
            border: 1px solid #bfdbfe;
            padding: 5px 10px;
            font-weight: 800;
            font-size: 8pt;
            display: flex;
            justify-content: space-between;
            color: #1e40af;
            border-radius: 6px;
          }
          .sec-head-infak {
            background-color: #ecfdf5;
            border: 1px solid #a7f3d0;
            padding: 5px 10px;
            font-weight: 800;
            font-size: 8pt;
            display: flex;
            justify-content: space-between;
            color: #065f46;
            border-radius: 6px;
          }
          
          /* TABEL */
          table {
            width: 100%;
            border-collapse: collapse;
            font-size: 7.5pt;
          }
          th, td {
            border: 1px solid #cbd5e1;
            padding: 4px 7px;
          }
          th {
            background-color: #f8fafc;
            font-weight: 700;
            color: #334155;
            text-transform: uppercase;
          }
          
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .font-mono { font-family: monospace; font-weight: 700; }
          
          /* KOTAK SUB-TOTAL & GRAND TOTAL */
          .subtotal-box-ops {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 5px 10px;
            font-weight: 800;
            font-size: 8pt;
            display: flex;
            justify-content: space-between;
            color: #1e3a8a;
            border-radius: 6px;
          }
          .subtotal-box-infak {
            background-color: #f8fafc;
            border: 1px solid #e2e8f0;
            padding: 5px 10px;
            font-weight: 800;
            font-size: 8pt;
            display: flex;
            justify-content: space-between;
            color: #064e3b;
            border-radius: 6px;
          }
          .grand-total-box {
            background-color: #0f172a;
            color: #ffffff;
            padding: 8px 12px;
            font-weight: 800;
            font-size: 9pt;
            display: flex;
            justify-content: space-between;
            border-radius: 8px;
          }
          
          /* TANDA TANGAN */
          .ttd-container {
            margin-top: 24px;
            display: flex;
            justify-content: space-between;
            font-size: 8pt;
            page-break-inside: avoid;
          }
          .ttd-box {
            text-align: center;
            width: 42%;
          }
          .ttd-space {
            height: 48px;
          }
          .nama-ttd {
            font-weight: 800;
            text-decoration: underline;
            color: #0f172a;
          }
          .nip-ttd {
            font-size: 7.5pt;
            color: #64748b;
            font-family: monospace;
          }
        </style>
      </head>
      <body>
        <!-- KOP SURAT -->
        <div class="kop-container">
          <h1>DINAS PENDIDIKAN KABUPATEN KOTABARU</h1>
          <h2>SMP NEGERI 3 PULAU LAUT TENGAH</h2>
          <p>Jl. Raya Tanjung Serdang KM. 19,5 Desa Pantai Baru Kec. Pulaulaut Tengah Kab. Kotabaru</p>
        </div>

        <!-- JUDUL LAPORAN -->
        <div class="judul-container">
          <h3>${titleMap[tipeLaporan]}</h3>
          <p>${reportCard?.title || ''} — (${reportCard?.subtitle || ''})</p>
        </div>

        ${isPenghapusan ? `
          <!-- NARASI BERITA ACARA -->
          <div style="font-size: 8pt; margin-bottom: 12px; text-align: justify; line-height: 1.4;">
            Pada hari ini, <strong>${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong>, 
            berdasarkan hasil pemeriksaan dan verifikasi fisik inventaris sekolah, kami yang bertanda tangan di bawah ini menyatakan bahwa barang/aset terlampir dalam kondisi 
            <strong>RUSAK BERAT / TIDAK EKONOMIS UNTUK DIPERBAIKI</strong> dan telah disetujui untuk diusulkan <strong>DIHAPUSKAN / DIMUSNAHKAN</strong> dari daftar inventaris aktif sekolah.
          </div>

          <!-- TABEL ASET YANG DIHAPUSKAN -->
          <table>
            <thead>
              <tr>
                <th style="width: 25px;" class="text-center">No</th>
                <th style="width: 105px;">Kode QR / ID</th>
                <th>Nama Barang / Aset</th>
                <th style="width: 110px;">Lokasi Terakhir</th>
                <th style="width: 75px;" class="text-center">Status</th>
                <th style="width: 90px;" class="text-right">Valuasi Awal (Rp)</th>
              </tr>
            </thead>
            <tbody>
              ${(reportCard?.itemList || []).length > 0 ? (reportCard.itemList).map((item, i) => `
                <tr>
                  <td class="text-center">${i + 1}</td>
                  <td class="font-mono">${item.kodeQr || item.kode_barang || '-'}</td>
                  <td><strong>${item.nama || item.nama_barang}</strong></td>
                  <td>${item.lokasi || '-'}</td>
                  <td class="text-center" style="font-weight: bold; color: #b91c1c;">DIHAPUSKAN</td>
                  <td class="text-right" style="font-weight:700;">Rp ${(Number(item.hargaPerolehan || item.harga || 0)).toLocaleString('id-ID')}</td>
                </tr>
              `).join('') : '<tr><td colSpan="6" class="text-center">Tidak ada aset yang dihapuskan.</td></tr>'}
            </tbody>
          </table>

          <div style="height: 12px;"></div>
          <div class="grand-total-box" style="background-color:#fff; color:#0f172a; border:1px solid #cbd5e1;">
            <span>TOTAL VALUASI ASET DIHAPUSKAN:</span>
            <span style="color:#b91c1c;">Rp ${(reportCard?.itemList || []).reduce((s,i)=>s+Number(i.hargaPerolehan||i.harga||0),0).toLocaleString('id-ID')}</span>
          </div>
        ` : ''}

        ${isKeuangan ? `
          <!-- 1. KAS OPERASIONAL -->
          <div class="sec-head-ops">
            <span>BAGIAN 1: RINCIAN KAS OPERASIONAL</span>
            <span>Saldo Awal Periode: Rp ${saldoAwalOps.toLocaleString('id-ID')}</span>
          </div>
          <div style="height: 8px;"></div>
          <table>
            <thead>
              <tr>
                <th style="width: 25px;" class="text-center">No</th>
                <th style="width: 95px;">Kode TRX</th>
                <th>Uraian Transaksi</th>
                <th style="width: 85px;" class="text-right">Pemasukan</th>
                <th style="width: 85px;" class="text-right">Pengeluaran</th>
              </tr>
            </thead>
            <tbody>
              ${(reportCard?.trxListOps || []).length > 0 ? (reportCard.trxListOps).map((t, i) => `
                <tr>
                  <td class="text-center">${i + 1}</td>
                  <td class="font-mono">${t.no}</td>
                  <td>${t.ket}</td>
                  <td class="text-right" style="color:#047857; font-weight:700;">
                    ${t.tipe === 'penerimaan' ? (t.nominal || 0).toLocaleString('id-ID') : '-'}
                  </td>
                  <td class="text-right" style="color:#b91c1c; font-weight:700;">
                    ${t.tipe === 'pengeluaran' ? (t.nominal || t.totalNominal || 0).toLocaleString('id-ID') : '-'}
                  </td>
                </tr>
              `).join('') : '<tr><td colSpan="5" class="text-center" style="font-style:italic; color:#94a3b8;">Tidak ada transaksi operasional pada periode ini.</td></tr>'}
            </tbody>
          </table>
          <div style="height: 8px;"></div>
          <div class="subtotal-box-ops">
            <span>SALDO AKHIR KAS OPERASIONAL:</span>
            <span>Rp ${saldoAkhirOps.toLocaleString('id-ID')}</span>
          </div>

          <div style="height: 18px;"></div>

          <!-- 2. KAS INFAK -->
          <div class="sec-head-infak">
            <span>BAGIAN 2: RINCIAN KAS INFAK</span>
            <span>Saldo Awal Periode: Rp ${saldoAwalInfak.toLocaleString('id-ID')}</span>
          </div>
          <div style="height: 8px;"></div>
          <table>
            <thead>
              <tr>
                <th style="width: 25px;" class="text-center">No</th>
                <th style="width: 95px;">Kode TRX</th>
                <th>Uraian Transaksi</th>
                <th style="width: 85px;" class="text-right">Pemasukan</th>
                <th style="width: 85px;" class="text-right">Pengeluaran</th>
              </tr>
            </thead>
            <tbody>
              ${(reportCard?.trxListInfak || []).length > 0 ? (reportCard.trxListInfak).map((t, i) => `
                <tr>
                  <td class="text-center">${i + 1}</td>
                  <td class="font-mono">${t.no}</td>
                  <td>${t.ket}</td>
                  <td class="text-right" style="color:#047857; font-weight:700;">
                    ${t.tipe === 'penerimaan' ? (t.nominal || 0).toLocaleString('id-ID') : '-'}
                  </td>
                  <td class="text-right" style="color:#b91c1c; font-weight:700;">
                    ${t.tipe === 'pengeluaran' ? (t.nominal || t.totalNominal || 0).toLocaleString('id-ID') : '-'}
                  </td>
                </tr>
              `).join('') : '<tr><td colSpan="5" class="text-center" style="font-style:italic; color:#94a3b8;">Tidak ada transaksi infak pada periode ini.</td></tr>'}
            </tbody>
          </table>
          <div style="height: 8px;"></div>
          <div class="subtotal-box-infak">
            <span>SALDO AKHIR KAS INFAK:</span>
            <span>Rp ${saldoAkhirInfak.toLocaleString('id-ID')}</span>
          </div>

          <div style="height: 14px;"></div>

          <!-- TOTAL GABUNGAN -->
          <div class="grand-total-box">
            <span>TOTAL SALDO AKHIR GABUNGAN (OPS + INFAK):</span>
            <span style="color:#34d399;">Rp ${totalSaldoGabungan.toLocaleString('id-ID')}</span>
          </div>
        ` : ''}

        ${isSarpras ? `
          <!-- TABEL SARPRAS LENGKAP NARASI -->
          <table>
            <thead>
              <tr>
                <th style="width: 25px;" class="text-center">No</th>
                <th style="width: 90px;">No. WO</th>
                <th style="width: 120px;">Fasilitas / Unit</th>
                <th>Uraian Pekerjaan & Penanganan</th>
                <th style="width: 90px;">Pelaksana</th>
                <th style="width: 65px;" class="text-center">Status</th>
                <th style="width: 80px;" class="text-right">Biaya (Rp)</th>
              </tr>
            </thead>
            <tbody>
              ${(reportCard?.woList || []).length > 0 ? (reportCard.woList).map((w, i) => `
                <tr>
                  <td class="text-center">${i + 1}</td>
                  <td class="font-mono">${w.noWo}</td>
                  <td><strong>${w.fasilitas}</strong></td>
                  <td>
                    <div style="margin-bottom: 2px;">
                      <strong style="color: #475569;">Kendala:</strong> ${w.deskripsi || '-'}
                    </div>
                    ${w.catatanStatus ? `
                      <div style="font-style: italic; color: #047857; margin-top: 2px; border-top: 0.5px dashed #cbd5e1; padding-top: 2px;">
                        <strong>Penanganan:</strong> ${w.catatanStatus}
                      </div>
                    ` : ''}
                  </td>
                  <td>${w.isMandiri ? 'Swakelola Sarpras' : 'Teknisi Luar'}</td>
                  <td class="text-center" style="text-transform:capitalize;">${w.status}</td>
                  <td class="text-right" style="font-weight:700;">${(w.biaya || 0).toLocaleString('id-ID')}</td>
                </tr>
              `).join('') : '<tr><td colSpan="7" class="text-center" style="font-style:italic; color:#94a3b8;">Tidak ada data pemeliharaan sarpras pada periode ini.</td></tr>'}
            </tbody>
          </table>

          <div style="height: 12px;"></div>

          <div class="grand-total-box" style="background-color:#fff; color:#0f172a; border:1px solid #cbd5e1;">
            <span>TOTAL BIAYA PEMELIHARAAN SARPRAS:</span>
            <span style="color:#0f172a;">Rp ${totalBiayaSarpras.toLocaleString('id-ID')}</span>
          </div>
        ` : ''}

        ${isInventaris ? `
          <!-- RINGKASAN ASET -->
          <div class="summary-box">
            <strong style="text-transform:uppercase; color:#0f172a;">RINGKASAN EKSEKUTIF ASET:</strong>
            <div class="summary-grid">
              <div>Total Unit Aset Terdaftar: <strong>${totalAset} Unit</strong></div>
              <div>Estimasi Total Valuasi: <strong>Rp ${totalValuasiAset.toLocaleString('id-ID')}</strong></div>
              <div>Kondisi Baik (B): <strong style="color:#047857;">${totalAsetBaik} Unit</strong></div>
              <div>Kondisi Rusak/Perbaikan (RR/RB): <strong style="color:#b91c1c;">${totalAsetRusak} Unit</strong></div>
            </div>
          </div>

          <div style="height: 12px;"></div>

          <!-- TABEL INVENTARIS -->
          <table>
            <thead>
              <tr>
                <th style="width: 25px;" class="text-center">No</th>
                <th style="width: 105px;">Kode QR</th>
                <th>Nama Barang / Aset</th>
                <th style="width: 110px;">Lokasi Ruangan</th>
                <th style="width: 60px;" class="text-center">Kondisi</th>
                <th style="width: 85px;" class="text-right">Valuasi (Rp)</th>
              </tr>
            </thead>
            <tbody>
              ${(reportCard?.itemList || []).length > 0 ? (reportCard.itemList).map((item, i) => {
                // Ambil nominal dari variasi properti yang ada
                const nilaiHarga = Number(item.hargaPerolehan || item.harga_perolehan || item.harga || 0);

                return `
                  <tr>
                    <td class="text-center">${i + 1}</td>
                    <td class="font-mono">${item.kodeQr || item.kode_barang || '-'}</td>
                    <td><strong>${item.nama || item.nama_barang}</strong></td>
                    <td>${item.lokasi?.nama_lokasi || item.lokasi || '-'}</td>
                    <td class="text-center" style="text-transform:capitalize;">${item.kondisi}</td>
                    <td class="text-right" style="font-weight:700;">${nilaiHarga > 0 ? 'Rp ' + nilaiHarga.toLocaleString('id-ID') : '-'}</td>
                  </tr>
                `;
              }).join('') : '<tr><td colSpan="6" class="text-center" style="font-style:italic; color:#94a3b8;">Tidak ada aset terdaftar pada rekapitulasi ini.</td></tr>'}
            </tbody>
          </table>
        ` : ''}

        <!-- TANDA TANGAN -->
        <div class="ttd-container">
          <div class="ttd-box">
            <p>Mengetahui,<br/><strong>Kepala Sekolah</strong></p>
            <div class="ttd-space"></div>
            <p><span class="nama-ttd">${appData?.pengaturan?.namaKepsek || '...................'}</span><br/><span class="nip-ttd">NIP. ${appData?.pengaturan?.nipKepsek || '...................'}</span></p>
          </div>
          <div class="ttd-box">
            <p>Pantai Baru, ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}<br/><strong>Wk. Sarpras / Pengelola</strong></p>
            <div class="ttd-space"></div>
            <p><span class="nama-ttd">${appData?.pengaturan?.namaPengelola || '...................'}</span><br/><span class="nip-ttd">NIP. ${appData?.pengaturan?.nipPengelola || '...................'}</span></p>
          </div>
        </div>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() { window.close(); }, 500);
          };
        </script>
      </body>
    </html>
  `;

  printWin.document.open();
  printWin.document.write(htmlContent);
  printWin.document.close();
};

// Sub-Komponen Modal Pop-Up Ganti Peran Modern
  function ModalSwitchRoleWithPin({ onClose, onSwitchRole, currentRole, activeTheme }) {
    const [selectedTargetRole, setSelectedTargetRole] = useState('kepala_sekolah');
    const [pinInput, setPinInput] = useState('');

    const handleSubmit = (e) => {
      e.preventDefault();
      if (!pinInput) return;

      const isSuccess = onSwitchRole(selectedTargetRole, pinInput);
      if (isSuccess) {
        onClose();
      } else {
        setPinInput(''); // Reset PIN jika salah
      }
    };

    return (
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-fadeIn">
        <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto border border-slate-100">
          <div className="flex justify-between items-center border-b pb-2">
            <div>
              <h3 className="font-extrabold text-base text-slate-800">🔒 Akses Hak Peran</h3>
              <p className="text-[10px] text-slate-500">
                Peran Aktif: <strong className="uppercase text-emerald-700">{currentRole.replace('_', ' ')}</strong>
              </p>
            </div>
            <button onClick={onClose} className="text-slate-400 font-bold text-sm hover:text-slate-700">✕</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1.5">
                1. Pilih Peran Target
              </label>
              <div className="grid grid-cols-3 gap-1.5 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setSelectedTargetRole('bendahara')}
                  className={`py-2 px-1 rounded-xl border text-center transition-all ${
                    selectedTargetRole === 'bendahara'
                      ? 'bg-blue-50 border-blue-500 text-blue-900 font-extrabold shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  💼 Bendahara
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTargetRole('kepala_sekolah')}
                  className={`py-2 px-1 rounded-xl border text-center transition-all ${
                    selectedTargetRole === 'kepala_sekolah'
                      ? 'bg-amber-50 border-amber-500 text-amber-900 font-extrabold shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  👑 Kepsek
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedTargetRole('admin')}
                  className={`py-2 px-1 rounded-xl border text-center transition-all ${
                    selectedTargetRole === 'admin'
                      ? 'bg-slate-900 border-slate-900 text-white font-extrabold shadow-xs'
                      : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}
                >
                  ⚡ Admin
                </button>
              </div>
            </div>

            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
                2. Masukkan PIN Akses ({selectedTargetRole.replace('_', ' ').toUpperCase()})
              </label>
              <input
                type="password"
                inputMode="numeric"
                maxLength={6}
                placeholder="Masukkan PIN Akses..."
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                required
                autoFocus
                className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl font-mono text-center text-lg font-black tracking-widest text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl"
              >
                Batal
              </button>
              <button
                type="submit"
                className={`py-2.5 ${activeTheme.button} font-bold text-xs rounded-xl shadow`}
              >
                Verifikasi & Masuk
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }