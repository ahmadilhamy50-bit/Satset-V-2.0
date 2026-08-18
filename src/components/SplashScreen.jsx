import React from 'react';

export default function SplashScreen() {
  return (
    <div className="fixed inset-0 z-[9999] bg-white/80 backdrop-blur-[1px] flex items-center justify-center">
      <div className="flex gap-2">
        <div className="w-3 h-3 bg-emerald-600 rounded-full animate-bounce [animation-delay:-0.3s]" />
        <div className="w-3 h-3 bg-emerald-600 rounded-full animate-bounce [animation-delay:-0.15s]" />
        <div className="w-3 h-3 bg-emerald-600 rounded-full animate-bounce" />
      </div>
    </div>
  );
}