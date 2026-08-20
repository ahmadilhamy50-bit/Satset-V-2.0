// ============================================================
// 📁 helpers/pdfGenerator.js
// 📝 DESKRIPSI: Helper untuk cetak/unduh laporan PDF
// ============================================================

export const printOfficialPdf = (reportCard, appData, tipeLaporan = 'keuangan') => {
  const printWin = window.open('', '_blank', 'width=850,height=900');
  if (!printWin) return alert('Mohon izinkan pop-up di browser untuk mengunduh PDF.');

  const isKeuangan = tipeLaporan === 'keuangan';
  const isSarpras = tipeLaporan === 'sarpras';
  const isInventaris = tipeLaporan === 'inventaris';
  const isPenghapusan = tipeLaporan === 'penghapusan';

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

  let totalBiayaSarpras = (reportCard?.woList || []).reduce((s, w) => s + (w.biaya || 0), 0);

  let totalAset = (reportCard?.itemList || []).length;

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
            margin: 15mm 25mm 15mm 25mm;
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
        <div class="kop-container">
          <h1>DINAS PENDIDIKAN KABUPATEN KOTABARU</h1>
          <h2>SMP NEGERI 3 PULAU LAUT TENGAH</h2>
          <p>Jl. Raya Tanjung Serdang KM. 19,5 Desa Pantai Baru Kec. Pulaulaut Tengah Kab. Kotabaru</p>
        </div>

        <div class="judul-container">
          <h3>${titleMap[tipeLaporan]}</h3>
          <p>${reportCard?.title || ''} — (${reportCard?.subtitle || ''})</p>
        </div>

        ${isPenghapusan ? `
          <div style="font-size: 8pt; margin-bottom: 12px; text-align: justify; line-height: 1.4;">
            Pada hari ini, <strong>${new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong>, 
            berdasarkan hasil pemeriksaan dan verifikasi fisik inventaris sekolah, kami yang bertanda tangan di bawah ini menyatakan bahwa barang/aset terlampir dalam kondisi 
            <strong>RUSAK BERAT / TIDAK EKONOMIS UNTUK DIPERBAIKI</strong> dan telah disetujui untuk diusulkan <strong>DIHAPUSKAN / DIMUSNAHKAN</strong> dari daftar inventaris aktif sekolah.
          </div>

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
          <div class="sec-head-ops" style="margin-bottom: 8px;">
            <span>BAGIAN 1: RINCIAN KAS OPERASIONAL</span>
          </div>
          
          <table>
            <thead>
              <tr>
                <th style="width: 25px;" class="text-center">No</th>
                <th style="width: 85px;">Kode TRX</th>
                <th>Uraian Transaksi</th>
                <th style="width: 80px;" class="text-right">Pemasukan</th>
                <th style="width: 80px;" class="text-right">Pengeluaran</th>
                <th style="width: 100px;" class="text-right">Saldo</th>
              </tr>
            </thead>
            <tbody>
              ${(reportCard?.trxListOps || []).length > 0 ? (() => {
                let currentSaldo = saldoAwalOps;
                let rows = '';
                
                // 1. Baris Saldo Awal
                rows += `
                  <tr style="font-weight: bold; background-color: #f8fafc;">
                    <td class="text-center"></td>
                    <td style="font-family: monospace; font-weight: 700;">Saldo Awal</td>
                    <td>Saldo Awal Periode</td>
                    <td class="text-right"></td>
                    <td class="text-right"></td>
                    <td class="text-right" style="font-weight: 700;">Rp ${currentSaldo.toLocaleString('id-ID')}</td>
                  </tr>
                `;

                // 2. Loop Transaksi
                reportCard.trxListOps.forEach((t, i) => {
                  const nominal = t.nominal || t.totalNominal || 0;
                  if (t.tipe === 'penerimaan') {
                    currentSaldo += nominal;
                  } else {
                    currentSaldo -= nominal;
                  }
                  rows += `
                    <tr>
                      <td class="text-center">${i + 1}</td>
                      <td class="font-mono">${t.no}</td>
                      <td>${t.ket}</td>
                      <td class="text-right" style="color:#047857; font-weight:700;">
                        ${t.tipe === 'penerimaan' ? nominal.toLocaleString('id-ID') : '-'}
                      </td>
                      <td class="text-right" style="color:#b91c1c; font-weight:700;">
                        ${t.tipe === 'pengeluaran' ? nominal.toLocaleString('id-ID') : '-'}
                      </td>
                      <td class="text-right" style="font-weight: 700;">Rp ${currentSaldo.toLocaleString('id-ID')}</td>
                    </tr>
                  `;
                });

                // 3. Baris Saldo Akhir (jika ada transaksi)
                rows += `
                  <tr style="background-color: #d1fae5; font-weight: bold;">
                    <td class="text-center"></td>
                    <td colspan="4" style="color: #065f46;">SALDO AKHIR PERIODE</td>
                    <td class="text-right" style="color: #065f46;">Rp ${currentSaldo.toLocaleString('id-ID')}</td>
                  </tr>
                `;
                return rows;
              })() : '<tr><td colSpan="6" class="text-center" style="font-style:italic; color:#94a3b8;">Tidak ada transaksi operasional pada periode ini.</td></tr>'}
            </tbody>
          </table>
          <div style="height: 18px;"></div>

          <div class="sec-head-infak" style="margin-bottom: 8px;">
            <span>BAGIAN 2: RINCIAN KAS INFAK</span>
          </div>
          
          <table>
            <thead>
              <tr>
                <th style="width: 25px;" class="text-center">No</th>
                <th style="width: 85px;">Kode TRX</th>
                <th>Uraian Transaksi</th>
                <th style="width: 80px;" class="text-right">Pemasukan</th>
                <th style="width: 80px;" class="text-right">Pengeluaran</th>
                <th style="width: 100px;" class="text-right">Saldo</th>
              </tr>
            </thead>
            <tbody>
              ${(reportCard?.trxListInfak || []).length > 0 ? (() => {
                let currentSaldo = saldoAwalInfak;
                let rows = '';
                
                // 1. Baris Saldo Awal
                rows += `
                  <tr style="font-weight: bold; background-color: #f8fafc;">
                    <td class="text-center"></td>
                    <td style="font-family: monospace; font-weight: 700;">Saldo Awal</td>
                    <td>Saldo Awal Periode</td>
                    <td class="text-right"></td>
                    <td class="text-right"></td>
                    <td class="text-right" style="font-weight: 700;">Rp ${currentSaldo.toLocaleString('id-ID')}</td>
                  </tr>
                `;

                // 2. Loop Transaksi
                reportCard.trxListInfak.forEach((t, i) => {
                  const nominal = t.nominal || t.totalNominal || 0;
                  if (t.tipe === 'penerimaan') {
                    currentSaldo += nominal;
                  } else {
                    currentSaldo -= nominal;
                  }
                  rows += `
                    <tr>
                      <td class="text-center">${i + 1}</td>
                      <td class="font-mono">${t.no}</td>
                      <td>${t.ket}</td>
                      <td class="text-right" style="color:#047857; font-weight:700;">
                        ${t.tipe === 'penerimaan' ? nominal.toLocaleString('id-ID') : '-'}
                      </td>
                      <td class="text-right" style="color:#b91c1c; font-weight:700;">
                        ${t.tipe === 'pengeluaran' ? nominal.toLocaleString('id-ID') : '-'}
                      </td>
                      <td class="text-right" style="font-weight: 700;">Rp ${currentSaldo.toLocaleString('id-ID')}</td>
                    </tr>
                  `;
                });

                // 3. Baris Saldo Akhir
                rows += `
                  <tr style="background-color: #d1fae5; font-weight: bold;">
                    <td class="text-center"></td>
                    <td colspan="4" style="color: #065f46;">SALDO AKHIR PERIODE</td>
                    <td class="text-right" style="color: #065f46;">Rp ${currentSaldo.toLocaleString('id-ID')}</td>
                  </tr>
                `;
                return rows;
              })() : '<tr><td colSpan="6" class="text-center" style="font-style:italic; color:#94a3b8;">Tidak ada transaksi infak pada periode ini.</td></tr>'}
            </tbody>
          </table>
          <div style="height: 14px;"></div>

          <div class="grand-total-box">
            <span>TOTAL SALDO AKHIR GABUNGAN (OPS + INFAK):</span>
            <span style="color:#34d399;">Rp ${totalSaldoGabungan.toLocaleString('id-ID')}</span>
          </div>
        ` : ''}

        ${isSarpras ? `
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