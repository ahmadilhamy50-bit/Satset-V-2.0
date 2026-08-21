// src/components/Inventaris/InventarisView.jsx
import React, { useState, useEffect } from 'react';
import { Icons } from '../../lib/initialData';
import { supabase } from '../../lib/supabaseClient.js';
import { compressImage } from '../../lib/utils.js';

export default function InventarisView({
  role,
  appData,
  activeTheme,
  printOfficialPdf,
  invSubTab,
  setInvSubTab,
  invSegment,
  setInvSegment,
  invViewMode,
  setInvViewMode,
  selectedInvReportCard,
  setSelectedInvReportCard,
  filterLokasi,
  setFilterLokasi,
  filterKondisi,
  setFilterKondisi,
  searchQuery,
  setSearchQuery,
  filteredInventaris = [],
  invCards = [],
  setSelectedDetailItem,
  setShowTambahAsetModal,
  setShowMutasiModal,
  setShowInvPdfModal,
  handleShareWhatsApp,
  triggerToast,
  fetchRealtimeTransactions,
  setNotifModal,
}) {
  // 💡 State untuk Batch Print
  const [isBatchPrintMode, setIsBatchPrintMode] = useState(false);
  const [selectedBatchItems, setSelectedBatchItems] = useState([]);

  // 💡 Fungsi Cetak Label Masal (Diletakkan di InventarisView agar bisa dipanggil tombol masal)
  const printBatchLabels = (items) => {
    if (!items || items.length === 0) return;

    const printWindow = window.open('', '_blank', 'width=800,height=600');
    if (!printWindow) return alert('Izinkan pop-up browser untuk mencetak label.');

    const namaSekolah = appData?.pengaturan?.namaSekolah || 'SMP NEGERI 3 PULAU LAUT TENGAH';

    let labelsHTML = '';
    items.forEach((item, index) => {
      const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(item.kodeQr || item.kode_barang)}`;
      labelsHTML += `
        <div class="label-item">
          <div class="label-header">
            <span class="school-name">${namaSekolah}</span>
            <span class="tag-badge">INVENTARIS</span>
          </div>
          <div class="label-body">
            <div class="qr-section">
              <img src="${qrImageUrl}" class="qr-img" />
              <span class="code-badge">${item.kodeQr || item.kode_barang}</span>
            </div>
            <div class="info-section">
              <span class="sumber-dana-title">SUMBER DANA :</span>
              <div class="sumber-dana-badge">[ ${item.sumberDana || 'SWAKELOLA'} ]</div>
              <div class="asset-nama">${item.nama}</div>
              <div class="info-row"><span class="info-label">Kategori</span>: <span class="info-value">${item.kategori}</span></div>
              <div class="info-row"><span class="info-label">Lokasi</span>: <span class="info-value">📍 ${item.lokasi}</span></div>
              <div class="info-row"><span class="info-label">Tahun</span>: <span class="info-value">${item.tahun || '-'}</span></div>
            </div>
          </div>
          <div class="label-footer">ASET RESMI SEKOLAH • DILARANG MENCOPOT/MEMINDAHKAN LABEL TANPA IZIN</div>
        </div>
        ${index < items.length - 1 ? '<div class="page-break"></div>' : ''}
      `;
    });

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cetak Label Masal - ${items.length} Aset</title>
          <style>
            @page { size: 85.6mm 53.9mm; margin: 0; }
            * { box-sizing: border-box; }
            body { 
              font-family: 'Segoe UI', Arial, sans-serif; 
              margin: 0; padding: 0; background-color: #ffffff;
              -webkit-print-color-adjust: exact; print-color-adjust: exact;
            }
            .label-item {
              width: 85.6mm; height: 53.9mm; padding: 3.5mm 4.5mm;
              border: 1.5pt solid #0f172a; border-radius: 3mm;
              display: flex; flex-direction: column; justify-content: space-between; 
              background: #ffffff; margin: 0 auto;
            }
            .page-break { page-break-after: always; height: 0; }
            .label-header {
              border-bottom: 1pt solid #cbd5e1; padding-bottom: 1.5mm;
              display: flex; justify-content: space-between; align-items: center;
            }
            .school-name { font-size: 8.5pt; font-weight: 900; color: #0f172a; text-transform: uppercase; }
            .tag-badge { font-size: 5.5pt; font-weight: 800; background: #047857; color: #ffffff; padding: 1pt 4pt; border-radius: 2pt; text-transform: uppercase; }
            .label-body { display: flex; gap: 3.5mm; align-items: center; margin-top: 1.5mm; margin-bottom: 1.5mm; }
            .qr-section { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
            .qr-img { width: 25mm; height: 25mm; object-fit: contain; }
            .code-badge { font-family: monospace; font-size: 6.5pt; font-weight: 800; background: #f1f5f9; color: #0f172a; padding: 1pt 3pt; border-radius: 2pt; margin-top: 1.5mm; }
            .info-section { flex: 1; display: flex; flex-direction: column; gap: 1mm; overflow: hidden; }
            .sumber-dana-title { font-size: 7.5pt; font-weight: 800; color: #64748b; text-transform: uppercase; }
            .sumber-dana-badge { font-size: 12pt; font-weight: 900; color: #0f172a; border-bottom: 1pt solid #e2e8f0; padding-bottom: 1mm; margin-bottom: 1mm; }
            .asset-nama { font-size: 9pt; font-weight: 700; color: #334155; line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
            .info-row { font-size: 7.5pt; color: #334155; display: flex; align-items: center; gap: 2pt; }
            .info-label { font-weight: 600; color: #64748b; width: 14mm; }
            .info-value { font-weight: 600; color: #0f172a; }
            .label-footer { border-top: 0.5pt dashed #cbd5e1; padding-top: 1mm; font-size: 5pt; color: #94a3b8; text-align: center; font-weight: 600; text-transform: uppercase; }
          </style>
        </head>
        <body>
          ${labelsHTML}
          <script>
            window.print();
            setTimeout(() => window.close(), 500);
          </script>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    if (typeof triggerToast === 'function') triggerToast(`🖨️ Mencetak ${items.length} label aset...`);
  };

  return (
    <div className="space-y-4 relative min-h-[500px]">
      <div className="flex justify-between items-center print:hidden">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">Manajemen Inventaris</h2>
          <p className="text-xs text-slate-500">Pemantauan, Katalog, Mutasi & Rekap</p>
        </div>
        {role === 'admin' && (
          <button 
            onClick={() => setShowTambahAsetModal(true)}
            className={`px-3 py-1.5 ${activeTheme?.button || 'bg-blue-600 text-white'} font-bold text-xs rounded-xl shadow flex items-center gap-1`}
          >
            <Icons.Plus size={14} /> Registrasi Aset
          </button>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="grid grid-cols-4 gap-1 bg-slate-200 p-1 rounded-xl text-[10px] font-bold print:hidden">
        <button
          onClick={() => setInvSubTab('daftar')}
          className={`py-2 rounded-lg transition-all ${invSubTab === 'daftar' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
        >
          📦 Daftar
        </button>
        <button
          onClick={() => setInvSubTab('katalog')}
          className={`py-2 rounded-lg transition-all ${invSubTab === 'katalog' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
        >
          📊 Katalog
        </button>
        <button
          onClick={() => setInvSubTab('mutasi')}
          className={`py-2 rounded-lg transition-all ${invSubTab === 'mutasi' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
        >
          🔄 Mutasi
        </button>
        <button
          onClick={() => {
            setInvSubTab('rekap');
            setInvViewMode('master');
            setSelectedInvReportCard(null);
          }}
          className={`py-2 rounded-lg transition-all ${invSubTab === 'rekap' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
        >
          📄 Rekap
        </button>
      </div>

      {/* SUBTAB 1: DAFTAR */}
      {invSubTab === 'daftar' && (
        <div className="space-y-3 pb-12">
          {/* Tombol Batch Print */}
          <div className="flex gap-2 items-center mb-2">
            {!isBatchPrintMode ? (
              <button
                onClick={() => setIsBatchPrintMode(true)}
                className="px-3 py-1.5 bg-slate-700 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow"
              >
                🖨️ Cetak Label Masal
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    if (selectedBatchItems.length === 0) {
                      if (typeof triggerToast === 'function') triggerToast('⚠️ Pilih minimal satu aset untuk dicetak.');
                      else alert('Pilih minimal satu aset.');
                      return;
                    }
                    printBatchLabels(selectedBatchItems);
                    setIsBatchPrintMode(false);
                    setSelectedBatchItems([]);
                  }}
                  className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow"
                >
                  🖨️ Cetak {selectedBatchItems.length} Label
                </button>
                <button
                  onClick={() => {
                    setIsBatchPrintMode(false);
                    setSelectedBatchItems([]);
                  }}
                  className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl"
                >
                  Batal
                </button>
              </>
            )}
          </div>

          <div className="bg-white p-3 rounded-2xl border border-slate-200 space-y-2">
            <div className="relative">
              <Icons.Search size={16} className="absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                placeholder="Cari nama barang atau Kode QR..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border rounded-xl text-xs text-slate-800 font-medium"
              />
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-0.5">Filter Lokasi</label>
                <select
                  value={filterLokasi}
                  onChange={(e) => setFilterLokasi(e.target.value)}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-semibold text-slate-800"
                >
                  <option value="semua">Semua Ruangan</option>
                  {(appData?.lokasiList || []).map(lok => (
                    <option key={lok.id} value={lok.nama_lokasi || lok.nama}>{lok.nama_lokasi || lok.nama}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-0.5">Filter Kondisi</label>
                <select
                  value={filterKondisi}
                  onChange={(e) => setFilterKondisi(e.target.value)}
                  className="w-full p-2 bg-slate-50 border rounded-xl font-semibold text-slate-800"
                >
                  <option value="semua">Semua Kondisi</option>
                  <option value="baik">🟢 Baik</option>
                  <option value="perbaikan">🟡 Rusak Ringan</option>
                  <option value="rusak">🔴 Rusak Berat</option>
                </select>
              </div>
            </div>
          </div>

          <div className="space-y-2.5">
            {filteredInventaris.map((item) => (
              <div key={item.id} className="flex items-center gap-3 w-full">
                {/* CHECKBOX */}
                {isBatchPrintMode && (
                  <input
                    type="checkbox"
                    checked={selectedBatchItems.some(i => i.id === item.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedBatchItems(prev => [...prev, item]);
                      } else {
                        setSelectedBatchItems(prev => prev.filter(i => i.id !== item.id));
                      }
                    }}
                    className="w-5 h-5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 shrink-0 cursor-pointer"
                  />
                )}

                {/* KARTU ASET */}
                <div 
                  onClick={() => {
                    if (isBatchPrintMode) {
                      const exists = selectedBatchItems.some(i => i.id === item.id);
                      if (exists) setSelectedBatchItems(prev => prev.filter(i => i.id !== item.id));
                      else setSelectedBatchItems(prev => [...prev, item]);
                    } else {
                      setSelectedDetailItem(item);
                    }
                  }}
                  className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-400 transition-colors cursor-pointer space-y-2 flex-1 min-w-0"
                >
                  <div className="flex justify-between items-start gap-2">
                    <div className="flex gap-2.5 items-center min-w-0">
                      {item.fotoUnit ? (
                        <img src={item.fotoUnit} alt={item.nama} className="w-11 h-11 object-cover rounded-xl border border-slate-200 shrink-0" />
                      ) : (
                        <div className="w-11 h-11 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                          <Icons.Box size={22} />
                        </div>
                      )}
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-slate-800 truncate">{item.nama}</h4>
                        <p className="text-[11px] text-slate-500 truncate">📍 {item.lokasi}</p>
                      </div>
                    </div>
                    {getKondisiBadge(item.kondisi)}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex justify-between items-center text-[11px]">
                    <span className="font-mono text-slate-600 bg-slate-100 px-2 py-0.5 rounded">{item.kodeQr}</span>
                    <span className="font-bold text-slate-700">
                      {isBatchPrintMode ? (selectedBatchItems.some(i => i.id === item.id) ? '✅ Terpilih' : '⚪ Pilih') : 'Detail & Riwayat →'}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: KATALOG */}
      {invSubTab === 'katalog' && (
        <div className="space-y-3">
          <div className={`${activeTheme?.card || 'bg-slate-800'} text-white p-4 rounded-2xl shadow space-y-1`}>
            <span className="text-[10px] opacity-90 font-medium uppercase">Estimasi Valuasi Aset Sekolah</span>
            <p className="text-xl font-extrabold">
              Rp {(appData?.inventaris || []).reduce((sum, item) => sum + (item.hargaPerolehan || item.harga || 0), 0).toLocaleString('id-ID')}
            </p>
            <p className="text-[10px] opacity-90">{(appData?.inventaris || []).length} Total Unit Fisik Terdaftar</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Katalog Jenis Barang</h3>
            <div className="space-y-2">
              {Array.from(new Set((appData?.inventaris || []).map(i => i.nama))).map((namaBarang, idx) => {
                const itemsOfBarang = (appData?.inventaris || []).filter(i => i.nama === namaBarang);
                const totalValuasi = itemsOfBarang.reduce((s, i) => s + (i.hargaPerolehan || i.harga || 0), 0);

                return (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                    <div>
                      <h4 className="font-bold text-slate-800">{namaBarang}</h4>
                      <p className="text-[10px] text-slate-500">{itemsOfBarang.length} Unit Terdaftar</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-800 block">Rp {totalValuasi.toLocaleString('id-ID')}</span>
                      <span className={`text-[9px] ${activeTheme?.badge || 'bg-slate-100'} px-1.5 py-0.5 rounded font-bold`}>Active Catalog</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 3: MUTASI */}
      {invSubTab === 'mutasi' && (
        <div className="space-y-3">
          {role === 'admin' && (
            <button
              onClick={() => setShowMutasiModal(true)}
              className="w-full py-3 bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-2"
            >
              <Icons.MoveRight size={16} /> Catat Perpindahan / Mutasi Lokasi Barang
            </button>
          )}

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Log Riwayat Perpindahan Lokasi</h3>
            <div className="space-y-2.5">
              {(appData?.mutasiAsetHistory || []).map((mut) => (
                <div key={mut.id} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
                  <div className="flex justify-between items-center font-bold text-slate-800">
                    <span>{mut.namaBarang}</span>
                    <span className="text-[10px] text-slate-500 font-normal">{mut.tgl}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-600 bg-white p-2 rounded border border-slate-100 font-medium">
                    <span className="text-slate-500">{mut.lokasiAsal}</span>
                    <Icons.MoveRight size={14} className="text-blue-600 shrink-0" />
                    <span className="text-blue-700 font-bold">{mut.lokasiTujuan}</span>
                  </div>
                  <p className="text-[10px] text-slate-500 italic">"{mut.keterangan}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: REKAP INVENTARIS */}
      {invSubTab === 'rekap' && (
        <div className="space-y-4">
          {invViewMode === 'master' && (
            <div className="space-y-4">
              <div className="grid grid-cols-4 gap-1 bg-slate-200 p-1 rounded-xl text-[10px] font-bold">
                <button
                  onClick={() => setInvSegment('semesteran')}
                  className={`py-2 rounded-lg transition-all ${invSegment === 'semesteran' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  🏫 Semesteran
                </button>
                <button
                  onClick={() => setInvSegment('tahunan')}
                  className={`py-2 rounded-lg transition-all ${invSegment === 'tahunan' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  📅 Tahunan
                </button>
                <button
                  onClick={() => setInvSegment('kir')}
                  className={`py-2 rounded-lg transition-all ${invSegment === 'kir' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-600'}`}
                >
                  📍 Ruangan (KIR)
                </button>
                <button
                  onClick={() => setInvSegment('penghapusan')}
                  className={`py-2 rounded-lg transition-all ${invSegment === 'penghapusan' ? 'bg-rose-700 text-white shadow-sm' : 'text-slate-600'}`}
                >
                  🗑️ Penghapusan
                </button>
              </div>

              {invSegment === 'penghapusan' ? (
                <div className="space-y-3">
                  <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-2xl flex justify-between items-center gap-2">
                    <div>
                      <h4 className="font-extrabold text-xs text-rose-900">Riwayat Penghapusan Aset</h4>
                      <p className="text-[10px] text-rose-700">Daftar aset yang telah diusulkan/ditandai dihapuskan</p>
                    </div>
                    <button
                      onClick={() => {
                        const itemsHapus = (appData?.inventaris || []).filter(i => (i.kondisi || '').toLowerCase().includes('dihapus'));
                        printOfficialPdf({ title: 'Berita Acara Penghapusan Aset', itemList: itemsHapus }, appData, 'penghapusan');
                      }}
                      className="px-3 py-2 bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1 shrink-0"
                    >
                      🖨️ Cetak Berita Acara
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(appData?.inventaris || []).filter(i => (i.kondisi || '').toLowerCase().includes('dihapus')).length > 0 ? (
                      (appData?.inventaris || []).filter(i => (i.kondisi || '').toLowerCase().includes('dihapus')).map((item) => (
                        <div key={item.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex justify-between items-center text-xs">
                          <div>
                            <span className="font-mono text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">{item.kodeQr}</span>
                            <h4 className="font-bold text-slate-800 mt-1">{item.nama}</h4>
                            <p className="text-[10px] text-slate-500">📍 Lokasi Terakhir: {item.lokasi}</p>
                          </div>
                          <div className="text-right">
                            <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded text-[9px] font-extrabold block w-fit ml-auto mb-1 uppercase">
                              DIHAPUSKAN
                            </span>
                            <span className="font-bold text-slate-700 text-[11px]">
                              Rp {(item.hargaPerolehan || item.harga || 0).toLocaleString('id-ID')}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-1">
                        <span className="text-2xl block">🗑️</span>
                        <p className="text-xs font-bold">Belum ada aset yang diusulkan untuk dihapuskan.</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-[10px] font-bold text-slate-500 uppercase">
                    Pilih Kartu Periode / KIR Untuk Buka Rincian Aset & Unduh PDF:
                  </p>

                  {(invCards || []).map((card) => {
                    const totalVal = card.itemList.reduce((s, i) => s + (i.hargaPerolehan || i.harga || 0), 0);
                    const countBaik = card.itemList.filter(i => (i.kondisi || '').toLowerCase().includes('baik')).length;
                    const countRusak = card.itemList.filter(i => (i.kondisi || '').toLowerCase().includes('rusak') || (i.kondisi || '').toLowerCase().includes('perbaikan')).length;

                    return (
                      <div
                        key={card.id}
                        onClick={() => {
                          setSelectedInvReportCard(card);
                          setInvViewMode('detail');
                        }}
                        className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:border-emerald-500 transition-all cursor-pointer space-y-2 group"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <h4 className="font-extrabold text-xs text-slate-800 group-hover:text-emerald-700">{card.title}</h4>
                            <p className="text-[10px] text-slate-500">{card.subtitle}</p>
                          </div>
                          <span className={`px-2.5 py-1 ${activeTheme?.badge || 'bg-slate-100'} rounded-full text-[10px] font-extrabold shrink-0`}>
                            Lihat Aset →
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-[11px]">
                          <div className="p-2 bg-slate-50 rounded-xl">
                            <span className="text-[9px] text-slate-500 font-bold block">Status Kondisi</span>
                            <span className="font-bold text-emerald-700 block">🟢 {countBaik} Baik</span>
                            <span className="font-bold text-rose-700 block text-[10px]">⚠️ {countRusak} Perlu/Rusak</span>
                          </div>
                          <div className="p-2 bg-slate-50 rounded-xl text-right">
                            <span className="text-[9px] text-slate-500 font-bold block">Total Valuasi Aset</span>
                            <span className="font-extrabold text-slate-900 text-xs">Rp {totalVal.toLocaleString('id-ID')}</span>
                            <span className="text-[10px] text-slate-500 block">{card.itemList.length} Unit Fisik</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {invViewMode === 'detail' && selectedInvReportCard && (
            <div className="space-y-4">
              <div className="sticky top-16 z-30 bg-slate-900 text-white p-2.5 rounded-2xl shadow-xl flex items-center justify-between gap-2 text-xs print:hidden">
                <button
                  onClick={() => {
                    setInvViewMode('master');
                    setSelectedInvReportCard(null);
                  }}
                  className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold flex items-center gap-1 shrink-0 text-[11px]"
                >
                  <Icons.ArrowLeft size={16} /> Kembali
                </button>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    onClick={() => handleShareWhatsApp(selectedInvReportCard.title, `Total Unit Aset: ${selectedInvReportCard.itemList.length} Unit\nTotal Valuasi Aset: Rp ${selectedInvReportCard.itemList.reduce((s,i)=>s+(i.hargaPerolehan||i.harga||0),0).toLocaleString('id-ID')}`)}
                    className="p-1.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold flex items-center gap-1 text-[11px]"
                    title="Salin Ringkasan WA"
                  >
                    <Icons.Share2 size={15} /> <span>WA</span>
                  </button>

                  <button
                    onClick={() => printOfficialPdf(selectedInvReportCard, appData, 'inventaris')}
                    className="p-1.5 bg-emerald-600 hover:bg-emerald-700 rounded-xl font-bold flex items-center gap-1 text-[11px]"
                  >
                    🖨️ Cetak PDF
                  </button>
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Periode/Ruangan Terpilih:</span>
                <h3 className="text-sm font-extrabold text-slate-800">{selectedInvReportCard.title}</h3>
                <p className="text-[11px] text-slate-500">{selectedInvReportCard.subtitle}</p>
              </div>

              <div className="space-y-3">
                <p className="text-[10px] font-bold text-slate-500 uppercase">
                  Daftar Aset Terdaftar ({selectedInvReportCard.itemList.length} Unit):
                </p>

                {selectedInvReportCard.itemList.length > 0 ? (
                  selectedInvReportCard.itemList.map((item) => (
                    <div key={item.id} className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                      <div className="flex justify-between items-start gap-2">
                        <div className="flex gap-2.5 items-center">
                          {item.fotoUnit ? (
                            <img src={item.fotoUnit} alt={item.nama} className="w-12 h-12 object-cover rounded-xl border border-slate-200 shrink-0" />
                          ) : (
                            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400 shrink-0">
                              <Icons.Box size={24} />
                            </div>
                          )}
                          <div>
                            <span className="font-mono text-[9px] font-bold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded block w-fit mb-0.5">
                              {item.kodeQr}
                            </span>
                            <h4 className="font-bold text-xs text-slate-800 leading-snug">{item.nama}</h4>
                            <p className="text-[10px] text-slate-500">📍 {item.lokasi}</p>
                          </div>
                        </div>
                        {getKondisiBadge(item.kondisi)}
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-500 pt-2 border-t border-slate-100">
                        <span>Sumber: <strong>{item.sumberDana || 'BOS/APBD'}</strong></span>
                        <span className="font-extrabold text-slate-800">
                          Valuasi: Rp {(item.hargaPerolehan || item.harga || 0).toLocaleString('id-ID')}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 text-slate-400 space-y-1">
                    <span className="text-2xl block">📦</span>
                    <p className="text-xs font-bold">Tidak ada aset terdaftar pada filter ini.</p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FAB (+) for Inventaris */}
      {(role === 'admin' || role === 'bendahara') && invSubTab === 'daftar' && (
        <button
          onClick={() => setShowTambahAsetModal(true)}
          className={`fixed sm:absolute bottom-24 right-4 z-40 w-12 h-12 ${activeTheme?.button || 'bg-blue-600 text-white'} rounded-full shadow-2xl flex items-center justify-center transition-transform active:scale-95 border-2 border-white print:hidden`}
          title="Tambah Direct Aset"
        >
          <Icons.Plus size={24} />
        </button>
      )}
    </div>
  );
}

// Helper badge kondisi
const getKondisiBadge = (kondisiRaw) => {
  const k = (kondisiRaw || '').toLowerCase();

  if (k.includes('baik')) {
    return (
      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-md text-[9px] font-extrabold uppercase shrink-0">
        🟢 BAIK
      </span>
    );
  }
  if (k.includes('ringan') || k.includes('perbaikan')) {
    return (
      <span className="px-2 py-0.5 bg-amber-100 text-amber-900 border border-amber-300 rounded-md text-[9px] font-extrabold uppercase shrink-0 shadow-sm">
        🟡 RUSAK RINGAN
      </span>
    );
  }
  if (k.includes('berat') || k.includes('rusak')) {
    return (
      <span className="px-2 py-0.5 bg-rose-100 text-rose-800 rounded-md text-[9px] font-extrabold uppercase shrink-0">
        🔴 RUSAK BERAT
      </span>
    );
  }
  if (k.includes('dihapus')) {
    return (
      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 line-through rounded-md text-[9px] font-extrabold uppercase shrink-0">
        ⚪ DIHAPUSKAN
      </span>
    );
  }
  return (
    <span className="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md text-[9px] font-extrabold uppercase shrink-0">
      {kondisiRaw}
    </span>
  );
};
// 💡 ModalDetailAset - Detail aset dengan QR
function ModalDetailAset({ item, onClose, activeTheme, appData, setAppData, triggerToast, fetchRealtimeTransactions, setNotifModal }) {
  if (!item) return null;

  const [isEditing, setIsEditing] = useState(false);
  const [historyList, setHistoryList] = useState([]);

  // State form edit
  const [kondisi, setKondisi] = useState(item.kondisi || 'baik');
  const [lokasiId, setLokasiId] = useState(item.lokasiId || '');
  const [tahunEdit, setTahunEdit] = useState(item.tahun || '');
  const [sumberDanaEdit, setSumberDanaEdit] = useState(item.sumberDana || '');
  const [catatan, setCatatan] = useState('');

  // State koreksi (kondisional)
  const [isMasterDataChanged, setIsMasterDataChanged] = useState(false);
  const [alasanKoreksi, setAlasanKoreksi] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // State untuk menambahkan/mengubah foto di edit
  const [fotoBarangEdit, setFotoBarangEdit] = useState(item.fotoBarang || null);
  const [isCompressingFotoEdit, setIsCompressingFotoEdit] = useState(false);

  const handleFotoBarangEditChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsCompressingFotoEdit(true);
    try {
      const compressed = await compressImage(file);
      setFotoBarangEdit(compressed);
      triggerToast('📷 Foto aset berhasil dikompresi!');
    } catch {
      triggerToast('❌ Gagal mengompresi foto.');
    } finally {
      setIsCompressingFotoEdit(false);
    }
  };

  useEffect(() => {
    async function fetchHistory() {
      if (!item || !item.id) return;

      const { data, error } = await supabase
        .from('inventaris_history')
        .select('*')
        .eq('inventaris_id', item.id)
        .order('tgl_perubahan', { ascending: false });

      if (error) {
        console.error('❌ Error fetch history:', error.message);
      } else {
        setHistoryList(data || []);
      }
    }
    fetchHistory();
  }, [item]);

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(item.kodeQr || item.kode_barang)}`;
  const namaSekolah = appData?.pengaturan?.namaSekolah || 'SMP NEGERI 3 PULAU LAUT TENGAH';

  // Handler untuk memantau perubahan master data
  const handleTahunChange = (val) => {
    setTahunEdit(val);
    setIsMasterDataChanged(val !== item.tahun || sumberDanaEdit !== item.sumberDana);
  };

  const handleSumberDanaChange = (val) => {
    setSumberDanaEdit(val);
    setIsMasterDataChanged(tahunEdit !== item.tahun || val !== item.sumberDana);
  };

  const handleUpdateAset = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const timestampSekarang = new Date().toISOString();

    try {
      const selectedLok = (appData?.lokasiList || []).find(l => l.id === lokasiId);
      let kondisiDb = 'Baik';
      if (kondisi === 'rusak' || kondisi === 'rusak berat') kondisiDb = 'Rusak Berat';
      else if (kondisi === 'perbaikan' || kondisi === 'rusak ringan') kondisiDb = 'Rusak Ringan';
      else if (kondisi === 'dihapuskan') kondisiDb = 'Dihapuskan';

      // 1. UPDATE TABEL INVENTARIS (Semua sekaligus)
      const { error } = await supabase
        .from('inventaris')
        .update({
          kondisi: kondisiDb,
          lokasi_id: lokasiId || item.lokasiId,
          tahun_pengadaan: parseInt(tahunEdit) || item.tahun,
          sumber_dana: sumberDanaEdit || item.sumberDana,
          foto_barang: fotoBarangEdit || null
        })
        .eq('id', item.id);

      if (error) throw error;

      // 2. Jurnal Koreksi (Hanya Jika Ada Perubahan Master & Alasan Diisi)
      if (isMasterDataChanged && alasanKoreksi.trim()) {
        let catatanKoreksi = `Koreksi data master. Alasan: ${alasanKoreksi}`;
        
        if (tahunEdit !== item.tahun) {
          catatanKoreksi += ` | Tahun: ${item.tahun} → ${tahunEdit}`;
        }
        if (sumberDanaEdit !== item.sumberDana) {
          catatanKoreksi += ` | Sumber Dana: ${item.sumberDana} → ${sumberDanaEdit}`;
        }

        const { error: historyError } = await supabase
          .from('inventaris_history')
          .insert([{
            inventaris_id: item.id,
            tgl_perubahan: new Date().toISOString().split('T')[0],
            kondisi_sebelum: item.kondisi,
            kondisi_sesudah: kondisi.toLowerCase(),
            lokasi_sebelum: item.lokasiId,
            lokasi_sesudah: lokasiId || item.lokasiId,
            catatan: catatanKoreksi
          }]);
        if (historyError) throw historyError;
      }

      // 3. LOG AKTIVITAS
      const aktivitasPayload = {
        jenis: 'inventaris',
        ikon: '📦',
        judul: 'Kondisi Aset Diperbarui',
        deskripsi: `${item.nama} → ${kondisiDb} (${catatan || 'Update manual'})`,
        waktu: timestampSekarang,
        created_at: timestampSekarang,
      };
      await supabase.from('aktivitas').insert([aktivitasPayload]);

      // 4. FETCH ULANG DATA
      const { data: freshData, error: fetchError } = await supabase
        .from('inventaris')
        .select('*, lokasi(nama_lokasi)')
        .eq('id', item.id)
        .single();

      if (fetchError) throw fetchError;

      if (freshData) {
        const formattedAsset = {
          id: freshData.id,
          kodeQr: freshData.kode_barang,
          nama: freshData.nama_barang,
          kategori: freshData.kategori,
          lokasi: freshData.lokasi?.nama_lokasi || 'Tanpa Lokasi',
          lokasiId: freshData.lokasi_id,
          kondisi: freshData.kondisi.toLowerCase(),
          tahun: freshData.tahun_pengadaan,
          harga: Number(freshData.harga_perolehan || 0),
          sumberDana: freshData.sumber_dana,
          fotoBarang: freshData.foto_barang || null, // ⚠️ TAMBAHKAN INI
          foto: freshData.qr_code_url || null
        };

        if (typeof setAppData === 'function') {
          setAppData(prev => ({
            ...prev,
            inventaris: (prev.inventaris || []).map(inv => 
              inv.id === item.id ? formattedAsset : inv
            )
          }));
        }

        if (typeof fetchRealtimeTransactions === 'function') {
          await fetchRealtimeTransactions();
        }

        onClose();
      }

      setNotifModal({
        isOpen: true,
        message: 'Status & Kondisi Aset Berhasil Diperbarui!',
        type: 'success'
      });

    } catch (err) {
      console.error('Error Update Aset:', err);
      if (typeof triggerToast === 'function') {
        triggerToast(`⚠️ Gagal memperbarui aset: ${err.message || 'Cek koneksi'}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleHapusAsetResmi = async () => {
    if (!window.confirm(`Apakah Anda yakin ingin mengusulkan penghapusan aset "${item.nama}"? Aset akan ditandai sebagai 'DIHAPUSKAN'.`)) return;

    setIsSubmitting(true);
    try {
      const { error } = await supabase
        .from('inventaris')
        .update({ kondisi: 'Dihapuskan' })
        .eq('id', item.id);

      if (error) throw error;

      if (typeof setAppData === 'function') {
        setAppData(prev => ({
          ...prev,
          inventaris: (prev.inventaris || []).map(inv => 
            inv.id === item.id ? { ...inv, kondisi: 'dihapuskan' } : inv
          )
        }));
      }

      if (typeof triggerToast === 'function') triggerToast('🗑️ Aset Berhasil Ditandai Dihapuskan!');
      onClose();
    } catch (err) {
      console.error('Error Hapus Aset:', err);
      if (typeof triggerToast === 'function') triggerToast('❌ Gagal mengusulkan penghapusan aset.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintSingleLabel = () => {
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
            .sumber-dana-title { font-size: 7.5pt; font-weight: 800; color: #64748b; text-transform: uppercase; }
            .sumber-dana-badge {
              font-size: 12pt; font-weight: 900; color: #0f172a;
              border-bottom: 1pt solid #e2e8f0; padding-bottom: 1mm; margin-bottom: 1mm; letter-spacing: 0.3pt;
            }
            .asset-nama {
              font-size: 9pt; font-weight: 700; color: #334155;
              line-height: 1.15; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
            }
            .info-row { font-size: 7.5pt; color: #334155; display: flex; align-items: center; gap: 2pt; }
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
                <div class="sumber-dana-badge">[ ${item.sumberDana || 'SWAKELOLA'} ]</div>
                <div class="asset-nama" title="${item.nama}">${item.nama}</div>
                <div class="info-row"><span class="info-label">Kategori</span>: <span class="info-value">${item.kategori}</span></div>
                <div class="info-row"><span class="info-label">Lokasi</span>: <span class="info-value">📍 ${item.lokasi}</span></div>
                <div class="info-row"><span class="info-label">Tahun</span>: <span class="info-value">${item.tahun || '-'}</span></div>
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
            {isEditing ? '✏️ Edit Data Aset' : 'Detail & Label QR Aset'}
          </h3>

          <button onClick={onClose} className="text-slate-400 font-bold text-sm">✕</button>
        </div>

        {!isEditing ? (
          // ============================================
          // MODE DETAIL (READ ONLY)
          // ============================================
          <div className="space-y-3 text-xs">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex items-center justify-center gap-4">
              {/* Foto Fisik Aset */}
              <div className="w-32 h-32 bg-slate-100 rounded-xl border border-slate-200 overflow-hidden flex items-center justify-center">
                {item.fotoBarang ? (
                  <img src={item.fotoBarang} alt="Foto Aset" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-[10px] text-slate-400 text-center">📦<br/>Tidak ada foto</span>
                )}
              </div>
              {/* QR Code */}
              <div className="w-32 h-32 bg-white p-2 rounded-xl shadow-sm border border-slate-200">
                <img src={qrImageUrl} alt={`QR ${item.kodeQr}`} className="w-full h-full object-contain" />
              </div>
            </div>

            <div className="text-center">
              <span className="font-mono text-xs font-black text-slate-800 bg-slate-200 px-2.5 py-1 rounded-lg block w-fit mx-auto">
                {item.kodeQr || item.kode_barang}
              </span>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 space-y-0.5">
              <h4 className="font-bold text-xs text-slate-800">{item.nama}</h4>
              <p className="text-[11px] text-slate-500 font-medium">Kategori: {item.kategori}</p>
            </div>

            {/* Grid Info (Read Only) */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Tahun Pengadaan</span>
                <p className="font-bold text-slate-700">{item.tahun || '-'}</p>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Sumber Dana</span>
                <p className="font-bold text-slate-700">{item.sumberDana || 'Tidak Diketahui'}</p>
              </div>
            </div>

            {/* Riwayat Perubahan */}
            <div className="mt-4 border-t border-slate-200 pt-3">
              <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                📜 Riwayat Perubahan
              </h4>
              {historyList.length > 0 ? (
                <div className="space-y-2 max-h-32 overflow-y-auto pr-1">
                  {historyList.map((h) => (
                    <div key={h.id} className="p-2 bg-slate-50 rounded-lg border border-slate-100 text-[10px]">
                      <div className="flex justify-between items-start gap-2">
                        <span className="font-mono text-slate-500">{h.tgl_perubahan}</span>
                        <span className="font-bold text-slate-800 text-right">
                          {h.kondisi_sebelum || '-'} <span className="text-slate-400">→</span> {h.kondisi_sesudah || '-'}
                        </span>
                      </div>
                      <p className="text-slate-500 mt-1 italic">"{h.catatan || 'Tidak ada catatan'}"</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-[10px] text-slate-400 italic text-center py-2">
                  Belum ada riwayat perubahan untuk aset ini.
                </p>
              )}
            </div>

            {/* Grid Info Lanjutan */}
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Lokasi Penempatan</span>
                <p className="font-bold text-slate-700">📍 {item.lokasi}</p>
              </div>
              <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100">
                <span className="text-[9px] text-slate-400 font-bold block uppercase">Kondisi Aset</span>
                <p className="font-bold text-slate-700">{item.kondisi}</p>
              </div>
            </div>

            {/* Tombol Aksi */}
            <div className="space-y-2 pt-1">
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1"
                >
                  <span>✏️</span> Edit
                </button>
                <button
                  onClick={handlePrintSingleLabel}
                  className="py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl shadow flex items-center justify-center gap-1"
                >
                  <span>🖨️</span> Cetak Stiker
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleHapusAsetResmi}
                  disabled={isSubmitting}
                  className="py-2.5 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-1"
                >
                  <span>🗑️</span> Usulkan Hapus
                </button>
                <button
                  onClick={onClose}
                  className={`py-2.5 ${activeTheme?.button || 'bg-blue-600 text-white'} font-bold text-xs rounded-xl shadow`}
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>  
        ) : (
          // ============================================
          // MODE EDIT (Form Lengkap)
          // ============================================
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
                {(appData?.lokasiList || []).map((lok) => (
                  <option key={lok.id} value={lok.id}>{lok.nama_lokasi}</option>
                ))}
              </select>
            </div>

            {/* Grid Tahun & Sumber Dana */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Tahun Pengadaan</label>
                <input
                  type="number"
                  value={tahunEdit}
                  onChange={(e) => handleTahunChange(e.target.value)}
                  className="w-full p-2 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Sumber Dana</label>
                <select
                  value={sumberDanaEdit}
                  onChange={(e) => handleSumberDanaChange(e.target.value)}
                  className="w-full p-2 bg-slate-50 border rounded-xl text-xs font-bold text-slate-800"
                >
                  <option value="BOS-APBN">🏫 Dana BOS</option>
                  <option value="APBD KABUPATEN">🏛️ APBD Kabupaten / Daerah</option>
                  <option value="APBD PROVINSI">🏛️ APBD Provinsi</option>
                  <option value="DANA APBN">🎁 DAK / Revit</option>
                  <option value="INFAK / SWAKELOLA">🕌 Infak / Swakelola Sekolah</option>
                </select>
              </div>
            </div>

            {/* Alasan Koreksi (Kondisional) */}
            {isMasterDataChanged && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-2xl space-y-1">
                <label className="text-[10px] font-bold text-rose-700 uppercase block mb-1">
                  ⚠️ Alasan Koreksi Data Master (Wajib)
                </label>
                <textarea
                  rows="2"
                  placeholder="Contoh: Salah input tahun pengadaan. Seharusnya 2025."
                  value={alasanKoreksi}
                  onChange={(e) => setAlasanKoreksi(e.target.value)}
                  className="w-full p-2 bg-white border border-rose-200 rounded-xl text-xs text-slate-800"
                />
              </div>
            )}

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

            {/* Input Foto Dari Edit Modal */}
            <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase block">
                📷 Foto Fisik Aset (Opsional)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFotoBarangEditChange}
                disabled={isCompressingFotoEdit}
                className="w-full text-[10px] text-slate-600 file:mr-2 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[10px] file:font-bold file:bg-slate-800 file:text-white hover:file:bg-slate-900"
              />
              {isCompressingFotoEdit && <p className="text-[9px] text-amber-600 font-bold animate-pulse">Mengompresi foto...</p>}
              {fotoBarangEdit && (
                <div className="mt-1 relative w-20 h-20 rounded-lg overflow-hidden border border-slate-300">
                  <img src={fotoBarangEdit} alt="Preview Foto Aset" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setFotoBarangEdit(null)}
                    className="absolute top-0.5 right-0.5 bg-rose-600 text-white w-4 h-4 rounded-full text-[9px] flex items-center justify-center font-bold"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            {/* Tombol Batal & Simpan */}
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
                className={`py-2.5 ${activeTheme?.button || 'bg-blue-600 text-white'} font-bold text-xs rounded-xl shadow ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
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
export { ModalDetailAset };