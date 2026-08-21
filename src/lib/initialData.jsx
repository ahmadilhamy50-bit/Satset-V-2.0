import React from 'react';

export const Icons = {
  Home: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
  ),
 Wallet: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-3" />
      <path d="M18 12a2 2 0 0 0 0 4h4v-4z" />
    </svg>
  ),
  Edit: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  ),
  // 💡 Icon Save (Disket/Simpan)
  Save: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
      <polyline points="17 21 17 13 7 13 7 21" />
      <polyline points="7 3 7 8 15 8" />
    </svg>
  ),
  Box: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>
  ),
  Wrench: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>
  ),
  Settings: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>
  ),
  Plus: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M5 12h14"/><path d="M12 5v14"/></svg>
  ),
  QrCode: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1a2 2 0 0 1 2 2v1"/></svg>
  ),
  Printer: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/></svg>
  ),
  FileText: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><line x1="10" y1="9" x2="8" y2="9"/></svg>
  ),
  Download: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
  ),
  Upload: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
  ),
  Search: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
  ),
  MoveRight: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M18 8L22 12L18 16"/><path d="M2 12H22"/></svg>
  ),
  History: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>
  ),
  Info: ({ size = 20, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
  ),
  Trash2: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
  ),
  UserCheck: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><polyline points="16 11 18 13 22 9"/></svg>
  ),
  Palette: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.92 0 1.7-.62 1.91-1.52a2 2 0 0 0-1.03-2.29c-.48-.25-.79-.76-.79-1.3 0-1.1.9-2 2-2h2.5c2.48 0 4.5-2.02 4.5-4.5C21.09 6.08 16.96 2 12 2z"/></svg>
  ),
  Database: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/></svg>
  ),
  Camera: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
  ),
  ChevronDown: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m6 9 6 6 6-6"/></svg>
  ),
  School: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m4 6 8-4 8 4v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><path d="M6 18h12"/><path d="M6 14h12"/><path d="M6 10h12"/><path d="M12 2v20"/></svg>
  ),
  Tag: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="M12 2H2v10l11.29 11.29a1 1 0 0 0 1.41 0l7.59-7.59a1 1 0 0 0 0-1.41L12 2z"/><circle cx="7" cy="7" r="1.5"/></svg>
  ),
  Share2: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
  ),
  ArrowLeft: ({ size = 18, className = "" }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
  ),
  Scan: (props) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={props.size || 24}
      height={props.size || 24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={props.strokeWidth || 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 7V5a2 2 0 0 1 2-2h2" />
      <path d="M17 3h2a2 2 0 0 1 2 2v2" />
      <path d="M21 17v2a2 2 0 0 1-2 2h-2" />
      <path d="M7 21H5a2 2 0 0 1-2-2v-2" />
      <line x1="7" y1="12" x2="17" y2="12" />
    </svg>
  ),
};

export const SATSET_BRAND = {
  namaAplikasi: 'SATSET',
  kepanjangan: 'Sistem Aset Sekolah Terpadu',
  tagline: 'Cepat, Tepat, Tercatat',
  deskripsiResmi: 'SATSET (Sistem Aset Sekolah Terpadu) adalah aplikasi berbasis web Progressive Web App (PWA) yang dirancang untuk membantu sekolah mengelola aset, inventaris, keuangan operasional, dan layanan sarana prasarana secara terintegrasi dalam satu platform.',
  logoSrc: 'Satset-512.png',
  versi: 'v2.8 PWA Build 2026'
};

