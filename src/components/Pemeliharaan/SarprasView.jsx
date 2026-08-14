// src/components/Sarpras/SarprasView.jsx
import React, { useEffect, useState } from 'react';
import { Icons } from '../../lib/initialData.jsx';
import { supabase } from '../../lib/supabaseClient.js';

export default function SarprasView({
  appData,
  setAppData,
  role,
  activeTheme,
  sarprasSubTab,
  setSarprasSubTab,
  sarprasSegment,
  setSarprasSegment,
  sarprasViewMode,
  setSarprasViewMode,
  selectedSarprasReportCard,
  setSelectedSarprasReportCard,
  filterWoStatus,
  setFilterWoStatus,
  filteredWoList,
  sarprasCards,
  setShowBuatWoModal,
  setSelectedWoForSelesai,
  setShowSarprasPdfModal,
  handleUpdateWoStatusCustom,
  handleShareWhatsApp,
  printOfficialPdf
}) {
  const [loading, setLoading] = useState(false);

  // Ambil Data WO / Pemeliharaan langsung dari Supabase dengan Fail-Safe Query
  useEffect(() => {
    async function fetchSarprasData() {
      setLoading(true);
      try {
        let woData = null;

        // Try 1: Ambil dengan Join Relasi Inventaris
        const { data: dataWithJoin, error: joinErr } = await supabase
          .from('pemeliharaan')
          .select('*, inventaris(nama_barang)')
          .order('created_at', { ascending: false });

        if (!joinErr && dataWithJoin) {
          woData = dataWithJoin;
        } else {
          // Try 2: Fallback query jika relasi join di Supabase tidak terdeteksi
          const { data: dataRaw, error: rawErr } = await supabase
            .from('pemeliharaan')
            .select('*')
            .order('created_at', { ascending: false });

          if (rawErr) console.error('❌ Error Fetch Supabase Pemeliharaan:', rawErr);
          woData = dataRaw;
        }

        if (woData) {
          const formattedWo = woData.map(w => ({
            id: w.id,
            noWo: w.no_ticket || w.no_wo || `WO-${w.id.toString().slice(0, 6)}`,
            fasilitas: w.inventaris?.nama_barang || w.fasilitas || w.deskripsi_kerusakan || 'Fasilitas Sekolah',
            dimintaOleh: w.pelapor || w.diminta_oleh || 'Warga Sekolah',
            prioritas: w.prioritas || 'Sedang',
            status: (w.status || 'diproses').toLowerCase(),
            deskripsi: w.deskripsi_kerusakan || w.deskripsi || '-',
            biaya: Number(w.biaya || 0),
            tglPermintaan: w.created_at ? w.created_at.slice(0, 10) : (w.tgl_permintaan || new Date().toISOString().slice(0, 10)),
            fotoBefore: w.foto_before || null,
            fotoAfter: w.foto_after || null,
            catatanStatus: w.keterangan_penanganan || w.catatan_status || null, // Properti Catatan Ditunda/Batal
            isMandiri: w.is_mandiri !== undefined ? w.is_mandiri : true
          }));

          setAppData(prev => ({
            ...prev,
            pemeliharaan: formattedWo
          }));
        }
      } catch (err) {
        console.error('Gagal mengambil data pemeliharaan dari Supabase:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchSarprasData();
  }, [setAppData]);

  return (
    <div className="space-y-4 relative min-h-[500px]">
      {/* Header Utama */}
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">Pemeliharaan Sarpras</h2>
          <p className="text-xs text-slate-500">Permintaan WO, Lifecycle & Laporan Real-Time</p>
        </div>
        <div className="flex items-center gap-2">
          {loading && (
            <span className="text-[10px] bg-blue-100 text-blue-800 px-2 py-1 rounded-lg font-bold animate-pulse">
              Sync Supabase...
            </span>
          )}
          {role === 'admin' && (
            <button 
              onClick={() => setShowBuatWoModal(true)}
              className={`px-3 py-1.5 ${activeTheme.button} font-bold text-xs rounded-xl shadow flex items-center gap-1 transition-colors`}
            >
              <Icons.Plus size={14} /> Permintaan WO
            </button>
          )}
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="grid grid-cols-2 gap-1 bg-slate-200 p-1 rounded-xl text-xs font-bold print:hidden">
        <button
          onClick={() => setSarprasSubTab('aktif')}
          className={`py-2 rounded-lg transition-all ${sarprasSubTab === 'aktif' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
        >
          🛠️ Work Order Aktif
        </button>
        <button
          onClick={() => {
            setSarprasSubTab('rekap');
            setSarprasViewMode('master');
            setSelectedSarprasReportCard(null);
          }}
          className={`py-2 rounded-lg transition-all ${sarprasSubTab === 'rekap' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
        >
          📄 Rekap & Cetak Sarpras
        </button>
      </div>

      {/* SUBTAB 1: WORK ORDER AKTIF */}
      {sarprasSubTab === 'aktif' && (
        <div className="space-y-3">
          {/* Grid 5 Tab Status Lengkap */}
          <div className="grid grid-cols-5 gap-1 bg-slate-200 p-1 rounded-xl text-[10px] font-bold">
            {[
              { key: 'semua', label: 'Semua' },
              { key: 'diproses', label: '🔵 Proses' },
              { key: 'ditunda', label: '🟡 Ditunda' },
              { key: 'dibatalkan', label: '🔴 Batal' },
              { key: 'selesai', label: '🟢 Selesai' }
            ].map((st) => (
              <button
                key={st.key}
                onClick={() => setFilterWoStatus(st.key)}
                className={`py-1.5 rounded-lg capitalize transition-all ${
                  filterWoStatus === st.key ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredWoList.length > 0 ? (
              filteredWoList.map((wo) => (
                <div key={wo.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
                  <div className="flex justify-between items-start border-b pb-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-xs text-slate-800">{wo.fasilitas}</h4>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                          wo.prioritas === 'Tinggi' ? 'bg-rose-100 text-rose-800' :
                          wo.prioritas === 'Sedang' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {wo.prioritas}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {wo.noWo} • Diminta oleh: <strong>{wo.dimintaOleh}</strong>
                      </p>
                    </div>

                    {/* Badge Status Dinamis */}
                    <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                      wo.status === 'selesai' ? 'bg-emerald-100 text-emerald-800' :
                      wo.status === 'ditunda' ? 'bg-amber-100 text-amber-800' :
                      wo.status === 'dibatalkan' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                    }`}>
                      {wo.status === 'ditunda' ? '🟡 Ditunda' : wo.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100 italic">
                    "{wo.deskripsi}"
                  </p>

                  {/* Catatan Alasan Ditunda / Dibatalkan (Jika Ada) */}
                  {wo.catatanStatus && (
                    <div className="p-2 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900 font-medium">
                      ⚠️ <strong>Catatan Sarpras:</strong> {wo.catatanStatus}
                    </div>
                  )}

                  <div className="flex justify-between items-center text-xs pt-1">
                    <span className="text-slate-500 text-[10px]">Tgl Permintaan: {wo.tglPermintaan}</span>
                    <span className="font-extrabold text-slate-800">
                      {wo.biaya > 0 ? `Biaya: Rp ${wo.biaya.toLocaleString('id-ID')}` : 'Biaya: Pending'}
                    </span>
                  </div>

                  {/* Opsi Aksi Admin Sarpras */}
                  {role === 'admin' && wo.status !== 'selesai' && wo.status !== 'dibatalkan' && (
                    <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => setSelectedWoForSelesai(wo)}
                        className="py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] rounded-xl shadow transition-colors col-span-1"
                      >
                        🟢 Selesai
                      </button>

                      <button
                        onClick={() => handleUpdateWoStatusCustom(wo.id, 'ditunda')}
                        className="py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] rounded-xl shadow transition-colors col-span-1"
                      >
                        🟡 Ditunda (BOS)
                      </button>

                      <button
                        onClick={() => handleUpdateWoStatusCustom(wo.id, 'dibatalkan')}
                        className="py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold text-[10px] rounded-xl shadow transition-colors col-span-1"
                      >
                        🔴 Batalkan
                      </button>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-1">
                <span className="text-2xl block">🛠️</span>
                <p className="text-xs font-bold">Belum ada riwayat Work Order pada status ini.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUBTAB 2: REKAP SARPRAS */}
      {sarprasSubTab === 'rekap' && (
        <div className="space-y-4">
          {sarprasViewMode === 'master' && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-1 bg-slate-200 p-1 rounded-xl text-xs font-bold">
                <button
                  onClick={() => setSarprasSegment('bulanan')}
                  className={`py-2 rounded-lg transition-all ${sarprasSegment === 'bulanan' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  📆 Bulanan
                </button>
                <button
                  onClick={() => setSarprasSegment('semesteran')}
                  className={`py-2 rounded-lg transition-all ${sarprasSegment === 'semesteran' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  🏫 Semesteran
                </button>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase">
                  Pilih Kartu Periode Untuk Buka Work Order & Unduh PDF:
                </p>

                {sarprasCards.map((card) => {
                  const totalBiaya = card.woList.reduce((s, w) => s + (w.biaya || 0), 0);
                  const countSelesai = card.woList.filter(w => w.status === 'selesai').length;
                  const countProses = card.woList.filter(w => w.status === 'diproses').length;

                  return (
                    <div
                      key={card.id}
                      onClick={() => {
                        setSelectedSarprasReportCard(card);
                        setSarprasViewMode('detail');
                      }}
                      className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-500 transition-all cursor-pointer space-y-2 group"
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-extrabold text-xs text-slate-800 group-hover:text-emerald-700">{card.title}</h4>
                          <p className="text-[10px] text-slate-500">{card.subtitle}</p>
                        </div>
                        <span className={`px-2.5 py-1 ${activeTheme.badge} rounded-full text-[10px] font-extrabold shrink-0`}>
                          Lihat Layanan →
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                        <div className="p-2 bg-slate-50 rounded-xl">
                          <span className="text-[9px] text-slate-500 font-bold block">Status WO</span>
                          <span className="font-bold text-emerald-700 block">🟢 {countSelesai} Selesai</span>
                          <span className="font-bold text-amber-700 block text-[10px]">🟡 {countProses} Proses</span>
                        </div>
                        <div className="p-2 bg-slate-50 rounded-xl text-right">
                          <span className="text-[9px] text-slate-500 font-bold block">Total Biaya Pemeliharaan</span>
                          <span className="font-extrabold text-slate-900 text-xs">Rp {totalBiaya.toLocaleString('id-ID')}</span>
                          <span className="text-[10px] text-slate-500 block">{card.woList.length} Permintaan</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {sarprasViewMode === 'detail' && selectedSarprasReportCard && (
            <div className="space-y-4">
              <div className="sticky top-16 z-30 bg-slate-900 text-white p-2.5 rounded-2xl shadow-xl flex items-center justify-between gap-2 text-xs print:hidden">
                <button
                  onClick={() => {
                    setSarprasViewMode('master');
                    setSelectedSarprasReportCard(null);
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold flex items-center gap-1 shrink-0 text-[11px]"
                >
                  <Icons.ArrowLeft size={16} /> Kembali
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleShareWhatsApp(selectedSarprasReportCard.title, `Total Permintaan: ${selectedSarprasReportCard.woList.length} WO\nTotal Biaya Sarpras: Rp ${selectedSarprasReportCard.woList.reduce((s,w)=>s+(w.biaya||0),0).toLocaleString('id-ID')}`)}
                    className="p-1.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold flex items-center gap-1 text-[11px]"
                    title="Salin Ringkasan WA"
                  >
                    <Icons.Share2 size={15} /> <span>WA</span>
                  </button>

                  <button
                    onClick={() => printOfficialPdf(selectedSarprasReportCard, appData, 'sarpras')}
                    className={`p-1.5 ${activeTheme.button} rounded-xl font-bold flex items-center gap-1 text-[11px] shadow`}
                    title="Unduh Dokumen PDF Resmi Sarpras"
                  >
                    <Icons.FileText size={15} /> <span>Unduh PDF Resmi</span>
                  </button>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Periode Laporan Sarpras:</span>
                <h3 className="text-sm font-extrabold text-slate-800">{selectedSarprasReportCard.title}</h3>
                <p className="text-[11px] text-slate-500">{selectedSarprasReportCard.subtitle}</p>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase">
                  Daftar Layanan Pemeliharaan ({selectedSarprasReportCard.woList.length} Pekerjaan):
                </p>

                {selectedSarprasReportCard.woList.length > 0 ? (
                  selectedSarprasReportCard.woList.map((wo) => (
                    <div key={wo.id} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                      <div className="flex justify-between items-start border-b pb-2">
                        <div>
                          <span className="font-mono text-[10px] font-extrabold text-slate-500 bg-slate-100 px-2 py-0.5 rounded block w-fit mb-1">
                            {wo.noWo}
                          </span>
                          <h4 className="font-bold text-xs text-slate-800">{wo.fasilitas}</h4>
                          <p className="text-[10px] text-slate-500 mt-0.5">Pemohon: <strong>{wo.dimintaOleh}</strong></p>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase shrink-0 ${
                          wo.status === 'selesai' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {wo.status}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded-xl border border-slate-100 italic">
                        "{wo.deskripsi}"
                      </p>

                      <div className="flex justify-between items-center text-[11px] pt-1 border-t border-slate-100">
                        <span className="font-bold text-blue-700">
                          💪 Swakelola Sarpras
                        </span>
                        <span className="font-extrabold text-slate-900">
                          Biaya: Rp {(wo.biaya || 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-1">
                    <span className="text-2xl block">🛠️</span>
                    <p className="text-xs font-bold">Tidak ada catatan pemeliharaan pada periode ini.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}