// ============================================================
// 📁 FILE: App.jsx
// 📝 DESKRIPSI: Komponen utama aplikasi SATSET
// 🔗 TERHUBUNG DENGAN: Supabase, semua View components
// ============================================================

// ============================================================
// 🔹 1. IMPORT - Memanggil library dan file lain
// ============================================================
import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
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
import SarprasView from './components/Pemeliharaan/SarprasView.jsx';
import SetelView from './components/Pengaturan/SetelView.jsx';
import { compressImage } from './lib/utils.js';
import SplashScreen from './components/SplashScreen.jsx';

// ============================================================
// 1. IMPORT - Helper functions (dari folder helpers)
// ============================================================
import { getPastWeekRange, getPastMonthRange, formatRelativeTime } from './helpers/dateUtils.js';
import { renderBadgeKondisi, formatRupiah } from './helpers/uiHelpers.jsx';
import { saveToOfflineQueue, getOfflineQueue, clearOfflineQueue, getPendingCount } from './helpers/offlineStorage.js';
import { formatPemasukan, formatPengeluaran, formatMutasiKas, formatAktivitasTerkini } from './helpers/transactionHelpers.js';
import { validatePemasukan, validatePengeluaran, validateAset } from './helpers/validationHelpers.js';
import InventarisView, { ModalDetailAset } from './components/Inventaris/InventarisView.jsx';
import { printOfficialPdf } from './helpers/pdfGenerator.js';

// ============================================================
// 🔹 2. HELPER FUNCTIONS - Fungsi pembantu (di luar komponen)
// ============================================================