export const themePresets = {
  emerald: {
    key: 'emerald',
    nama: 'Emerald School',
    header: 'bg-emerald-800 text-white',
    headerBadge: 'bg-amber-500 text-slate-950 font-extrabold',
    headerSub: 'text-emerald-200',
    card: 'bg-gradient-to-r from-teal-800 via-emerald-800 to-slate-900',
    button: 'bg-emerald-800 hover:bg-emerald-900 text-white',
    navActive: 'text-emerald-800',
    badge: 'bg-emerald-100 text-emerald-800',
    border: 'border-emerald-500'
  },
  peach: {
    key: 'peach',
    nama: 'Soft Peach & Rose',
    header: 'bg-rose-800 text-white',
    headerBadge: 'bg-amber-400 text-rose-950 font-extrabold',
    headerSub: 'text-rose-200',
    card: 'bg-gradient-to-r from-rose-800 to-amber-700',
    button: 'bg-rose-800 hover:bg-rose-900 text-white',
    navActive: 'text-rose-800',
    badge: 'bg-rose-100 text-rose-800',
    border: 'border-rose-500'
  },
  corporate: {
    key: 'corporate',
    nama: 'Classic Corporate',
    header: 'bg-slate-900 text-white',
    headerBadge: 'bg-emerald-500 text-slate-950 font-extrabold',
    headerSub: 'text-slate-300',
    card: 'bg-gradient-to-r from-slate-800 to-indigo-900',
    button: 'bg-slate-800 hover:bg-slate-900 text-white',
    navActive: 'text-slate-900',
    badge: 'bg-slate-100 text-slate-800',
    border: 'border-slate-500'
  },
  violet: {
    key: 'violet',
    nama: 'Royal Violet',
    header: 'bg-violet-900 text-white',
    headerBadge: 'bg-amber-400 text-violet-950 font-extrabold',
    headerSub: 'text-violet-200',
    card: 'bg-gradient-to-r from-violet-900 to-purple-800',
    button: 'bg-violet-800 hover:bg-violet-900 text-white',
    navActive: 'text-violet-900',
    badge: 'bg-purple-100 text-purple-800',
    border: 'border-violet-500'
  },
  pastel: {
    key: 'pastel',
    nama: 'Pastel Ceria 🎨',
    header: 'bg-sky-600 text-white',
    headerBadge: 'bg-pink-500 text-white font-extrabold',
    headerSub: 'text-sky-100',
    card: 'bg-gradient-to-r from-sky-500 via-indigo-400 to-pink-400 text-white',
    button: 'bg-sky-600 hover:bg-sky-700 text-white',
    navActive: 'text-sky-600',
    badge: 'bg-sky-100 text-sky-800',
    border: 'border-sky-400'
  }
};

export const generateOptionATrxCode = (tipe, kasType, dateStr, currentCount = 1) => {
  const d = dateStr ? new Date(dateStr) : new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  const typeCode = tipe === 'penerimaan' ? 'IN' : 'OUT';
  const kasCode = kasType === 'Kas Infak' || kasType === 'Infak' ? 'INF' : 'OPS';
  const seq = String(currentCount).padStart(3, '0');
  return `${typeCode}-${kasCode}/${mm}${yy}/${seq}`;
};

