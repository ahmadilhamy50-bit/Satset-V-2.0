// src/components/Inventaris/InventarisView.jsx
import React from 'react';
import { Icons } from '../../lib/initialData';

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
  filteredInventaris,
  invCards,
  setSelectedDetailItem,
  setShowTambahAsetModal,
  setShowMutasiModal,
  setShowInvPdfModal,
  handleShareWhatsApp
}) {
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
            className={`px-3 py-1.5 ${activeTheme.button} font-bold text-xs rounded-xl shadow flex items-center gap-1`}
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
                  {(appData.lokasiList || []).map(lok => (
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
              <div 
                key={item.id} 
                onClick={() => setSelectedDetailItem(item)}
                className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm hover:border-slate-400 transition-colors cursor-pointer space-y-2"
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
                  <span className="font-bold text-slate-700">Detail & Riwayat →</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: KATALOG */}
      {invSubTab === 'katalog' && (
        <div className="space-y-3">
          <div className={`${activeTheme.card} text-white p-4 rounded-2xl shadow space-y-1`}>
            <span className="text-[10px] opacity-90 font-medium uppercase">Estimasi Valuasi Aset Sekolah</span>
            <p className="text-xl font-extrabold">
              Rp {(appData.inventaris || []).reduce((sum, item) => sum + (item.hargaPerolehan || item.harga || 0), 0).toLocaleString('id-ID')}
            </p>
            <p className="text-[10px] opacity-90">{(appData.inventaris || []).length} Total Unit Fisik Terdaftar</p>
          </div>

          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider">Katalog Jenis Barang</h3>
            <div className="space-y-2">
              {Array.from(new Set((appData.inventaris || []).map(i => i.nama))).map((namaBarang, idx) => {
                const itemsOfBarang = (appData.inventaris || []).filter(i => i.nama === namaBarang);
                const totalValuasi = itemsOfBarang.reduce((s, i) => s + (i.hargaPerolehan || i.harga || 0), 0);

                return (
                  <div key={idx} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center text-xs">
                    <div>
                      <h4 className="font-bold text-slate-800">{namaBarang}</h4>
                      <p className="text-[10px] text-slate-500">{itemsOfBarang.length} Unit Terdaftar</p>
                    </div>
                    <div className="text-right">
                      <span className="font-bold text-slate-800 block">Rp {totalValuasi.toLocaleString('id-ID')}</span>
                      <span className={`text-[9px] ${activeTheme.badge} px-1.5 py-0.5 rounded font-bold`}>Active Catalog</span>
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
              {(appData.mutasiAsetHistory || []).map((mut) => (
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
              {/* Filter Segmen Rekap */}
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
                /* TAMPILAN KHUSUS SEGMEN PENGHAPUSAN */
                <div className="space-y-3">
                  <div className="bg-rose-50 border border-rose-200 p-3.5 rounded-2xl flex justify-between items-center gap-2">
                    <div>
                      <h4 className="font-extrabold text-xs text-rose-900">Riwayat Penghapusan Aset</h4>
                      <p className="text-[10px] text-rose-700">Daftar aset yang telah diusulkan/ditandai dihapuskan</p>
                    </div>
                    <button
                      onClick={() => {
                        const itemsHapus = (appData.inventaris || []).filter(i => (i.kondisi || '').toLowerCase().includes('dihapus'));
                        printOfficialPdf({ title: 'Berita Acara Penghapusan Aset', itemList: itemsHapus }, appData, 'penghapusan');
                      }}
                      className="px-3 py-2 bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-1 shrink-0"
                    >
                      🖨️ Cetak Berita Acara
                    </button>
                  </div>

                  <div className="space-y-2">
                    {(appData.inventaris || []).filter(i => (i.kondisi || '').toLowerCase().includes('dihapus')).length > 0 ? (
                      (appData.inventaris || []).filter(i => (i.kondisi || '').toLowerCase().includes('dihapus')).map((item) => (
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
                /* TAMPILAN KARTU REKAP REGULER (SEMESTER/TAHUNAN/KIR) */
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
                          <span className={`px-2.5 py-1 ${activeTheme.badge} rounded-full text-[10px] font-extrabold shrink-0`}>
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
      {role === 'admin' && invSubTab === 'daftar' && (
        <button
          onClick={() => setShowTambahAsetModal(true)}
          className={`fixed sm:absolute bottom-24 right-4 z-40 w-12 h-12 ${activeTheme.button} rounded-full shadow-2xl flex items-center justify-center transition-transform active:scale-95 border-2 border-white print:hidden`}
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