import React from 'react';
import { SATSET_BRAND } from '../lib/initialData.jsx';

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[9999] white-800 flex flex-col items-center justify-center">
      
      {/* Logo Aplikasi */}
      <div className="w-24 h-24 bg-white/10 p-2 rounded-3xl border border-white/20 shadow-2xl mb-4 animate-pulse">
        <img 
          src={SATSET_BRAND.logoSrc} 
          alt="Logo SATSET" 
          className="w-full h-full object-contain" 
        />
      </div>

      {/* Nama Aplikasi */}
      <h1 className="text-white font-extrabold text-3xl tracking-tight">
        {SATSET_BRAND.namaAplikasi}
      </h1>

      {/* Tagline */}
      <p className="text-emerald-200/80 text-[10px] font-bold tracking-wider mt-1 uppercase">
        {SATSET_BRAND.tagline}
      </p>

      {/* Indikator Loading */}
      <div className="mt-6 flex gap-1.5">
        <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce [animation-delay:-0.3s]" />
        <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce [animation-delay:-0.15s]" />
        <div className="w-2.5 h-2.5 bg-white rounded-full animate-bounce" />
      </div>
      
    </div>
  );
}