export const initialData = {
  pengaturan: {
    namaSekolah: 'SMPN 3 Pulau Laut Tengah',
    namaKepsek: 'Hj. Misbahul Aslamiyah, M. Pd',
    nipKepsek: '19810401 200604 2 024',
    namaPengelola: 'Ahmad Zaki Ilhamy, S. Pd.I',
    nipPengelola: '19861015 201001 1 005',
    rasioOpsPct: 30
  },
  requesterList: [
    { id: 'req-1', nama: 'Hj. Misbahul Aslamiyah, M. Pd', jabatan: 'Kepala Sekolah', kontak: '-' },
    { id: 'req-2', nama: 'Andan Nafarien', jabatan: 'Wk. Kesiswaan', kontak: '-' },
    { id: 'req-3', nama: 'Topan Atrendy, S. Pd', jabatan: 'Ketua KOMBEL', kontak: '-' },
    { id: 'req-4', nama: 'Sulaiman, S. Pd. I', jabatan: 'Guru/Penjaga Sekolah', kontak: '-' },
    { id: 'req-5', nama: 'H. M. Rizhan, S. Pd', jabatan: 'Kepala LAB', kontak: '08129876543' },
    { id: 'req-6', nama: 'Widya Nanada, S. Pd', jabatan: 'Guru PJOK/PJ UKS', kontak: '085211223344' },
    { id: 'req-7', nama: 'Tim Sarpras Sekolah', jabatan: 'Pengelola Sarpras', kontak: '-' },
    { id: 'req-8', nama: 'Wali Kelas 7A', jabatan: '-', kontak: '-' },
    { id: 'req-9', nama: 'Wali Kelas 7B', jabatan: '-', kontak: '-' },
    { id: 'req-10', nama: 'Wali Kelas 8A', jabatan: '-', kontak: '-' },
    { id: 'req-11', nama: 'Wali Kelas 8b', jabatan: '-', kontak: '-' },
    { id: 'req-12', nama: 'Wali Kelas 9A', jabatan: '-', kontak: '-' },
    { id: 'req-13', nama: 'Wali Kelas 9B', jabatan: '-', kontak: '-' }
    
  ],
  kategoriAsetList: [
    'Komputer & Jaringan',
    'Elektronik - Audio',
    'Elektronik - TV & Visual',
    'Meubelair / Mebel',
    'Alat Olahraga',
    'Alat Kesenian',
    'Alat Laboratorium',
    'Perkakas - Listrik',
    'Buku & Pustaka',
    'Sarpras Umum',
    'Penerangan',
    'Mesin'
  ],
  kas: {
    operasional: 12500000,
    infak: 4200000
  },
  lokasiList: [
    { id: 'lok-0', nama: 'Gudang / Lab Utama', pj: 'Sarpras' },
    { id: 'lok-1', nama: 'Lab Komputer 1', pj: 'Bpk. Hendra' },
    { id: 'lok-2', nama: 'Ruang Guru Utama', pj: 'Ibu Ratna' },
    { id: 'lok-3', nama: 'Wastafel Depan Kelas 8A', pj: 'Sarpras' },
    { id: 'lok-4', nama: 'Perpustakaan Sekolah', pj: 'Ibu Maya' },
    { id: 'lok-5', nama: 'Ruang Kepala Sekolah', pj: 'Kepala Sekolah' }
  ],
  inventaris: [
    { 
      id: 'inv-101', nama: 'Laptop Asus Vivobook 14', kategori: 'Elektronik / IT',
      kodeQr: 'INV-20260801-001', lokasi: 'Lab Komputer 1', kondisi: 'baik', 
      status: 'tersedia', tgl: '2026-08-01', hargaPerolehan: 7000000,
      supplier: 'Toko Utama Komputer', spesifikasi: 'Intel Core i5, RAM 8GB, SSD 512GB', fotoUnit: null
    },
    { 
      id: 'inv-102', nama: 'Laptop Asus Vivobook 14', kategori: 'Elektronik / IT',
      kodeQr: 'INV-20260801-002', lokasi: 'Lab Komputer 1', kondisi: 'baik', 
      status: 'tersedia', tgl: '2026-08-01', hargaPerolehan: 7000000,
      supplier: 'Toko Utama Komputer', spesifikasi: 'Intel Core i5, RAM 8GB, SSD 512GB', fotoUnit: null
    },
    { 
      id: 'inv-103', nama: 'TV Sharp 43 Inch LED', kategori: 'Elektronik / IT',
      kodeQr: 'INV-20260715-088', lokasi: 'Lab Komputer 1', kondisi: 'baik', 
      status: 'tersedia', tgl: '2026-07-15', hargaPerolehan: 4500000,
      supplier: 'Elektronik Jaya', spesifikasi: 'Smart TV 4K, Full HD HDMI', fotoUnit: null
    },
    { 
      id: 'inv-104', nama: 'Printer Epson L3210', kategori: 'Elektronik / IT',
      kodeQr: 'INV-20260610-012', lokasi: 'Ruang Guru Utama', kondisi: 'perbaikan', 
      status: 'dipakai', tgl: '2026-06-10', hargaPerolehan: 2800000,
      supplier: 'Sentra Printer', spesifikasi: 'All-in-One InkTank Printer', fotoUnit: null
    },
    { 
      id: 'inv-105', nama: 'Proyektor BenQ MX560', kategori: 'Elektronik / IT',
      kodeQr: 'INV-20260520-044', lokasi: 'Perpustakaan Sekolah', kondisi: 'rusak', 
      status: 'tersedia', tgl: '2026-05-20', hargaPerolehan: 5200000,
      supplier: 'CV Media Visual', spesifikasi: '4000 Lumens, XGA Display', fotoUnit: null
    }
  ],
  mutasiAsetHistory: [
    {
      id: 'mut-1', invId: 'inv-104', namaBarang: 'Printer Epson L3210',
      lokasiAsal: 'Lab Komputer 1', lokasiTujuan: 'Ruang Guru Utama',
      tgl: '2026-08-02', keterangan: 'Dipindahkan untuk kebutuhan cetak nilai semester'
    }
  ],
  pemeliharaan: [
    {
      id: 'wo-1', noWo: 'WO-SRP/0826/001', fasilitas: 'Wastafel Depan Kelas 8A', invId: null,
      dimintaOleh: 'Tim Sarpras Sekolah (Pengelola Sarpras)', prioritas: 'Sedang', isMandiri: true,
      deskripsi: 'Penggantian keran stop cock dan penambalan pipa PVC yang bocor.',
      fotoBefore: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&auto=format&fit=crop&q=60',
      fotoAfter: 'https://images.unsplash.com/photo-1585704032915-c3400ca199e7?w=400&auto=format&fit=crop&q=60',
      status: 'selesai', biaya: 45000, tglPermintaan: '2026-08-02', tglSelesai: '2026-08-03'
    },
    {
      id: 'wo-2', noWo: 'WO-SRP/0826/002', fasilitas: 'Printer Epson L3210', invId: 'inv-104',
      dimintaOleh: 'Ibu Ratna (Ruang Guru Utama)', prioritas: 'Tinggi', isMandiri: false,
      deskripsi: 'Pembersihan head print & penggantian roller penarik kertas.',
      fotoBefore: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=400&auto=format&fit=crop&q=60',
      fotoAfter: 'https://images.unsplash.com/photo-1612815154858-60aa4c59eaa6?w=400&auto=format&fit=crop&q=60',
      status: 'diproses', biaya: 150000, tglPermintaan: '2026-08-05', tglSelesai: null
    }
  ],
  transaksi: [
    { id: 'trx-1', no: 'IN-INF/0826/001', tipe: 'penerimaan', sumber: 'Infak', nominal: 500000, tgl: '2026-08-04', ket: 'Infak Tokoh Masyarakat & Komite Jumat', detailKas: 'Kas Infak 70% (350rb) | Ops 30% (150rb)', items: [], fotoNota: null },
    { id: 'trx-2', no: 'OUT-OPS/0826/001', tipe: 'pengeluaran', jenisPengeluaran: 'rutin', sumber: 'Kas Operasional', nominal: 45000, tgl: '2026-08-03', ket: 'Beli keran stop cock & lem pipa PVC (WO-SRP/0826/001)', detailKas: 'Kas Operasional', items: [{ namaBarang: 'Keran Stop Cock', qty: 1, hargaSatuan: 35000 }, { namaBarang: 'Lem Pipa PVC', qty: 1, hargaSatuan: 10000 }], fotoNota: null },
    { id: 'trx-3', no: 'IN-OPS/0826/001', tipe: 'penerimaan', sumber: 'BOS', nominal: 10000000, tgl: '2026-08-01', ket: 'Penerimaan Dana BOS Tahap II', detailKas: 'Kas Operasional 100%', items: [], fotoNota: null }
  ],
  aktivitasTerkini: [
    { id: 'akt-1', jenis: 'mutasi', ikon: '📦', judul: 'Pemindahan Printer Epson L3210', deskripsi: 'Dipindahkan dari Lab Komputer 1 ke Ruang Guru Utama', waktu: '2 jam lalu' },
    { id: 'akt-2', jenis: 'pemasukan', ikon: '📥', judul: 'Penerimaan Infak Tokoh Masyarakat', deskripsi: 'Pemasukan Kas Infak Rp 500.000 (Otomatis alokasi 70/30)', waktu: '5 jam lalu' },
    { id: 'akt-3', jenis: 'pemeliharaan', ikon: '✅', judul: 'Perbaikan Wastafel Kelas 8A Selesai', deskripsi: 'Penggantian keran stop cock dan penambalan pipa PVC', waktu: '1 hari lalu' }
  ]
};