'use client';

import React, { useState } from 'react';
import { Smartphone, Download, Share, PlusSquare, CheckCircle2, ArrowRight } from 'lucide-react';

export default function InstallPwaBanner() {
  const [showModal, setShowModal] = useState<boolean>(false);

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 hover:from-emerald-500/30 hover:to-cyan-500/30 text-emerald-300 border border-emerald-500/40 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shadow-sm"
      >
        <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
        <span>Install Phone App</span>
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel w-full max-w-md rounded-3xl border border-slate-700 p-6 space-y-5 shadow-2xl animate-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center text-xl shadow-lg">
                  🛵
                </div>
                <div>
                  <h3 className="font-bold text-white text-base">Install Mappls Driver PWA</h3>
                  <p className="text-xs text-slate-400">Native Phone App on Android & iPhone</p>
                </div>
              </div>
              <button
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>

            {/* Android Instructions */}
            <div className="bg-slate-900/90 rounded-2xl p-3.5 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                <span>🤖 Android (Chrome / Edge / Samsung Internet)</span>
              </div>
              <p className="text-xs text-slate-300">
                1. Tap the browser menu (<strong>⋮</strong>) or the "Install" button below.<br />
                2. Select <strong>"Install App"</strong> or <strong>"Add to Home screen"</strong>.<br />
                3. The app icon will appear directly on your home screen!
              </p>
            </div>

            {/* iOS Instructions */}
            <div className="bg-slate-900/90 rounded-2xl p-3.5 border border-slate-800 space-y-2">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs">
                <span>🍎 iPhone & iPad (Safari)</span>
              </div>
              <p className="text-xs text-slate-300">
                1. Open in <strong>Safari</strong>.<br />
                2. Tap the <strong>Share button (<Share className="w-3 h-3 inline" />)</strong> at the bottom of Safari.<br />
                3. Scroll down and tap <strong>"Add to Home Screen" (<PlusSquare className="w-3 h-3 inline" />)</strong>.
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800">
              <span className="text-[11px] text-slate-400 font-mono">PWA Standalone v1.0</span>
              <button
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md transition-all"
              >
                Got It!
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
