// src/components/Pemeliharaan/SarprasView.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Icons } from '../../lib/initialData.jsx';
import { supabase } from '../../lib/supabaseClient.js';
import { compressImage } from '../../lib/utils.js';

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
  filteredWoList = [],
  sarprasCards = [],
  handleShareWhatsApp,
  printOfficialPdf,
  triggerToast = (msg) => console.log(msg),
  setNotifModal,
  fetchRealtimeTransactions
}) {
  const [loading, setLoading] = useState(false);

  // State Modal Internal
  const [showBuatWoModal, setShowBuatWoModal] = useState(false);
  const [selectedWoForSelesai, setSelectedWoForSelesai] = useState(null);
  const [selectedWoForStatusCustom, setSelectedWoForStatusCustom] = useState(null);

  // 1. Fetch Data
  const fetchSarprasData = useCallback(async () => {
    setLoading(true);
    try {
      let woData = null;
      const { data: dataWithJoin, error: joinErr } = await supabase
        .from('pemeliharaan')
        .select('*, inventaris(nama_barang)')
        .order('created_at', { ascending: false });

      if (!joinErr && dataWithJoin) {
        woData = dataWithJoin;
      } else {
        const { data: dataRaw, error: rawErr } = await supabase
          .from('pemeliharaan')
          .select('*')
          .order('created_at', { ascending: false });

        if (rawErr) console.error('❌ Error Fetch Supabase Pemeliharaan:', rawErr);
        woData = dataRaw;
      }

      if (woData) {
        const formattedWo = woData.map((w, idx) => ({
          id: w.id,
          noWo: w.no_ticket || w.no_wo || `WO-${String(w.id || idx).slice(0, 6)}`,
          fasilitas: w.inventaris?.nama_barang || w.fasilitas || 'Fasilitas Sekolah',
          dimintaOleh: w.pelapor || w.diminta_oleh || 'Warga Sekolah',
          prioritas: w.prioritas || 'Sedang',
          status: (w.status || 'diproses').toLowerCase(),
          deskripsi: w.deskripsi_kerusakan || w.deskripsi || '-',
          biaya: Number(w.biaya || 0),
          tglPermintaan: w.created_at ? w.created_at.slice(0, 10) : (w.tgl_permintaan || new Date().toISOString().slice(0, 10)),
          fotoBefore: w.foto_before || null,
          fotoAfter: w.foto_after || null,
          catatanStatus: w.deskripsi_penanganan || w.keterangan_penanganan || null,
          isMandiri: w.is_mandiri !== undefined ? Boolean(w.is_mandiri) : true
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
  }, [setAppData]);

  // 2. Realtime Listener
  useEffect(() => {
    fetchSarprasData();

    const channel = supabase
      .channel('realtime-pemeliharaan-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'pemeliharaan' },
        () => { fetchSarprasData(); }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchSarprasData]);

  // 3. Simpan Buat WO
  const handleSaveBuatWo = useCallback(async (woPayload) => {
    const timestamp = Date.now();
    const dateStr = woPayload.tanggal || new Date().toISOString().slice(0, 10);
    const mm = String(new Date(dateStr).getMonth() + 1).padStart(2, '0');
    const yy = String(new Date(dateStr).getFullYear()).slice(-2);
    const randomUnique = timestamp.toString().slice(-3);
    const noTicketStr = `WO-SRP/${mm}${yy}/${randomUnique}`;

    const newWOLocal = {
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
      pemeliharaan: [newWOLocal, ...(prev.pemeliharaan || [])]
    }));

    setShowBuatWoModal(false);

    try {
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

      const { data: insertedData, error } = await supabase
        .from('pemeliharaan')
        .insert([payloadSupabase])
        .select();

      if (error) {
        console.error('Error Supabase Insert:', error);
        setNotifModal({
          isOpen: true,
          message: `⚠️ Gagal simpan ke Supabase: ${error.message}`,
          type: 'error'
        });

      } else if (insertedData && insertedData.length > 0) {
        const realId = insertedData[0].id;
        setAppData(prev => ({
          ...prev,
          pemeliharaan: (prev.pemeliharaan || []).map(w =>
            w.id === newWOLocal.id ? { ...w, id: realId } : w
          )
        }));
        const aktivitasPayload = {
          jenis: 'sarpras',
          ikon: '🛠️',
          judul: 'Permintaan WO Baru',
          deskripsi: `${woPayload.fasilitas} - ${woPayload.deskripsi.substring(0, 50)}...`
        };
        await supabase.from('aktivitas').insert([aktivitasPayload]);        
        setNotifModal({
          isOpen: true,
          message: '✅ Work Order Berhasil Tersimpan!',
          type: 'success'
        });
      }
    } catch (err) {
      console.error('Network Error:', err);
      triggerToast('⚠️ Kendala Jaringan / Supabase Offline');
    }
  }, [setAppData, triggerToast]);

  // 4. Simpan Selesai WO
  const handleSaveSelesaiWo = useCallback(async (selesaiPayload) => {
    const dateStr = selesaiPayload.tglSelesai || new Date().toISOString().slice(0, 10);
    const biayaNum = parseFloat(selesaiPayload.biaya) || 0;

    const updatedData = {
      status: 'selesai',
      biaya: biayaNum,
      tglSelesai: dateStr,
      catatanStatus: selesaiPayload.catatan || null,
      fotoAfter: selesaiPayload.fotoAfter || null
    };

    setAppData(prev => {
      const pemeliharaanList = prev.pemeliharaan || [];
      const targetIndex = pemeliharaanList.findIndex(w => w.id === selesaiPayload.woId);
      if (targetIndex !== -1) {
        const newList = [...pemeliharaanList];
        newList[targetIndex] = { ...newList[targetIndex], ...updatedData };
        return { ...prev, pemeliharaan: newList };
      }
      return prev;
    });

    setSelectedWoForSelesai(null);
    setNotifModal({
      isOpen: true,
      message: '🟢 Work Order Berhasil Ditandai Selesai!',
      type: 'success'
    });

    try {
      const { error } = await supabase
        .from('pemeliharaan')
        .update({
          status: 'selesai',
          tgl_selesai: dateStr,
          biaya: biayaNum,
          deskripsi_penanganan: selesaiPayload.catatan || null,
          foto_after: selesaiPayload.fotoAfter || null
        })
        .eq('id', selesaiPayload.woId);

      if (error) {
        console.error('❌ Gagal update Supabase:', error);
        setNotifModal({
          isOpen: true,
          message: '⚠️ WO selesai di UI, tapi gagal sync ke database.',
          type: 'error'
        });

      } else {
        if (biayaNum > 0) {
          const { data: kasOpsData } = await supabase
            .from('kas')
            .select('id')
            .eq('kode_kas', 'KAS-OPS')
            .single();

          if (kasOpsData) {
            const { error: mutasiError } = await supabase
              .from('mutasi_kas')
              .insert([{
                tanggal: dateStr,
                kas_id: kasOpsData.id,
                jenis_mutasi: 'KELUAR',
                jumlah: biayaNum,
                keterangan: `Biaya Pemeliharaan: ${selesaiPayload.namaFasilitas || 'Sarpras'}`,
                referensi_id: selesaiPayload.woId
              }]);

            if (mutasiError) console.error('Gagal mencatat mutasi kas:', mutasiError);
          }
        }

        const aktivitasPayload = {
          jenis: 'sarpras',
          ikon: '✅',
          judul: 'Work Order Selesai',
          deskripsi: `${selesaiPayload.namaFasilitas || 'Sarpras'} - Selesai dengan biaya Rp ${biayaNum.toLocaleString('id-ID')}`
        };
        await supabase.from('aktivitas').insert([aktivitasPayload]);
        
        fetchSarprasData();
        if (typeof fetchRealtimeTransactions === 'function') {
          await fetchRealtimeTransactions();
        }
      }
    } catch (err) {
      console.warn('Sync Supabase Warning:', err);
    }
  }, [setAppData, triggerToast, fetchSarprasData, fetchRealtimeTransactions]);

  // 5. Simpan Status Custom (Ditunda/Dibatalkan)
  const handleSaveStatusCustomWo = useCallback(async ({ woId, statusTarget, tglUpdate, alasan }) => {
    setAppData(prev => ({
      ...prev,
      pemeliharaan: (prev.pemeliharaan || []).map(w =>
        w.id === woId ? { ...w, status: statusTarget, catatanStatus: alasan, tglUpdate: tglUpdate } : w
      )
    }));

    setSelectedWoForStatusCustom(null);
    setNotifModal({
      isOpen: true,
      message: '⚠️ WO selesai di UI, tapi gagal sync ke database.',
      type: 'error'
    });

    try {
      await supabase
        .from('pemeliharaan')
        .update({
          status: statusTarget,
          deskripsi_penanganan: alasan,
          tgl_selesai: statusTarget === 'dibatalkan' ? tglUpdate : null
        })
        .eq('id', woId);
    } catch (err) {
      console.warn('Sync Supabase Warning:', err);
    }

    const aktivitasPayload = {
      jenis: 'sarpras',
      ikon: statusTarget === 'ditunda' ? '🟡' : '🔴',
      judul: `WO ${statusTarget === 'ditunda' ? 'Ditunda' : 'Dibatalkan'}`,
      deskripsi: `${wo.fasilitas} - Alasan: ${alasan}`
    };
    await supabase.from('aktivitas').insert([aktivitasPayload]);

  }, [setAppData, triggerToast]);

  return (
    <div className="space-y-4 relative min-h-[500px]">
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
              className={`px-3 py-1.5 ${activeTheme?.button || 'bg-blue-600 text-white'} font-bold text-xs rounded-xl shadow flex items-center gap-1 transition-colors`}
            >
              <Icons.Plus size={14} /> Permintaan WO
            </button>
          )}
        </div>
      </div>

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

      {sarprasSubTab === 'aktif' && (
        <div className="space-y-3">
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
              filteredWoList.map((wo, idx) => (
                <div key={wo.id || `wo-${idx}`} className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 space-y-3">
                  <div className="flex justify-between items-start border-b pb-2">
                    <div className="flex-1 min-w-0 pr-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="font-bold text-xs text-slate-800">{wo.fasilitas}</h4>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-extrabold uppercase ${
                          wo.prioritas === 'Tinggi' ? 'bg-rose-100 text-rose-800' :
                          wo.prioritas === 'Sedang' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {wo.prioritas}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase ${
                          wo.status === 'selesai' ? 'bg-emerald-100 text-emerald-800' :
                          wo.status === 'ditunda' ? 'bg-amber-100 text-amber-800' :
                          wo.status === 'dibatalkan' ? 'bg-rose-100 text-rose-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {wo.status === 'selesai' ? 'SELESAI' : wo.status.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 font-medium">
                        {wo.noWo} • Diminta oleh: <strong className="font-bold text-slate-700">{wo.dimintaOleh}</strong>
                      </p>
                    </div>
                  </div>

                  <div className="bg-slate-50 p-1.5 rounded-xl border border-slate-200/60">
                    <p className="text-[11px] text-slate-700 italic text-center leading-relaxed">
                      "{wo.deskripsi}"
                    </p>
                  </div>

                  {/* Foto Before & After */}
                  <div className="flex flex-row items-center gap-2 w-full">
                    <div className="flex-1 bg-slate-50 rounded-xl border border-slate-200 overflow-hidden relative h-20 w-full flex items-center justify-center">
                      {wo.fotoBefore ? (
                        <>
                          <img src={wo.fotoBefore} alt="Foto Sebelum" className="w-full h-full object-cover" />
                          <span className="absolute bottom-1 left-1 bg-black/60 text-white text-[8px] px-1.5 py-0.5 rounded-full font-extrabold tracking-wide">
                            BEFORE
                          </span>
                        </>
                      ) : (
                        <span className="text-[9px] text-slate-400 italic">Tidak ada foto</span>
                      )}
                    </div>

                    <div className="flex-1 bg-slate-50 rounded-xl border border-slate-200 overflow-hidden relative h-20 w-full flex items-center justify-center">
                      {wo.status === 'selesai' ? (
                        wo.fotoAfter ? (
                          <>
                            <img src={wo.fotoAfter} alt="Foto Sesudah" className="w-full h-full object-cover" />
                            <span className="absolute bottom-1 left-1 bg-emerald-700/80 text-white text-[8px] px-1.5 py-0.5 rounded-full font-extrabold tracking-wide">
                              AFTER
                            </span>
                          </>
                        ) : (
                          <span className="text-[9px] text-slate-400 italic">Belum ada foto</span>
                        )
                      ) : (
                        <span className="text-[9px] text-slate-400 italic">- Belum selesai -</span>
                      )}
                    </div>
                  </div>

                  {wo.status === 'selesai' && (
                    <div className="pt-1.5 border-t border-slate-100 space-y-2">
                      {wo.catatanStatus && (
                        <div className="text-[10px] text-slate-600 bg-emerald-50/50 p-2 rounded-lg border border-emerald-100 italic text-center">
                          "{wo.catatanStatus}"
                        </div>
                      )}
                      <div className="flex justify-between items-center pt-1 border-t border-slate-200/60 text-[11px] font-bold">
                        <span className="text-blue-700 flex items-center gap-1">
                          <span>💪</span> {wo.isMandiri ? 'Swakelola Sarpras' : 'Teknisi Luar'}
                        </span>
                        <span className="text-slate-900">
                          Rp {wo.biaya > 0 ? wo.biaya.toLocaleString('id-ID') : '0'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Tombol Aksi Admin */}
                  {role === 'admin' && wo.status !== 'selesai' && wo.status !== 'dibatalkan' && (
                    <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-1.5">
                      <button
                        onClick={() => setSelectedWoForSelesai(wo)}
                        className="py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-[10px] rounded-xl shadow transition-colors col-span-1"
                      >
                        🟢 Selesai
                      </button>
                      <button
                        onClick={() => setSelectedWoForStatusCustom({ wo, statusTarget: 'ditunda' })}
                        className="py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] rounded-xl shadow transition-colors col-span-1"
                      >
                        🟡 Ditunda (BOS)
                      </button>
                      <button
                        onClick={() => setSelectedWoForStatusCustom({ wo, statusTarget: 'dibatalkan' })}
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

      {/* Subtab Rekap */}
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

                {sarprasCards.map((card, idx) => {
                  const woList = card.woList || [];
                  const totalBiaya = woList.reduce((s, w) => s + (w.biaya || 0), 0);
                  const countSelesai = woList.filter(w => w.status === 'selesai').length;
                  const countProses = woList.filter(w => w.status === 'diproses').length;

                  return (
                    <div
                      key={card.id || `card-${idx}`}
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
                        <span className={`px-2.5 py-1 ${activeTheme?.badge || 'bg-slate-100 text-slate-700'} rounded-full text-[10px] font-extrabold shrink-0`}>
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
                          <span className="text-[10px] text-slate-500 block">{woList.length} Permintaan</span>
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
                    onClick={() => handleShareWhatsApp(selectedSarprasReportCard.title, `Total Permintaan: ${(selectedSarprasReportCard.woList || []).length} WO\nTotal Biaya Sarpras: Rp ${(selectedSarprasReportCard.woList || []).reduce((s,w)=>s+(w.biaya||0),0).toLocaleString('id-ID')}`)}
                    className="p-1.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold flex items-center gap-1 text-[11px]"
                    title="Salin Ringkasan WA"
                  >
                    <Icons.Share2 size={15} /> <span>WA</span>
                  </button>

                  <button
                    onClick={() => printOfficialPdf(selectedSarprasReportCard, appData, 'sarpras')}
                    className={`p-1.5 ${activeTheme?.button || 'bg-blue-600 text-white'} rounded-xl font-bold flex items-center gap-1 text-[11px] shadow`}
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
                  Daftar Layanan Pemeliharaan ({(selectedSarprasReportCard.woList || []).length} Pekerjaan):
                </p>

                {(selectedSarprasReportCard.woList || []).length > 0 ? (
                  selectedSarprasReportCard.woList.map((wo, idx) => (
                    <div key={wo.id || `wo-detail-${idx}`} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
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
          triggerToast={triggerToast}
        />
      )}

      {/* Modal Update Status Custom WO */}
      {selectedWoForStatusCustom && (
        <ModalUpdateStatusWO
          wo={selectedWoForStatusCustom.wo}
          statusTarget={selectedWoForStatusCustom.statusTarget}
          onClose={() => setSelectedWoForStatusCustom(null)}
          onSave={handleSaveStatusCustomWo}
          triggerToast={triggerToast}
        />
      )}
    </div>
  );
}

// -------------------------------------------------------------
// SUB-KOMPONEN MODAL SARPRAS (VERSI LENGKAP)
// -------------------------------------------------------------

// 💡 1. Modal Buat WO (LENGKAP)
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
      fotoBefore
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

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase block">
              📷 Foto Kondisi Kerusakan (Opsional)
            </label>
            <input
              type="file"
              accept="image/*"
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

// 💡 2. Modal Selesai WO (LENGKAP)
function ModalSelesaiWO({ wo, onClose, onSave, activeTheme, triggerToast }) {
  const [biaya, setBiaya] = useState('');
  const [catatan, setCatatan] = useState('');
  const [tglSelesai, setTglSelesai] = useState(new Date().toISOString().slice(0, 10));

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
      fotoAfter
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

          <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 uppercase block">
              📸 Foto Hasil Perbaikan (Opsional)
            </label>
            <input
              type="file"
              accept="image/*"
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

// 💡 3. Modal Update Status WO (LENGKAP)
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