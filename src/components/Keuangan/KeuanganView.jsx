// src/components/Keuangan/KeuanganView.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { Icons } from '../../lib/initialData.jsx';
import { supabase } from '../../lib/supabaseClient.js';

export default function KeuanganView({
  appData,
  setAppData,
  role,
  activeTheme,
  printOfficialPdf,
  keuanganSubTab,
  setKeuanganSubTab,
  keuanganSegment,
  setKeuanganSegment,
  keuanganViewMode,
  setKeuanganViewMode,
  selectedReportCard,
  setSelectedReportCard,
  detailFilterKas,
  setDetailFilterKas,
  keuanganCards = [],
  currentDetailTransactions = [],
  setShowTransactionModal,
  setShowOfficialPdfModal,
  handleShareWhatsApp,
  customStartDate,
  setCustomStartDate,
  customEndDate,
  setCustomEndDate,
  selectedMonthYear,
  setNotifModal,
  setSelectedMonthYear,
  triggerToast,
  fetchRealtimeTransactions
}) {
  // --- FUNGSI GROUPING ---
  const groupSplitTransactions = (rawList) => {
    const validList = (rawList || []).filter(item => item && typeof item === 'object');
    const groupedMap = new Map();

    validList.forEach((item) => {
      const refId = item.referensi_id || item.id;
      
      if (!groupedMap.has(refId)) {
        groupedMap.set(refId, {
          id_transaksi_induk: refId,
          id_asli: item.id,
          tgl: item.tgl || new Date().toISOString().slice(0, 10),
          tipe: item.tipe || 'penerimaan',
          total_nominal: 0,
          is_split: false,
          details: [], 
        });
      }

      const wadah = groupedMap.get(refId);
      wadah.total_nominal += Number(item.nominal || 0);
      
      if (item.nominal !== undefined) {
        wadah.details.push(item);
      }

      if (wadah.details.length > 1) {
        wadah.is_split = true;
      }
    });

    return Array.from(groupedMap.values()).sort((a, b) => new Date(b.tgl) - new Date(a.tgl));
  };

  // State
  const [filterTipe, setFilterTipe] = useState('semua');
  const [loading, setLoading] = useState(false);
  const [visibleMutasiCount, setVisibleMutasiCount] = useState(15);
  const [selectedTrxDetail, setSelectedTrxDetail] = useState(null);
  const [trxDetailLoading, setTrxDetailLoading] = useState(false);

  // 1. AMBIL DATA SALDO KAS & LOG MUTASI REAL-TIME
  useEffect(() => {
    async function fetchKeuanganData() {
      setLoading(true);
      try {
        const { data: kasData } = await supabase.from('kas').select('*');
        let opsSaldo = 0;
        let infakSaldo = 0;

        if (kasData) {
          opsSaldo = Number(kasData.find(k => k.kode_kas === 'KAS-OPS')?.saldo || 0);
          infakSaldo = Number(kasData.find(k => k.kode_kas === 'KAS-INFAK')?.saldo || 0);
        }

        const { data: mutasiData } = await supabase
          .from('mutasi_kas')
          .select('*, kas(nama_kas, kode_kas)')
          .order('tanggal', { ascending: false });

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

        const groupedTransactions = groupSplitTransactions(formattedTrx);

        setAppData(prev => ({
          ...prev,
          transaksi: groupedTransactions,
          kas: { operasional: opsSaldo, infak: infakSaldo }
        }));

      } catch (err) {
        console.error('Gagal memuat data keuangan dari Supabase:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchKeuanganData();
  }, [setAppData]);

  // Handler Detail Pengeluaran
  const handleOpenTrxDetail = async (trx) => {
    const firstDetail = trx?.details?.[0] || trx;
    setSelectedTrxDetail({
      ...firstDetail,
      nominal: trx.total_nominal || firstDetail.nominal,
      tgl: trx.tgl || firstDetail.tgl,
      items: firstDetail.items || trx.items || [],
      fotoNota: firstDetail.fotoNota || trx.fotoNota || null
    });
  };

  // 2. PAGINATION MUTASI
  const paginatedMutasi = useMemo(() => {
    const list = appData.transaksi || [];
    
    let filteredList = list;
    if (filterTipe === 'penerimaan') {
      filteredList = list.filter(t => t.tipe === 'penerimaan');
    } else if (filterTipe === 'pengeluaran') {
      filteredList = list.filter(t => t.tipe === 'pengeluaran');
    }
    
    return filteredList.slice(0, visibleMutasiCount);
  }, [appData.transaksi, visibleMutasiCount, filterTipe]);

  return (
    <div className="space-y-4 min-h-[500px] pb-20">
      {/* Header Utama */}
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">Manajemen Keuangan</h2>
          <p className="text-xs text-slate-500">Mutasi & Auto-Split Trigger Real-Time</p>
        </div>
        {loading && (
          <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-1 rounded-lg font-bold animate-pulse">
            Sync Supabase...
          </span>
        )}
      </div>

      {/* Sub-Tabs */}
      <div className="grid grid-cols-2 gap-1 bg-slate-200 p-1 rounded-xl text-xs font-bold print:hidden">
        <button
          onClick={() => setKeuanganSubTab('transaksi')}
          className={`py-2 rounded-lg transition-all ${keuanganSubTab === 'transaksi' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
        >
          💳 Mutasi Transaksi
        </button>
        <button
          onClick={() => {
            setKeuanganSubTab('rekap');
            setKeuanganViewMode('master');
            setSelectedReportCard(null);
          }}
          className={`py-2 rounded-lg transition-all ${keuanganSubTab === 'rekap' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
        >
          📊 Rekap & Cetak Kas
        </button>
      </div>

      {/* SUB-TAB 1: TRANSAKSI MUTASI */}
      {keuanganSubTab === 'transaksi' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className={`${activeTheme?.card || 'bg-slate-800'} text-white p-3.5 rounded-2xl shadow-sm space-y-1`}>
              <span className="text-[10px] opacity-90 font-medium block">Kas Operasional</span>
              <span className="text-base font-extrabold block">Rp {(appData.kas?.operasional || 0).toLocaleString('id-ID')}</span>
            </div>

            <div className="bg-indigo-900 text-white p-3.5 rounded-2xl shadow-sm space-y-1">
              <span className="text-[10px] text-indigo-200 font-medium block">Kas Infak / Keagamaan</span>
              <span className="text-base font-extrabold block text-indigo-200">Rp {(appData.kas?.infak || 0).toLocaleString('id-ID')}</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Log Mutasi Kas (Triggered)</h3>
              <span className="text-[10px] font-bold text-slate-400">
                Menampilkan {paginatedMutasi.length} dari {
                  filterTipe === 'semua' 
                    ? (appData.transaksi || []).length 
                    : (appData.transaksi || []).filter(t => t.tipe === filterTipe).length
                }
              </span>
            </div>

            {/* Filter Jenis Mutasi */}
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl text-[10px] font-bold mb-3">
              <button
                onClick={() => setFilterTipe('semua')}
                className={`py-1.5 px-3 rounded-lg transition-all ${
                  filterTipe === 'semua' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                Semua
              </button>
              <button
                onClick={() => setFilterTipe('penerimaan')}
                className={`py-1.5 px-3 rounded-lg transition-all ${
                  filterTipe === 'penerimaan' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                📥 Pemasukan
              </button>
              <button
                onClick={() => setFilterTipe('pengeluaran')}
                className={`py-1.5 px-3 rounded-lg transition-all ${
                  filterTipe === 'pengeluaran' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                📤 Pengeluaran
              </button>
            </div>

            {/* DAFTAR MUTASI TRANSAKSI */}
            <div className="space-y-2">
              {loading ? (
                <p className="text-xs text-slate-400 py-3 text-center">Memuat riwayat mutasi...</p>
              ) : paginatedMutasi.length > 0 ? (
                paginatedMutasi.map((item) => {
                  const firstDetail = item?.details && item.details.length > 0 ? item.details[0] : null;
                  if (!firstDetail) return null;

                  const judulKat = firstDetail?.ket?.split(' - ')[0] || firstDetail?.ket || 'Transaksi Kas';
                  const uraianSub = firstDetail?.ket?.includes?.(' - ') ? firstDetail.ket.split(' - ').slice(1).join(' - ') : '';

                  return (
                    <div 
                      key={item.id_transaksi_induk} 
                      onClick={() => item.tipe === 'pengeluaran' && handleOpenTrxDetail(item)}
                      className={`p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs transition-all ${
                        item.tipe === 'pengeluaran' ? 'cursor-pointer hover:border-emerald-500' : ''
                      }`}
                    >
                      <div className="flex justify-between items-start font-bold text-slate-800">
                        <div className="min-w-0 pr-2">
                          <span className="font-mono text-[10px] text-slate-500 block mb-0.5">
                            {item.details.length > 1 ? `SPLIT-${item.id_transaksi_induk.slice(0, 6)}` : firstDetail?.no || ''}
                          </span>
                          
                          <span className="block font-extrabold text-slate-800 leading-snug">{judulKat}</span>
                          
                          {uraianSub && (
                            <span className="block text-[11px] font-normal text-slate-500 italic mt-0.5">
                              "{uraianSub}"
                            </span>
                          )}
                        </div>

                        <span className={`text-xs font-black shrink-0 ${item.tipe === 'penerimaan' ? 'text-emerald-700' : 'text-rose-700'}`}>
                          {item.tipe === 'penerimaan' ? '+' : '-'} Rp {item.total_nominal.toLocaleString('id-ID')}
                        </span>
                      </div>

                      {/* RINCIAN SPLIT JIKA ADA */}
                      {item.is_split && (
                        <div className="mt-2 pt-2 border-t border-slate-200/60 bg-white/50 p-2 rounded-lg">
                          <p className="text-[9px] font-bold text-slate-500 uppercase mb-1">Rincian Alokasi:</p>
                          {item.details.map((detail, idx) => (
                            <div key={idx} className="flex justify-between text-[10px] text-slate-700 py-0.5">
                              <span className="flex items-center gap-1">
                                <span className={`w-1.5 h-1.5 rounded-full ${detail.detailKas === 'Kas Infak' ? 'bg-indigo-500' : 'bg-emerald-500'}`}></span>
                                {detail.detailKas}
                              </span>
                              <span className="font-bold">
                                {detail.tipe === 'penerimaan' ? '+' : '-'} Rp {detail.nominal.toLocaleString('id-ID')}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex justify-between items-center text-[10px] text-slate-500 pt-1 border-t border-slate-200/60 mt-1">
                        <span>Tanggal Transaksi: <strong>{item.tgl}</strong></span>
                        {item.tipe === 'pengeluaran' && (
                          <span className="text-[9px] text-slate-400 italic">👆 Lihat rincian</span>
                        )}
                      </div>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-slate-400 py-3 text-center">Belum ada catatan mutasi kas.</p>
              )}
            </div>

            {/* Tombol Pagination */}
            {visibleMutasiCount < (appData.transaksi || []).length && (
              <button
                onClick={() => setVisibleMutasiCount(prev => prev + 15)}
                className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl transition-colors shadow-sm mt-2"
              >
                Tampilkan Lebih Banyak (+15 Transaksi)
              </button>
            )}
          </div>
        </div>
      )}

      {/* MODAL DETAIL BELANJA */}
      {selectedTrxDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-sm w-full p-5 space-y-4 shadow-2xl my-auto">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-extrabold text-base text-slate-800">📦 Rincian Belanja</h3>
              <button onClick={() => setSelectedTrxDetail(null)} className="text-slate-400 font-bold text-sm">✕</button>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
              <p className="text-[10px] font-bold text-slate-500">Total Pengeluaran: <strong>Rp {selectedTrxDetail.nominal?.toLocaleString('id-ID')}</strong></p>
              <p className="text-[10px] font-bold text-slate-500">Tanggal: <strong>{selectedTrxDetail.tgl}</strong></p>
              <p className="text-[10px] font-bold text-slate-500">Kas Sumber: <strong>{selectedTrxDetail.detailKas || 'Kas Operasional'}</strong></p>
            </div>

            <div className="space-y-2 mt-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase">Daftar Barang:</h4>
              {selectedTrxDetail.items?.length > 0 ? (
                <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-1">
                  {selectedTrxDetail.items.map((item, idx) => (
                    <div key={idx} className="flex justify-between text-xs border-b border-slate-100 py-1">
                      <span className="font-bold text-slate-800">{item.qty}x {item.namaBarang}</span>
                      <span className="font-bold text-slate-800">Rp {item.hargaSatuan?.toLocaleString('id-ID')}</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-xs border-t border-slate-100 pt-2">
                    <span className="font-bold text-slate-600">TOTAL</span>
                    <span className="font-black text-emerald-700">Rp {selectedTrxDetail.nominal?.toLocaleString('id-ID')}</span>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400 italic">Tidak ada rincian barang spesifik.</p>
              )}
            </div>

            {selectedTrxDetail.fotoNota && (
              <div className="mt-3">
                <h4 className="text-[10px] font-bold text-slate-500 uppercase">📷 Foto Nota / Bukti:</h4>
                <div className="mt-2 p-2 bg-slate-50 rounded-xl border border-slate-200">
                  <img 
                    src={selectedTrxDetail.fotoNota} 
                    alt="Foto Nota" 
                    className="w-full h-auto rounded-lg border border-slate-200 object-contain" 
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: REKAP KAS */}
      {keuanganSubTab === 'rekap' && (
        <div className="space-y-4">
          {keuanganViewMode === 'master' && (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-1 bg-slate-200 p-1 rounded-xl text-[11px] font-bold">
                <button
                  onClick={() => setKeuanganSegment('mingguan')}
                  className={`py-2 rounded-lg transition-all ${keuanganSegment === 'mingguan' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  📅 Mingguan
                </button>
                <button
                  onClick={() => setKeuanganSegment('bulanan')}
                  className={`py-2 rounded-lg transition-all ${keuanganSegment === 'bulanan' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  📆 Bulanan
                </button>
                <button
                  onClick={() => setKeuanganSegment('sektor')}
                  className={`py-2 rounded-lg transition-all ${keuanganSegment === 'sektor' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  🏛️ Per Sektor/Kas
                </button>
              </div>

              {keuanganSegment === 'mingguan' && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    value={customStartDate || ''}
                    onChange={(e) => setCustomStartDate && setCustomStartDate(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                  <input
                    type="date"
                    value={customEndDate || ''}
                    onChange={(e) => setCustomEndDate && setCustomEndDate(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
              )}

              {keuanganSegment === 'bulanan' && (
                <div>
                  <input
                    type="month"
                    value={selectedMonthYear || ''}
                    onChange={(e) => setSelectedMonthYear && setSelectedMonthYear(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl font-bold text-xs text-slate-700 shadow-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all"
                  />
                </div>
              )}

              <div className="space-y-3 pt-1">
                <p className="text-[10px] font-bold text-slate-500 uppercase">
                  Pilih Kartu Periode Untuk Buka Riwayat Transaksi & Dokumen PDF:
                </p>

                {keuanganCards.map((card) => {
                  const totalOpsIn = card.trxListOps.filter(t => t.tipe === 'penerimaan').reduce((s, t) => s + (t.nominal || 0), 0);
                  const totalOpsOut = card.trxListOps.filter(t => t.tipe === 'pengeluaran').reduce((s, t) => s + (t.nominal || 0), 0);
                  const totalInfIn = card.trxListInfak.filter(t => t.tipe === 'penerimaan').reduce((s, t) => s + (t.nominal || 0), 0);
                  const totalInfOut = card.trxListInfak.filter(t => t.tipe === 'pengeluaran').reduce((s, t) => s + (t.nominal || 0), 0);

                  return (
                    <div
                      key={card.id}
                      onClick={() => {
                        setSelectedReportCard(card);
                        setKeuanganViewMode('detail');
                        setDetailFilterKas('semua');
                      }}
                      className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-500 transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 group-hover:text-emerald-700">{card.title}</h4>
                          <p className="text-[10px] text-slate-500">{card.subtitle}</p>
                        </div>
                        <span className={`px-2.5 py-1 ${activeTheme?.badge || 'bg-slate-100'} rounded-full text-[10px] font-extrabold shrink-0`}>
                          Lihat Riwayat →
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                        <div className="p-2 bg-slate-50 rounded-xl">
                          <span className="text-[9px] text-slate-500 font-bold block">Kas Operasional</span>
                          <span className="font-bold text-emerald-700">+Rp {totalOpsIn.toLocaleString('id-ID')}</span>
                          <span className="font-bold text-rose-700 block text-[10px]">-Rp {totalOpsOut.toLocaleString('id-ID')}</span>
                        </div>
                        <div className="p-2 bg-indigo-50/50 rounded-xl">
                          <span className="text-[9px] text-indigo-700 font-bold block">Kas Infak</span>
                          <span className="font-bold text-indigo-700">+Rp {totalInfIn.toLocaleString('id-ID')}</span>
                          <span className="font-bold text-rose-700 block text-[10px]">-Rp {totalInfOut.toLocaleString('id-ID')}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {keuanganViewMode === 'detail' && selectedReportCard && (
            <div className="space-y-4">
              <div className="sticky top-16 z-30 bg-slate-900 text-white p-2.5 rounded-2xl shadow-xl flex items-center justify-between gap-2 text-xs print:hidden">
                <button
                  onClick={() => {
                    setKeuanganViewMode('master');
                    setSelectedReportCard(null);
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold flex items-center gap-1 shrink-0 text-[11px]"
                >
                  <Icons.ArrowLeft size={16} /> Kembali
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleShareWhatsApp(selectedReportCard.title, `Pemasukan Ops: Rp ${appData.kas?.operasional?.toLocaleString('id-ID')}\nSaldo Infak: Rp ${appData.kas?.infak?.toLocaleString('id-ID')}`)}
                    className="p-1.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold flex items-center gap-1 text-[11px]"
                    title="Salin Ringkasan WA"
                  >
                    <Icons.Share2 size={15} /> <span>WA</span>
                  </button>

                  <button
                    onClick={() => printOfficialPdf(selectedReportCard, appData, 'keuangan')}
                    className="px-3 py-1.5 bg-slate-800 text-white rounded-xl text-[10px] font-bold shadow hover:bg-slate-900"
                  >
                    📄 Unduh / Cetak PDF
                  </button>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Periode Terpilih:</span>
                <h3 className="text-sm font-extrabold text-slate-800">{selectedReportCard.title}</h3>
                <p className="text-[11px] text-slate-500">{selectedReportCard.subtitle}</p>
              </div>

              <div className="grid grid-cols-3 gap-1 bg-slate-200 p-1 rounded-xl text-[10px] font-bold">
                <button
                  onClick={() => setDetailFilterKas('semua')}
                  className={`py-1.5 rounded-lg transition-all ${detailFilterKas === 'semua' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  Semua Kas
                </button>
                <button
                  onClick={() => setDetailFilterKas('ops')}
                  className={`py-1.5 rounded-lg transition-all ${detailFilterKas === 'ops' ? 'bg-emerald-800 text-white shadow-sm' : 'text-slate-600'}`}
                >
                  Kas Ops
                </button>
                <button
                  onClick={() => setDetailFilterKas('infak')}
                  className={`py-1.5 rounded-lg transition-all ${detailFilterKas === 'infak' ? 'bg-indigo-900 text-white shadow-sm' : 'text-slate-600'}`}
                >
                  Kas Infak
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase">
                  Daftar Riwayat Transaksi ({currentDetailTransactions.length} Transaksi):
                </p>

                {currentDetailTransactions.length > 0 ? (
                  currentDetailTransactions.map((trx) => {
                    const rawKetDetail = trx.ket || '';
                    let judulDetail = rawKetDetail;
                    let uraianDetail = '';

                    if (rawKetDetail.includes(' - ')) {
                      const parts = rawKetDetail.split(' - ');
                      judulDetail = parts[0];
                      uraianDetail = parts.slice(1).join(' - ');
                    }

                    return (
                      <div key={trx.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                        <div className="flex justify-between items-start gap-2">
                          <div className="min-w-0 pr-2">
                            <span className="font-mono text-[10px] font-extrabold text-slate-500 bg-slate-100 px-2 py-0.5 rounded block w-fit mb-1">
                              {trx.no}
                            </span>
                            <h4 className="font-bold text-xs text-slate-800 leading-snug">{judulDetail}</h4>
                            {uraianDetail && (
                              <p className="text-[11px] font-normal text-slate-500 italic mt-0.5">
                                "{uraianDetail}"
                              </p>
                            )}
                          </div>
                          <span className={`text-xs font-black shrink-0 ${trx.tipe === 'penerimaan' ? 'text-emerald-700' : 'text-rose-700'}`}>
                            {trx.tipe === 'penerimaan' ? '+' : '-'} Rp {(trx.nominal || 0).toLocaleString('id-ID')}
                          </span>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-100">
                          <span className="font-medium">📍 Sumber: {trx.sumber}</span>
                          <span className={`px-2 py-0.5 rounded-md font-bold ${
                            trx.detailKas?.includes('Kas Infak') 
                              ? 'bg-indigo-50 text-indigo-800 border border-indigo-100' 
                              : 'bg-emerald-50 text-emerald-800 border border-emerald-100'
                          }`}>
                            {trx.detailKas?.includes('Kas Infak') ? 'Kas Infak' : 'Kas Operasional'}
                          </span>
                          <span className="font-mono text-slate-400">{trx.tgl}</span>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-1">
                    <span className="text-2xl block">📂</span>
                    <p className="text-xs font-bold">Tidak ada riwayat transaksi pada filter ini.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FAB (+) KEUANGAN */}
      {role === 'admin' && keuanganSubTab === 'transaksi' && (
        <div className="fixed bottom-20 right-4 sm:right-auto sm:translate-x-[320px] z-50 print:hidden">
          <button
            onClick={() => setShowTransactionModal(true)}
            className={`w-12 h-12 ${activeTheme?.button || 'bg-blue-600 text-white'} rounded-full shadow-2xl flex items-center justify-center transition-all active:scale-95 border-2 border-white`}
            title="Tambah Transaksi Keuangan"
          >
            <Icons.Plus size={24} />
          </button>
        </div>
      )}
    </div>
  );
}