// ============================================================
// 🔹 3. KOMPONEN UTAMA - export default function App()
// ============================================================
export default function App() {
  // ==========================================================
  // 🔸 3a. STATE DECLARATION - Semua state disimpan di sini
  // ==========================================================

  const [notifModal, setNotifModal] = useState({ isOpen: false, message: '', type: 'success' });

  // 💡 Splash screen (layar pembuka)
  const [showSplash, setShowSplash] = useState(true);

  // 💡 Peran user (admin, kepala_sekolah, bendahara)
  const [role, setRole] = useState(() => {
    return localStorage.getItem('satset_user_role') || 'kepala_sekolah';
  });

  // 💡 PIN konfigurasi untuk setiap role
  const [pinConfig] = useState(() => {
    const savedPin = localStorage.getItem('satset_pin_config');
    return savedPin ? JSON.parse(savedPin) : {
      bendahara: '1234',
      kepala_sekolah: '5555',
      admin: '808009'
    };
  });

  // 💡 Tab aktif (halaman yang ditampilkan)
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('satset_active_tab') || 'dashboard';
  });

  // 💡 Data utama aplikasi (semua data disimpan di sini)
  const [appData, setAppData] = useState(initialData);

  // 💡 Toast notification (pesan popup)
  const [showToast, setShowToast] = useState('');

  // 💡 Loading states (indikator proses)
  const [loading, setLoading] = useState({
    transactions: false,
    inventaris: false,
    sarpras: false,
    sync: false
  });

  // 💡 Referensi untuk back button (double tap exit)
  const lastBackPressTime = useRef(0);

  // 💡 Accordion state (untuk menu expand di SetelView)
  const [openAccordion, setOpenAccordion] = useState(null);

  // 💡 Sub-tab states
  const [keuanganSubTab, setKeuanganSubTab] = useState('transaksi');
  const [invSubTab, setInvSubTab] = useState('daftar');
  const [sarprasSubTab, setSarprasSubTab] = useState('aktif');

  // 💡 Modal visibility states
  const [showQuickScanModal, setShowQuickScanModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [showTransactionModal, setShowTransactionModal] = useState(false);
  const [showTambahAsetModal, setShowTambahAsetModal] = useState(false);
  const [showMutasiModal, setShowMutasiModal] = useState(false);
  const [showQrModal, setShowQrModal] = useState(null);
  const [showSwitchRoleModal, setShowSwitchRoleModal] = useState(false);
  const [showBuatWoModal, setShowBuatWoModal] = useState(false);

  // 💡 Keuangan filter states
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

  // 💡 Sarpras filter states
  const [sarprasSegment, setSarprasSegment] = useState('bulanan');
  const [sarprasViewMode, setSarprasViewMode] = useState('master');
  const [selectedSarprasReportCard, setSelectedSarprasReportCard] = useState(null);
  const [filterWoStatus, setFilterWoStatus] = useState('semua');

  // 💡 Inventaris filter states
  const [invSegment, setInvSegment] = useState('semesteran');
  const [invViewMode, setInvViewMode] = useState('master');
  const [selectedInvReportCard, setSelectedInvReportCard] = useState(null);
  const [filterLokasi, setFilterLokasi] = useState('semua');
  const [filterKondisi, setFilterKondisi] = useState('semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDetailItem, setSelectedDetailItem] = useState(null);
  const [visibleAssetCount, setVisibleAssetCount] = useState(10);

  // 💡 Master data states
  const [newReqNama, setNewReqNama] = useState('');
  const [newReqJabatan, setNewReqJabatan] = useState('');
  const [newReqKontak, setNewReqKontak] = useState('');
  const [newKatNama, setNewKatNama] = useState('');
  const [kasList, setKasList] = useState([]);
  const [kategoriPengeluaranList, setKategoriPengeluaranList] = useState([]);

  // 💡 Selected WO states
  const [selectedWoForStatusCustom, setSelectedWoForStatusCustom] = useState(null);
  const [selectedWoForSelesai, setSelectedWoForSelesai] = useState(null);

  // 💡 Theme state
  const [currentThemeKey, setCurrentThemeKey] = useState(() => {
    return localStorage.getItem('satset_theme_preset') || 'emerald';
  });

  // 💡 Compute active theme
  const activeTheme = useMemo(() => {
    return themePresets[currentThemeKey] || themePresets.emerald;
  }, [currentThemeKey]);

    // ==========================================================
  // 🔸 3j. MODAL CONTROLLER
  // ==========================================================

  // 💡 Cek apakah ada modal terbuka
  const isAnyModalOpen = useMemo(() => {
    return showTransactionModal || showTambahAsetModal || showMutasiModal || !!selectedDetailItem ||
      showBuatWoModal || !!selectedWoForSelesai || !!selectedWoForStatusCustom || !!showQrModal ||
      showQuickScanModal || showAboutModal;
  }, [
    showTransactionModal, showTambahAsetModal, showMutasiModal, selectedDetailItem,
    showBuatWoModal, selectedWoForSelesai, selectedWoForStatusCustom, showQrModal,
    showQuickScanModal, showAboutModal
  ]);

  // 💡 FUNGSI: Tutup semua modal
  const closeAllModals = () => {
    setShowTransactionModal(false);
    setShowTambahAsetModal(false);
    setShowMutasiModal(false);
    setSelectedDetailItem(null);
    setShowBuatWoModal(false);
    setSelectedWoForSelesai(null);
    setSelectedWoForStatusCustom(null);
    setShowQrModal(null);
    setShowQuickScanModal(false);
    setShowAboutModal(false);
  };

  // ==========================================================
  // 🔸 3b. useEffect - Efek samping (fetch data, simpan, dll)
  // ==========================================================

  // 💡 EFFECT 1: Splash screen - tampilkan 2.5 detik
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  // ✅ useEffect terpisah untuk saldo kas
  useEffect(() => {
    fetchSaldoKas();
  }, [appData.transaksi]); // ✅ Jalan setiap kali transaksi berubah

  // 💡 EFFECT 3: Ambil data kategori pengeluaran
  useEffect(() => {
    async function fetchKategoriOut() {
      const { data } = await supabase.from('kategori_pengeluaran').select('*');
      if (data) setKategoriPengeluaranList(data);
    }
    fetchKategoriOut();
  }, []);

  // 💡 EFFECT 4: Ambil data lokasi master
  useEffect(() => {
    async function fetchLokasiMaster() {
      const { data } = await supabase.from('lokasi').select('*');
      if (data && data.length > 0) {
        setAppData(prev => ({ ...prev, lokasiList: data }));
      }
    }
    fetchLokasiMaster();
  }, []);

  // 💡 EFFECT 5: Ambil data inventaris dari Supabase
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
          sumberDana: item.sumber_dana || 'Infak / Swakelola',
          fotoBarang: item.foto_barang || null
        }));

        setAppData(prev => ({ ...prev, inventaris: formatted }));
      }
    }
    fetchInventarisData();
  }, []);

  // 💡 Ambil data pengaturan dari Supabase saat aplikasi dimuat
  // 💡 Ambil data pengaturan dari Supabase saat aplikasi dimuat & petakan ke camelCase
  useEffect(() => {
    async function fetchPengaturan() {
      try {
        const { data, error } = await supabase
          .from('pengaturan')
          .select('*')
          .limit(1)
          .maybeSingle();

        if (!error && data) {
          // Hitung persentase Kas Ops dari nilai rasio_infak_operasional database
          const porsiInfak = Number(data.rasio_infak_operasional ?? 70);
          const porsiOps = 100 - porsiInfak;

          setAppData(prev => ({
            ...prev,
            pengaturan: {
              id: data.id,
              namaSekolah: data.nama_sekolah || '',
              namaKepsek: data.nama_kepsek || '',
              nipKepsek: data.nip_kepsek || '',
              namaPengelola: data.nama_pengelola || '',
              nipPengelola: data.nip_pengelola || '',
              // Mapping rasio infak DB kembali ke rasioOpsPct untuk React
              rasioOpsPct: porsiOps 
            }
          }));
        }
      } catch (err) {
        console.error('Gagal memuat pengaturan:', err);
      }
    }

    fetchPengaturan();
  }, []);

  // 💡 EFFECT 6: Handle back button (popstate)
  useEffect(() => {
    window.history.pushState({ tab: activeTab }, '', `#${activeTab}`);

    const handlePopState = (event) => {
      // Jika modal terbuka, tutup modal
      if (isAnyModalOpen) {
        closeAllModals();
        window.history.pushState({ tab: activeTab }, '', `#${activeTab}`);
        return;
      }

      // Jika di detail view, kembali ke master
      if (keuanganSubTab === 'rekap' && keuanganViewMode === 'detail') {
        setKeuanganViewMode('master');
        setSelectedReportCard(null);
        return;
      }

      if (sarprasSubTab === 'rekap' && sarprasViewMode === 'detail') {
        setSarprasViewMode('master');
        setSelectedSarprasReportCard(null);
        return;
      }

      if (invSubTab === 'rekap' && invViewMode === 'detail') {
        setInvViewMode('master');
        setSelectedInvReportCard(null);
        return;
      }

      // Navigasi ke tab sebelumnya
      if (event.state && event.state.tab) {
        setActiveTab(event.state.tab);
        localStorage.setItem('satset_active_tab', event.state.tab);
        return;
      }

      // Jika di dashboard, double back untuk exit
      if (activeTab === 'dashboard') {
        const now = Date.now();
        if (now - lastBackPressTime.current < 2000) {
          // Exit app (di PWA, window.close() bisa digunakan)
          if (window.confirm('Yakin ingin keluar dari aplikasi?')) {
            window.close();
          }
        } else {
          lastBackPressTime.current = now;
          triggerToast('⚠️ Tekan sekali lagi tombol Back untuk keluar');
          window.history.pushState({ tab: 'dashboard' }, '', '#dashboard');
        }
      } else {
        changeTab('dashboard');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [activeTab, isAnyModalOpen, keuanganSubTab, keuanganViewMode, sarprasSubTab, sarprasViewMode, invSubTab, invViewMode]);

  // ==========================================================
  // 🔸 3c. FUNGSI NAVIGASI & UTILITY
  // ==========================================================

  // 💡 Fungsi: Tampilkan toast notification
  const triggerToast = (msg) => {
    setShowToast(msg);
    setTimeout(() => setShowToast(''), 3500);
  };

  // 💡 Fungsi: Cek akses tab berdasarkan role
  const canAccessTab = (tabId, userRole) => {
    if (userRole === 'admin') return true;
    if (userRole === 'kepala_sekolah' || userRole === 'bendahara' || userRole === 'piket') {
      if (tabId === 'keuangan' || tabId === 'pengaturan') return false;
    }
    return true;
  };

  // 💡 Fungsi: Pindah tab dan simpan ke localStorage
  const changeTab = (tabId) => {
    setActiveTab(tabId);
    localStorage.setItem('satset_active_tab', tabId);
    window.history.pushState({ tab: tabId }, '', `#${tabId}`);
  };

  // 💡 Fungsi: Handler klik tab dengan pengecekan akses
  const handleTabClick = (tabId) => {
    const isAllowed = canAccessTab(tabId, role);
    if (isAllowed) {
      changeTab(tabId);
    } else {
      triggerToast(`🔒 Akses Dibatasi: Menu ${tabId.toUpperCase()} khusus Administrator.`);
    }
  };

  // 💡 Fungsi: Ganti role dengan PIN
  const handleSwitchRoleWithPin = (targetRole, inputPin) => {
    const validPin = pinConfig[targetRole];
    if (inputPin === validPin) {
      setRole(targetRole);
      localStorage.setItem('satset_user_role', targetRole);
      changeTab('dashboard');
      triggerToast(`✅ Akses Berhasil! Mode diubah ke ${targetRole.replace('_', ' ').toUpperCase()}`);
      return true;
    } else {
      triggerToast('❌ PIN Akses Salah! Silakan coba lagi.');
      return false;
    }
  };

  // 💡 Fungsi: Toggle accordion
  const toggleAccordion = (key) => {
    setOpenAccordion(prev => prev === key ? null : key);
  };

  // ==========================================================
  // 🔸 3d. FUNGSI CRUD - FETCH DATA DARI SUPABASE
  // ==========================================================
  // 💡 FUNGSI BARU: Ambil data transaksi real-time dari mutasi_kas
  // (Gantikan fungsi lama yang memanggil pemasukan/pengeluaran)
  const fetchRealtimeTransactions = useCallback(async () => {
    setLoading(prev => ({ ...prev, transactions: true }));
    try {
      // 1. Ambil saldo kas
      const { data: kasData } = await supabase.from('kas').select('*');
      let opsSaldo = 0;
      let infakSaldo = 0;
      if (kasData) {
        opsSaldo = Number(kasData.find(k => k.kode_kas === 'KAS-OPS')?.saldo || 0);
        infakSaldo = Number(kasData.find(k => k.kode_kas === 'KAS-INFAK')?.saldo || 0);
      }

      // 2. Ambil log mutasi
      const { data: mutasiData, error } = await supabase
        .from('mutasi_kas')
        .select('*, kas(nama_kas, kode_kas)')
        .order('tanggal', { ascending: false });

      if (error) throw error;

      // Format data (Pastikan tidak ada data kosong)
      const formattedTrx = (mutasiData || [])
        .filter(m => m.keterangan && m.keterangan.trim() !== '')
        .map(m => ({
          id: m.id,
          no: `REF-${m.id.slice(0, 8)}`,
          tipe: m.jenis_mutasi === 'MASUK' ? 'penerimaan' : 'pengeluaran',
          sumber: m.kas?.nama_kas || 'Kas',
          nominal: Number(m.jumlah),
          tgl: new Date(m.tanggal).toISOString().slice(0, 10),
          ket: m.keterangan,
          detailKas: m.kas?.kode_kas === 'KAS-INFAK' ? 'Kas Infak' : 'Kas Operasional',
          referensi_id: m.referensi_id || null,
          items: m.items || [],
          fotoNota: m.foto_nota || null
        }));

      // ==========================================================
      // --- TAMBAHKAN KODE INI (Langkah 2: Ambil Aktivitas) ---
      // ==========================================================
      const { data: aktivitasData, error: aktivitasErr } = await supabase
        .from('aktivitas')
        .select('*')
        .order('waktu', { ascending: false })
        .limit(7); // Ambil 4 aktivitas terbaru

      let formattedAktivitas = [];
      if (!aktivitasErr && aktivitasData) {
        formattedAktivitas = aktivitasData.map(a => ({
          id: a.id,
          jenis: a.jenis,
          ikon: a.ikon,
          judul: a.judul,
          deskripsi: a.deskripsi,
          waktu: formatRelativeTime(a.waktu) // Memanggil helper dari dateUtils.js
        }));
      }
      // ==========================================================

      // 3. Update state utama (Gabungkan transaksi, kas, dan aktivitas)
      setAppData(prev => ({
        ...prev,
        transaksi: formattedTrx,
        kas: { operasional: opsSaldo, infak: infakSaldo },
        aktivitasTerkini: formattedAktivitas // <--- Tambahkan ini!
      }));

    } catch (err) {
      console.error('Error fetching realtime transactions:', err);
    } finally {
      setLoading(prev => ({ ...prev, transactions: false }));
    }
  }, []);

  // 💡 FUNGSI: Ambil saldo kas dari Supabase
  const fetchSaldoKas = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('kas').select('*');
      if (!error && data) {
        // ✅ Hanya update jika data berubah
        setAppData(prev => {
          const ops = data.find(k => k.kode_kas === 'KAS-OPS')?.saldo || 0;
          const infak = data.find(k => k.kode_kas === 'KAS-INFAK')?.saldo || 0;
          // Cek apakah benar-benar berubah
          if (prev.kas?.operasional === ops && prev.kas?.infak === infak) {
            return prev; // Tidak berubah, skip update
          }
          return { ...prev, kas: { operasional: ops, infak: infak } };
        });
        setKasList(data);
      }
    } catch (err) {
      console.error('Error fetch saldo kas:', err);
    }
  }, []);

  // 💡 FUNGSI: Ambil data kas (digunakan di useEffect)
  const fetchKasData = useCallback(async () => {
    const { data, error } = await supabase.from('kas').select('*');
    if (!error && data) {
      setKasList(data);
    }
  }, []);

  // Panggil fetch data di awal
  useEffect(() => {
    fetchRealtimeTransactions();
    fetchKasData();
  }, []);

  // ==========================================================
  // 🔸 3e. FUNGSI CRUD - HANDLE SAVE (Create/Update)
  // ==========================================================

  // 💡 FUNGSI: Simpan transaksi (pemasukan/pengeluaran) - VERSI MUTASI_KAS + AKTIVITAS DB
  const handleSaveTransaction = useCallback(async (trxPayload) => {
    const timestamp = Date.now();
    const nominalIn = parseFloat(trxPayload.nominal) || 0;
    const totalNum = parseFloat(trxPayload.totalNominal || trxPayload.nominal) || 0;
    const tglHariIni = trxPayload.tanggal || new Date().toISOString().slice(0, 10);

    if (!navigator.onLine) {
      const isPenerimaan = trxPayload.tipe === 'penerimaan';
      const payloadOffline = isPenerimaan ? {
        no_referensi: `IN-OFFLINE-${timestamp.toString().slice(-4)}`,
        tanggal: tglHariIni,
        jumlah_total: nominalIn,
        keterangan: trxPayload.uraian || trxPayload.sumberDana
      } : {
        no_kwitansi: `OUT-OFFLINE-${timestamp.toString().slice(-4)}`,
        tanggal: tglHariIni,
        jumlah: totalNum,
        penerima_manfaat: trxPayload.supplier || 'Penyedia / Vendor',
        keterangan: trxPayload.uraian || 'Pengeluaran Offline'
      };

      saveToOfflineQueue(trxPayload.tipe, payloadOffline);

      const newTrxLocal = {
        id: `offline-${timestamp}`,
        no: isPenerimaan ? payloadOffline.no_referensi : payloadOffline.no_kwitansi,
        tgl: tglHariIni,
        tipe: trxPayload.tipe,
        nominal: isPenerimaan ? payloadOffline.jumlah_total : payloadOffline.jumlah,
        ket: `${payloadOffline.keterangan} (⏳ Menunggu Sync)`,
        detailKas: trxPayload.kasSumber || 'Kas Operasional'
      };

      setAppData(prev => ({ ...prev, transaksi: [newTrxLocal, ...prev.transaksi] }));
      triggerToast('📦 Sinyal offline! Transaksi tersimpan & akan diunggah otomatis.');
      changeTab('keuangan');
      setShowTransactionModal(false);
      return;
    }

    setLoading(prev => ({ ...prev, transactions: true }));

    try {
      const { data: kasList, error: kasErr } = await supabase
        .from('kas')
        .select('id, kode_kas, nama_kas');

      if (kasErr) throw kasErr;
      if (!kasList || kasList.length === 0) {
        triggerToast('❌ Tabel Kas masih kosong!');
        return;
      }

      const kasOps = kasList.find(k => k.kode_kas === 'KAS-OPS') || kasList[0];
      const kasInfak = kasList.find(k => k.kode_kas === 'KAS-INFAK') || (kasList[1] || kasList[0]);

      if (trxPayload.tipe === 'penerimaan') {
        if (nominalIn <= 0) return triggerToast('Nominal pemasukan harus valid');

        const sumberNama = trxPayload.sumberDana || 'Penerimaan';
        const uraianClean = (trxPayload.uraian || '').trim();
        const deskripsiFinal = uraianClean ? `${sumberNama} - ${uraianClean}` : sumberNama;
        const newReferensiId = `REF-${timestamp}`;

        let dataToInsert = [];

        if (trxPayload.sumberDana === "Infak Jum'at" || trxPayload.sumberDana === "Infak") {
          const { data: pengaturanData } = await supabase
            .from('pengaturan')
            .select('rasio_infak_operasional')
            .single();

          const rasioInfak = pengaturanData?.rasio_infak_operasional || 70;
          const infakAmount = Math.round(nominalIn * (rasioInfak / 100));
          const opsAmount = nominalIn - infakAmount;

          dataToInsert = [
            {
              tanggal: tglHariIni,
              kas_id: kasInfak.id,
              jenis_mutasi: 'MASUK',
              jumlah: infakAmount,
              keterangan: `${deskripsiFinal} (70% Infak)`,
              referensi_id: newReferensiId
            },
            {
              tanggal: tglHariIni,
              kas_id: kasOps.id,
              jenis_mutasi: 'MASUK',
              jumlah: opsAmount,
              keterangan: `${deskripsiFinal} (30% Ops)`,
              referensi_id: newReferensiId
            }
          ];
        } else {
          dataToInsert = [{
            tanggal: tglHariIni,
            kas_id: kasOps.id,
            jenis_mutasi: 'MASUK',
            jumlah: nominalIn,
            keterangan: deskripsiFinal,
            referensi_id: null
          }];
        }

        const { error: inErr } = await supabase
          .from('mutasi_kas')
          .insert(dataToInsert);

        if (inErr) throw inErr;

        const aktivitasPayloadIn = {
          jenis: 'keuangan',
          ikon: '💰',
          judul: 'Pemasukan Baru',
          deskripsi: `${sumberNama} - Rp ${nominalIn.toLocaleString('id-ID')}`
        };
        await supabase.from('aktivitas').insert([aktivitasPayloadIn]);

        const pesanSuksesIn = (trxPayload.sumberDana === "Infak Jum'at" || trxPayload.sumberDana === "Infak")
          ? '✅ Pemasukan Infak tersimpan (Otomatis Split)'
          : `✅ Pemasukan ${trxPayload.sumberDana} tersimpan.`;

        setNotifModal({
          isOpen: true,
          message: pesanSuksesIn,
          type: 'success'
        });

      } else {
        if (totalNum <= 0) return triggerToast('Total pengeluaran harus valid');

        const targetKas = trxPayload.kasSumber === 'Kas Infak' ? kasInfak : kasOps;
        const uraianCleanOut = (trxPayload.uraian || '').trim();
        const deskripsiFinalOut = uraianCleanOut || `Pengeluaran ${trxPayload.jenisPengeluaran || 'Umum'}`;

        const { error: outErr } = await supabase
          .from('mutasi_kas')
          .insert([{
            tanggal: tglHariIni,
            kas_id: targetKas.id,
            jenis_mutasi: 'KELUAR',
            jumlah: totalNum,
            keterangan: deskripsiFinalOut,
            referensi_id: null,
            items: trxPayload.items || [],
            foto_nota: trxPayload.fotoNota || null
          }]);

        if (outErr) throw outErr;

        const aktivitasPayloadOut = {
          jenis: 'keuangan',
          ikon: '💸',
          judul: 'Pengeluaran Baru',
          deskripsi: `${deskripsiFinalOut} - Rp ${totalNum.toLocaleString('id-ID')}`
        };
        await supabase.from('aktivitas').insert([aktivitasPayloadOut]);

        setNotifModal({
          isOpen: true,
          message: '✅ Pengeluaran berhasil dicatat ke Mutasi Kas!',
          type: 'success'
        });
      }

      await fetchRealtimeTransactions();
      await fetchSaldoKas();
      changeTab('keuangan');
      setShowTransactionModal(false);

    } catch (err) {
      console.error('Error insert transaksi:', err);
      setNotifModal({
        isOpen: true,
        message: `⚠️ Gagal menyimpan: ${err.message || 'Periksa koneksi'}`,
        type: 'error'
      });
    } finally {
      setLoading(prev => ({ ...prev, transactions: false }));
    }
  }, [fetchRealtimeTransactions, fetchSaldoKas, triggerToast, setNotifModal, changeTab, setShowTransactionModal, setAppData, appData.transaksi]);
  // (Tambahkan appData.transaksi di dependency jika diperlukan oleh setAppData)
  
  // 💡 FUNGSI: Simpan aset baru
  const handleSaveTambahAset = useCallback(async (asetPayload) => {
    setLoading(prev => ({ ...prev, inventaris: true }));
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
          sumber_dana: asetPayload.sumberDana || 'Infak / Swakelola',
          foto_barang: asetPayload.fotoBarang || null  // ✅ TAMBAHKAN INI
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
          fotoBarang: item.foto_barang || null,  // ✅ TAMBAHKAN INI
          foto: item.qr_code_url || null         // ✅ HANYA SATU
        };

        // Simpan aktivitas ke Supabase
        const aktivitasPayload = {
          jenis: 'inventaris',
          ikon: '📦',
          judul: 'Aset Baru Terdaftar',
          deskripsi: `${asetPayload.nama} (${asetPayload.kategori})`
        };

        const { error: aktivitasErr } = await supabase
          .from('aktivitas')
          .insert([aktivitasPayload]);

        // Update state lokal
        setAppData(prev => ({
          ...prev,
          inventaris: [newFormattedAsset, ...(prev.inventaris || [])]
        }));

        // Fetch ulang data
        await fetchRealtimeTransactions();
      }

      triggerToast('✅ Aset baru berhasil terdaftar!');
    } catch (err) {
      console.error('Error simpan aset:', err);
      setNotifModal({
        isOpen: true,
        message: `⚠️ Gagal menyimpan: ${err.message || 'Periksa koneksi'}`,
        type: 'error'
      });
    } finally {
      setLoading(prev => ({ ...prev, inventaris: false }));
      setShowTambahAsetModal(false);
    }
  }, [appData.lokasiList, triggerToast, fetchRealtimeTransactions, setNotifModal]);

  // ==========================================================
  // 🔸 3f. FUNGSI MASTER DATA (Requester & Kategori)
  // ==========================================================

  // 💡 FUNGSI: Tambah requester (pemohon)
  const handleAddRequester = (e) => {
    e.preventDefault();
    if (!newReqNama || !newReqJabatan) return triggerToast('Isi nama dan jabatan!');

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
    triggerToast(`👤 Pemohon Baru (${newReqNama}) Ditambahkan!`);
  };

  // 💡 FUNGSI: Hapus requester
  const handleDeleteRequester = (id, nama) => {
    setAppData(prev => ({
      ...prev,
      requesterList: prev.requesterList.filter(r => r.id !== id)
    }));
    triggerToast(`🗑️ Data Pemohon (${nama}) Dihapus.`);
  };

  // 💡 FUNGSI: Tambah kategori aset
  const handleAddKategori = (e) => {
    e.preventDefault();
    if (!newKatNama.trim()) return triggerToast('Ketikkan nama kategori!');
    if (appData.kategoriAsetList.includes(newKatNama.trim())) return triggerToast('Kategori sudah ada!');

    setAppData(prev => ({
      ...prev,
      kategoriAsetList: [...prev.kategoriAsetList, newKatNama.trim()]
    }));

    setNewKatNama('');
    triggerToast(`🏷️ Kategori Aset (${newKatNama.trim()}) Ditambahkan!`);
  };

  // 💡 FUNGSI: Hapus kategori aset
  const handleDeleteKategori = (katNama) => {
    setAppData(prev => ({
      ...prev,
      kategoriAsetList: prev.kategoriAsetList.filter(k => k !== katNama)
    }));
    triggerToast(`🗑️ Kategori (${katNama}) Dihapus.`);
  };

  // ==========================================================
  // 🔸 3g. FUNGSI BACKUP & RESTORE
  // ==========================================================

  // 💡 FUNGSI: Export backup data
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
      triggerToast('❌ Gagal mengunduh cadangan data.');
    }
  };

  // 💡 FUNGSI: Import restore data
  const handleImportRestore = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (parsed && parsed.pengaturan && parsed.kas && parsed.inventaris) {
          setAppData(parsed);
          triggerToast('📤 Data Berhasil Dipulihkan!');
        } else {
          triggerToast('⚠️ File JSON tidak valid.');
        }
      } catch (err) {
        triggerToast('❌ Gagal membaca file JSON.');
      }
    };
    reader.readAsText(file, "UTF-8");
    e.target.value = '';
  };

  // ==========================================================
  // 🔸 3h. FUNGSI SHARING & PRINT
  // ==========================================================

  // 💡 FUNGSI: Share ke WhatsApp
  const handleShareWhatsApp = (title, summaryText) => {
    const textStr = `*${title.toUpperCase()}*\n${appData.pengaturan.namaSekolah}\n\n${summaryText}\n\n_Dicetak via ${SATSET_BRAND.namaAplikasi} (${SATSET_BRAND.tagline})_`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textStr)
        .then(() => triggerToast('🟢 Teks Laporan Disalin!'))
        .catch(() => window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(textStr)}`, '_blank'));
    } else {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(textStr)}`, '_blank');
    }
  };

  // ==========================================================
  // 🔸 3i. THEME HANDLER
  // ==========================================================

  // 💡 FUNGSI: Ganti tema
  const handleThemeChange = (themeKey) => {
    setCurrentThemeKey(themeKey);
    localStorage.setItem('satset_theme_preset', themeKey);
    triggerToast(`🎨 Tema Berubah ke: ${themePresets[themeKey].nama}`);
  };

  // ==========================================================
  // 🔸 3k. useMemo COMPUTED DATA
  // ==========================================================

  // 💡 Hitung statistik untuk dashboard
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

  // 💡 Filter inventaris berdasarkan lokasi, kondisi, dan search
  const filteredInventaris = useMemo(() => {
    return (appData.inventaris || []).filter(item => {
      const matchLokasi = filterLokasi === 'semua' || item.lokasi === filterLokasi;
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

  // 💡 Pagination inventaris
  const paginatedInventaris = useMemo(() => {
    return filteredInventaris.slice(0, visibleAssetCount);
  }, [filteredInventaris, visibleAssetCount]);

  // 💡 Filter WO berdasarkan status
  const filteredWoList = useMemo(() => {
    const allWo = appData.pemeliharaan || [];
    const activeWo = allWo.filter(w => {
      if (filterWoStatus === 'semua') return true;
      return w.status === filterWoStatus;
    });
    return activeWo.slice(0, 7);
  }, [appData.pemeliharaan, filterWoStatus]);

  // 💡 Generate keuangan cards untuk laporan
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
          title: i === 0 ? 'Minggu Ini' : i === 1 ? 'Minggu Lalu' : `Minggu Ke-${i + 1}`,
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

    return [{
      id: 'card-s-all',
      title: 'Semua KAS',
      subtitle: 'Laporan Kas Operasional & Kas Infak Lengkap',
      saldoAwalOps: 0,
      saldoAwalInfak: 0,
      trxListOps: trxs.filter(t => t.detailKas?.includes('Kas Operasional')),
      trxListInfak: trxs.filter(t => t.detailKas?.includes('Kas Infak')),
      isAllKas: true
    }];
  }, [appData.transaksi, keuanganSegment, customStartDate, customEndDate, selectedMonthYear]);

  // 💡 Generate inventaris cards untuk laporan
  const invCards = useMemo(() => {
    const invList = appData.inventaris || [];
    return [{
      id: 'inv-sem1',
      title: 'Semester Ganjil TA 2026/2027',
      subtitle: 'Rekapitulasi Mutasi & Kondisi Aset Juli - Desember 2026',
      itemList: invList
    }];
  }, [appData.inventaris]);

  // 💡 Generate sarpras cards untuk laporan
  const sarprasCards = useMemo(() => {
    const woList = appData.pemeliharaan || [];

    if (sarprasSegment === 'semesteran') {
      const now = new Date();
      const currentYear = now.getFullYear();

      const semGanjilStart = `${currentYear}-07-01`;
      const semGanjilEnd = `${currentYear}-12-31`;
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

  // 💡 Detail transaksi untuk report card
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

  // ==========================================================
  // 🔸 3l. RENDER (return) - Tampilan UI
  // ==========================================================

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-800 flex flex-col items-center justify-start p-0 sm:p-4">
      <div className="w-full max-w-md bg-slate-50 min-h-screen sm:min-h-[840px] sm:max-h-[920px] sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col relative border border-slate-200">

        {/* ============================================ */}
        {/* HEADER - Top Bar */}
        {/* ============================================ */}
        <header className={`${activeTheme.header} p-3.5 sticky top-0 z-20 shadow-md flex justify-between items-center transition-colors duration-300 print:hidden`}>
          <div className="flex items-center gap-3">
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

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowSwitchRoleModal(true)}
              className="flex items-center gap-1.5 bg-black/30 hover:bg-black/40 text-white px-2.5 py-1.5 rounded-full text-[11px] font-bold border border-white/20 transition-all active:scale-95 backdrop-blur-sm shadow-inner"
              title="Klik untuk Ganti Peran (PIN Protected)"
            >
              <span className={`w-2 h-2 rounded-full ${role === 'admin' ? 'bg-emerald-400 animate-pulse' : role === 'kepala_sekolah' ? 'bg-amber-400' : 'bg-blue-400'}`} />
              <span className="capitalize">
                {role === 'kepala_sekolah' ? 'Kepsek' : role === 'bendahara' ? 'Bendahara' : 'Admin'}
              </span>
            </button>
          </div>
        </header>

        {/* ============================================ */}
        {/* TOAST NOTIFICATION */}
        {/* ============================================ */}
        {showToast && (
          <div className="absolute top-16 left-4 right-4 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl text-xs font-semibold flex items-center justify-between animate-bounce print:hidden">
            <span>{showToast}</span>
            <button onClick={() => setShowToast('')} className="text-slate-400 hover:text-white">✕</button>
          </div>
        )}

        {/* ============================================ */}
        {/* MAIN CONTENT - Viewport */}
        {/* ============================================ */}
        <main className="flex-1 overflow-y-auto pb-28 p-4 space-y-4">
        
          {/* SPLASH SCREEN */}
          {showSplash && <SplashScreen />}

          {/* 1. DASHBOARD */}
          {activeTab === 'dashboard' && canAccessTab('dashboard', role) && (
            role === 'kepala_sekolah' ? (
              <EksekutifView appData={appData} activeTheme={activeTheme} setShowQuickScanModal={setShowQuickScanModal} aktivitasTerkini={appData.aktivitasTerkini} />
            ) : (
              <BerandaView
                appData={appData}
                kasList={kasList}
                counts={counts}
                activeTheme={activeTheme}
                setShowAboutModal={setShowAboutModal}
                setShowQuickScanModal={setShowQuickScanModal}
                setActiveTab={changeTab}
              />
            )
          )}

          {/* 2. INVENTARIS */}
          {activeTab === 'inventaris' && canAccessTab('inventaris', role) && (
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
                setNotifModal={setNotifModal}
                fetchRealtimeTransactions={fetchRealtimeTransactions}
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

          {/* 3. SARPRAS / PEMELIHARAAN */}
          {activeTab === 'pemeliharaan' && canAccessTab('pemeliharaan', role) && (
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
              handleShareWhatsApp={handleShareWhatsApp}
              printOfficialPdf={printOfficialPdf}
              triggerToast={triggerToast}
              fetchRealtimeTransactions={fetchRealtimeTransactions}
              setNotifModal={setNotifModal}
            />
          )}

          {/* 4. KEUANGAN */}
          {activeTab === 'keuangan' && canAccessTab('keuangan', role) && (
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
                setNotifModal={setNotifModal}
                handleShareWhatsApp={handleShareWhatsApp}
                customStartDate={customStartDate}
                setCustomStartDate={setCustomStartDate}
                customEndDate={customEndDate}
                setCustomEndDate={setCustomEndDate}
                selectedMonthYear={selectedMonthYear}
                setSelectedMonthYear={setSelectedMonthYear}
                kasList={kasList}
              />
            </div>
          )}

          {/* 5. SETEL / PENGATURAN */}
          {activeTab === 'pengaturan' && canAccessTab('pengaturan', role) && (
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
              setNotifModal={setNotifModal}
              triggerToast={triggerToast}
            />
          )}

        </main>

        {/* ============================================ */}
        {/* BOTTOM NAVIGATION */}
        {/* ============================================ */}
        <nav className="bg-white border-t border-slate-200 py-2.5 px-3 fixed sm:absolute bottom-0 left-0 right-0 z-30 flex justify-around items-center print:hidden">
          {[
            { id: 'dashboard', label: role === 'kepala_sekolah' ? 'Eksekutif' : 'Beranda', icon: Icons.Home },
            { id: 'keuangan', label: 'Keuangan', icon: Icons.Wallet },
            { id: 'inventaris', label: 'Inventaris', icon: Icons.Box },
            { id: 'pemeliharaan', label: 'Sarpras', icon: Icons.Wrench },
            { id: 'pengaturan', label: 'Setel', icon: Icons.Settings },
          ].map((item) => {
            const isAllowed = canAccessTab(item.id, role);
            const isActive = activeTab === item.id;
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`relative flex flex-col items-center gap-1 p-1 rounded-xl text-[10px] font-bold transition-all ${
                  !isAllowed
                    ? 'opacity-40 grayscale cursor-not-allowed'
                    : isActive
                      ? `${activeTheme.navActive} scale-105`
                      : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <Icon size={20} />
                <span>{item.label}</span>

                {!isAllowed && (
                  <span className="absolute -top-1 -right-1 bg-slate-100 border border-slate-300 rounded-full w-3.5 h-3.5 flex items-center justify-center text-[8px] shadow-2xs">
                    🔒
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ============================================ */}
        {/* MODALS - Popup windows */}
        {/* ============================================ */}

        {/* Modal Transaksi */}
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

        {/* Modal Tambah Aset */}
        {showTambahAsetModal && (
          <ModalTambahAset
            onClose={() => setShowTambahAsetModal(false)}
            onSave={handleSaveTambahAset}
            kategoriList={appData.kategoriAsetList || ['Elektronik', 'Mebel', 'Atribut Kelas', 'Perlengkapan IBADAH']}
            lokasiList={appData.lokasiList || []}
            inventarisList={appData.inventaris || []}
            activeTheme={activeTheme}
            triggerToast={triggerToast}
          />
        )}

        {/* Modal Quick Scan QR */}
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

        {/* Modal Detail Aset */}
        {selectedDetailItem && (
          <ModalDetailAset
            item={selectedDetailItem}
            onClose={() => setSelectedDetailItem(null)}
            activeTheme={activeTheme}
            appData={appData}
            setAppData={setAppData}
            triggerToast={triggerToast}
            fetchRealtimeTransactions={fetchRealtimeTransactions}
            setNotifModal={setNotifModal}
          />
        )}

        {/* Modal Buat WO */}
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

        {/* Modal Selesai WO */}
        {selectedWoForSelesai && (
          <ModalSelesaiWO
            wo={selectedWoForSelesai}
            onClose={() => setSelectedWoForSelesai(null)}
            onSave={handleSaveSelesaiWo}
            activeTheme={activeTheme}
            triggerToast={triggerToast}
          />
        )}

        {/* Modal Update Status WO */}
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

        {/* Modal Ganti Peran */}
        {showSwitchRoleModal && (
          <ModalSwitchRoleWithPin
            onClose={() => setShowSwitchRoleModal(false)}
            onSwitchRole={handleSwitchRoleWithPin}
            currentRole={role}
            activeTheme={activeTheme}
          />
        )}

        {/* Modal Tentang Aplikasi */}
        {showAboutModal && (
          <AboutModal onClose={() => setShowAboutModal(false)} />
        )}
         <NotificationModal
          isOpen={notifModal.isOpen}
          message={notifModal.message}
          type={notifModal.type}
          onClose={() => setNotifModal({ isOpen: false, message: '', type: 'success' })}
        />  
      </div>
    </div>
  );
}

// 💡 NotificationModal - Pop-up standar di tengah layar
function NotificationModal({ isOpen, message, type = 'success', onClose }) {
  if (!isOpen) return null;

  const bgColor = type === 'success' ? 'bg-emerald-600' : 'bg-rose-600';

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="bg-white p-6 rounded-2xl shadow-2xl max-w-xs w-full text-center animate-fadeIn">
        <div className={`w-12 h-12 rounded-full ${bgColor} text-white flex items-center justify-center mx-auto mb-3 text-2xl`}>
          {type === 'success' ? '✓' : '✕'}
        </div>
        <h3 className="text-base font-extrabold text-slate-800 mb-1">{type === 'success' ? 'Berhasil' : 'Gagal'}</h3>
        <p className="text-sm text-slate-600 mb-4">{message}</p>
        <button
          onClick={onClose}
          className={`w-full py-2.5 ${bgColor} text-white font-bold text-xs rounded-xl shadow`}
        >
          Tutup
        </button>
      </div>
    </div>
  );
}

// ============================================================
// 🔹 4. SUB-KOMPONEN (Modal-Modal)
// ============================================================
// Catatan: Sub-komponen Modal ditulis di sini (di luar App)
// karena ukurannya besar. Untuk kode lengkapnya,
// saya tulis ringkasan saja di sini.

// 💡 ModalUnifiedTransaction - Form input transaksi
function ModalUnifiedTransaction({ onClose, onSave, rasioOpsPct, inventarisList, activeTheme, triggerToast }) {
  const [tipe, setTipe] = useState('penerimaan'); 
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [sumberDana, setSumberDana] = useState('');
  const [nominalIn, setNominalIn] = useState('');
  const [uraianIn, setUraianIn] = useState('');

  const [jenisPengeluaran, setJenisPengeluaran] = useState('rutin');
  const [kasSumber, setKasSumber] = useState('Kas Operasional');
  const [supplier, setSupplier] = useState('');
  const [uraianOut, setUraianOut] = useState('');
  const [barangId, setBarangId] = useState('');
  const [fotoNota, setFotoNota] = useState(null);
  const [isCompressingFoto, setIsCompressingFoto] = useState(false);

  const handleFotoNotaChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressingFoto(true);
    try {
      const compressed = await compressImage(file);
      setFotoNota(compressed);
      triggerToast('📷 Foto nota berhasil dikompresi!');
    } catch {
      triggerToast('❌ Gagal mengompresi foto.');
    } finally {
      setIsCompressingFoto(false);
    }
  };
  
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
      if (field === 'qty') {
        // Izinkan string kosong atau angka
        return { ...item, qty: value === '' ? '' : Math.max(1, parseInt(value, 10) || 1) };
      }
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
      if (!sumberDana) {
        triggerToast('⚠️ Pilih sumber dana terlebih dahulu!');
        return;
      }
      
      const numIn = parseFloat(nominalIn.replace(/[^0-9]/g, '')) || 0;
      if (numIn <= 0) return triggerToast('Nominal pemasukan harus valid');
      onSave({ tipe: 'penerimaan', tanggal, sumberDana, nominal: numIn, uraian: uraianIn });
    } else {
      if (totalPengeluaran <= 0) return triggerToast('Total pengeluaran harus lebih dari 0');
      if (items.some(i => !i.namaBarang.trim())) return triggerToast('Semua nama barang dalam rincian wajib diisi');
      // Validasi qty
      if (items.some(i => !i.qty || i.qty < 1)) {
        return triggerToast('Jumlah barang harus diisi minimal 1');
      }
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
                {/* 💡 PERBAIKAN: Pilihan Opsi Sumber Dana disamakan persis dengan Master Data */}
                <select
                  value={sumberDana}
                  onChange={(e) => setSumberDana(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
                >
                   {/* Tambahkan opsi kosong ini sebagai placeholder wajib pilih */}
                  <option value="" disabled>
                    -- Pilih Sumber Dana --
                  </option>
                  <option value="Denda Siswa">📜 Denda Siswa</option>
                  <option value="Dana BOS">🏫 Dana BOS</option>
                  <option value="Infak Jum'at">🕌 Infak Jum'at</option>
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
              
              {/* Pilihan Jenis Pengeluaran pada Modal Unified Transaction */}
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Kategori Pengeluaran</label>
                <select
                  value={jenisPengeluaran}
                  onChange={(e) => setJenisPengeluaran(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="Rutin / Operasional">🏫 Rutin / Operasional</option>
                  <option value="Pemeliharaan & Sarpras">🛠️ Pemeliharaan & Sarpras</option>
                  <option value="Kegiatan Siswa / OSIS">🎉 Kegiatan Siswa / OSIS</option>
                  <option value="Belanja Barang / Alat">📦 Belanja Barang / Alat</option>
                  <option value="Lainnya">📄 Lainnya</option>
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

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5 mt-2">
                  <label className="text-[10px] font-bold text-slate-500 uppercase block">
                    📷 Foto Nota / Bukti Belanja (Opsional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFotoNotaChange}
                    disabled={isCompressingFoto}
                    className="w-full text-[10px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-slate-800 file:text-white hover:file:bg-slate-900"
                  />
                  {isCompressingFoto && <p className="text-[9px] text-amber-600 font-bold animate-pulse">Mengompresi foto...</p>}
                  {fotoNota && (
                    <div className="mt-1 relative w-20 h-20 rounded-lg overflow-hidden border border-slate-300">
                      <img src={fotoNota} alt="Preview Nota" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => setFotoNota(null)}
                        className="absolute top-0.5 right-0.5 bg-rose-600 text-white w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                      >
                        ✕
                      </button>
                    </div>
                  )}
                </div>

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

// 💡 ModalTambahAset - Form tambah aset dengan fitur Autocomplete
function ModalTambahAset({ onClose, onSave, kategoriList, lokasiList, inventarisList = [], activeTheme, triggerToast }) {
  // State form
  const [nama, setNama] = useState('');
  const [kodeQr, setKodeQr] = useState('');
  const [kategori, setKategori] = useState(kategoriList[0] || 'Umum');
  const [lokasiId, setLokasiId] = useState(lokasiList[0]?.id || '');
  const [kondisi, setKondisi] = useState('baik');
  const [tahun, setTahun] = useState(new Date().getFullYear());
  const [harga, setHarga] = useState('');
  const [sumberDana, setSumberDana] = useState('BOS-APBN');
  const [fotoBarang, setFotoBarang] = useState(null);
  const [isCompressingFoto, setIsCompressingFoto] = useState(false);

  // State autocomplete
  const [searchTerm, setSearchTerm] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedSuggestion, setSelectedSuggestion] = useState(null);

  // Handler autocomplete - pencarian
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    setNama(value);
    
    if (value.length > 1) {
      const filtered = inventarisList
        .filter(item => 
          item.nama.toLowerCase().includes(value.toLowerCase())
        )
        .slice(0, 8); // Maksimal 8 saran
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  // Pilih saran dari dropdown
  const selectSuggestion = (item) => {
    setNama(item.nama);
    setKategori(item.kategori);
    setLokasiId(item.lokasiId || '');
    setSumberDana(item.sumberDana || 'BOS-APBN');
    setHarga(item.harga ? item.harga.toLocaleString('id-ID') : '');
    setTahun(item.tahun || new Date().getFullYear());
    setSelectedSuggestion(item);
    setShowSuggestions(false);
    setSearchTerm(item.nama);
    triggerToast(`📋 Data dari "${item.nama}" siap digunakan!`);
  };

  // Handler upload foto
  const handleFotoBarangChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressingFoto(true);
    try {
      const compressed = await compressImage(file);
      setFotoBarang(compressed);
      triggerToast('📷 Foto aset berhasil dikompresi!');
    } catch {
      triggerToast('❌ Gagal mengompresi foto.');
    } finally {
      setIsCompressingFoto(false);
    }
  };

  // Reset form
  const resetForm = () => {
    setSearchTerm('');
    setNama('');
    setKodeQr('');
    setKategori(kategoriList[0] || 'Umum');
    setLokasiId(lokasiList[0]?.id || '');
    setSumberDana('BOS-APBN');
    setHarga('');
    setTahun(new Date().getFullYear());
    setKondisi('baik');
    setFotoBarang(null);
    setSelectedSuggestion(null);
    setSuggestions([]);
    setShowSuggestions(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nama.trim()) return triggerToast('⚠️ Nama barang wajib diisi!');
    if (!lokasiId) return triggerToast('⚠️ Pilih lokasi penempatan barang!');

    onSave({
      nama,
      kodeQr,
      kategori,
      lokasiId,
      kondisi,
      tahun,
      harga: harga.replace(/[^0-9]/g, ''),
      sumberDana,
      fotoBarang,
      clonedFrom: selectedSuggestion?.id || null
    });
    
    // Reset form setelah submit agar siap input berikutnya
    resetForm();
    triggerToast('✅ Aset tersimpan! Siap input aset berikutnya.');
  };

  // Set default lokasi jika berubah
  useEffect(() => {
    if (lokasiList && lokasiList.length > 0 && !lokasiId) {
      setLokasiId(lokasiList[0].id);
    }
  }, [lokasiList, lokasiId]);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <div>
            <h3 className="font-extrabold text-base text-slate-800">📦 Registrasi Aset Baru</h3>
            {selectedSuggestion && (
              <p className="text-[9px] text-emerald-600 font-bold mt-0.5">
                📋 Clone dari: {selectedSuggestion.nama}
              </p>
            )}
          </div>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm hover:text-slate-700">✕</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 text-xs">
          {/* 🔍 FIELD NAMA DENGAN AUTOCOMPLETE */}
          <div className="relative">
            <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">
              🔍 Nama Barang / Aset *
            </label>
            <div className="relative">
              <input
                type="text"
                placeholder="Ketik nama aset... (contoh: Laptop, Meja, Proyektor)"
                value={searchTerm}
                onChange={handleSearchChange}
                onFocus={() => {
                  if (searchTerm.length > 1 && suggestions.length > 0) {
                    setShowSuggestions(true);
                  }
                }}
                onBlur={() => {
                  setTimeout(() => setShowSuggestions(false), 200);
                }}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800 pr-8"
                required
                autoFocus
              />
              <Icons.Search size={16} className="absolute right-3 top-3 text-slate-400" />
            </div>

            {/* Dropdown Saran */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg max-h-52 overflow-y-auto">
                {suggestions.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => selectSuggestion(item)}
                    className="w-full text-left px-3 py-2 hover:bg-slate-50 border-b border-slate-100 last:border-0 transition-colors flex justify-between items-center group"
                  >
                    <div className="min-w-0 flex-1">
                      <span className="font-bold text-xs text-slate-800 block truncate group-hover:text-emerald-700">
                        {item.nama}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        📍 {item.lokasi} • 🏷️ {item.kategori}
                      </span>
                    </div>
                    <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full ml-2 shrink-0 group-hover:bg-emerald-100">
                      Pilih →
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Indikator Clone */}
          {selectedSuggestion && (
            <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-[10px] text-emerald-800 flex items-center gap-2">
              <span>📋</span>
              <span className="flex-1">
                <strong>Clone dari:</strong> {selectedSuggestion.nama}
                <br />
                <span className="text-[9px] text-emerald-600">
                  Kode QR baru akan digenerate otomatis
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setSelectedSuggestion(null);
                  setSearchTerm('');
                  setNama('');
                  setKodeQr('');
                  setKategori(kategoriList[0] || 'Umum');
                  setLokasiId(lokasiList[0]?.id || '');
                  setSumberDana('BOS-APBN');
                  setHarga('');
                  setTahun(new Date().getFullYear());
                  triggerToast('🔄 Form direset');
                }}
                className="text-rose-500 hover:text-rose-700 font-bold text-[9px] shrink-0"
              >
                ✕ Reset
              </button>
            </div>
          )}

          {/* Form lainnya */}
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
                onChange={(e) => setTahun(parseInt(e.target.value) || new Date().getFullYear())}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Harga (Rp)</label>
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
              <option value="BOS-APBN">🏫 Dana BOS</option>
              <option value="APBD KABUPATEN">🏛️ APBD Kabupaten / Daerah</option>
              <option value="APBD PROVINSI">🏛️ APBD Provinsi</option>
              <option value="DANA APBN">🎁 DAK / Revit</option>
              <option value="INFAK / SWAKELOLA">🕌 Infak / Swakelola Sekolah</option>
            </select>
          </div>

          {/* Upload Foto */}
          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase block">
              📷 Foto Fisik Aset (Opsional)
            </label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFotoBarangChange}
              disabled={isCompressingFoto}
              className="w-full text-[10px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-slate-800 file:text-white hover:file:bg-slate-900"
            />
            {isCompressingFoto && <p className="text-[9px] text-amber-600 font-bold animate-pulse">Mengompresi foto...</p>}
            {fotoBarang && (
              <div className="mt-1 relative w-20 h-20 rounded-lg overflow-hidden border border-slate-300">
                <img src={fotoBarang} alt="Preview Foto Aset" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => setFotoBarang(null)}
                  className="absolute top-0.5 right-0.5 bg-rose-600 text-white w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                >
                  ✕
                </button>
              </div>
            )}
          </div>

          {/* Tombol Aksi */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={resetForm}
              className="py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-[10px] rounded-xl transition-colors"
            >
              🔄 Reset Form
            </button>
            <button
              type="submit"
              className={`py-2.5 ${activeTheme.button} font-bold text-xs rounded-xl shadow`}
            >
              💾 Simpan Aset
            </button>
          </div>

          {/* Jumlah aset terdaftar */}
          <div className="text-center text-[9px] text-slate-400 border-t border-slate-100 pt-2">
            Total aset terdaftar: <strong className="text-slate-600">{inventarisList.length}</strong> unit
          </div>
        </form>
      </div>
    </div>
  );
}

// 💡 ModalQuickScan - Scanner QR Code
function ModalQuickScan({ onClose, inventarisList, onSelectAsset, triggerToast }) {
  const [inputCode, setInputCode] = useState('');
  const [cameraError, setCameraError] = useState(null);
  const scannerRef = useRef(null);

  useEffect(() => {
    import('html5-qrcode').then(({ Html5Qrcode }) => {
      const html5QrCode = new Html5Qrcode("reader");
      scannerRef.current = html5QrCode;

      html5QrCode.start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          html5QrCode.stop().then(() => handleProcessCode(decodedText));
        },
        (errorMessage) => {}
      ).catch(err => {
        console.error("Gagal start kamera:", err);
        setCameraError("Gagal membuka kamera belakang.");
      });
    });

    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(err => console.error(err));
      }
    };
  }, []);

  const handleProcessCode = (code) => {
    if (!code.trim()) return;

    const matched = inventarisList.find(
      i => (i.kodeQr && i.kodeQr.toLowerCase() === code.trim().toLowerCase()) ||
           (i.kode_barang && i.kode_barang.toLowerCase() === code.trim().toLowerCase()) ||
           i.nama.toLowerCase().includes(code.trim().toLowerCase())
    );

    if (matched) {
      onSelectAsset(matched);
      triggerToast(`🔎 Aset Ditemukan: ${matched.nama}`);
    } else {
      triggerToast(`❌ Kode (${code}) tidak ditemukan di database.`);
    }
  };

  const handleManualSearch = (e) => {
    e.preventDefault();
    handleProcessCode(inputCode);
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
        <div className="flex justify-between items-center border-b pb-2">
          <h3 className="font-extrabold text-base text-slate-800">📷 Pemindai QR Kamera</h3>
          <button onClick={onClose} className="text-slate-400 font-bold text-sm hover:text-slate-700">✕</button>
        </div>

        <div className="space-y-4 text-xs">
          {/* 💡 PERBAIKAN: CSS [&>video] ditambahkan agar kamera tidak bertumpuk ganda */}
          <div className="bg-slate-900 rounded-2xl p-2 text-center text-white overflow-hidden min-h-[260px] flex flex-col justify-center relative border border-slate-700">
            <div id="reader" className="w-full text-slate-800 [&>video]:max-h-[280px] [&>video]:object-cover [&>video]:rounded-xl"></div>
            {cameraError && (
              <p className="text-rose-400 text-xs p-2">{cameraError}</p>
            )}
          </div>

          <form onSubmit={handleManualSearch} className="space-y-2 pt-2 border-t">
            <label className="text-[10px] font-bold text-slate-500 uppercase block text-center">
              Atau Input Kode Teks Manual
            </label>
            <div className="flex gap-2">
              <input
                type="search"
                autoComplete="off"
                name="search_qr_code"
                placeholder="Contoh: AST-123456"
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value)}
                className="flex-1 p-2.5 bg-slate-50 border rounded-xl font-mono text-xs font-bold text-slate-800 text-center"
              />
              <button
                type="submit"
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow"
              >
                Cari
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

// 💡 ModalSwitchRoleWithPin - Form ganti peran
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
      setPinInput('');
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

// ============================================================
// 🔹 6. EKSPORT DEFAULT - Untuk digunakan di file lain
// ============================================================
// Sudah ada di bagian atas: export default function App()