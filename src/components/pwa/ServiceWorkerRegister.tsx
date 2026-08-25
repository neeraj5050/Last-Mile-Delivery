'use client';

import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, Download, Sparkles } from 'lucide-react';

export default function ServiceWorkerRegister() {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [showInstallPrompt, setShowInstallPrompt] = useState<boolean>(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. Set initial online status
    setIsOnline(navigator.onLine);

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // 2. Register Service Worker
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((registration) => {
            console.log('[PWA] Service Worker registered with scope:', registration.scope);
          })
          .catch((err) => {
            console.warn('[PWA] Service Worker registration failed:', err);
          });
      });
    }

    // 3. Listen for PWA BeforeInstallPrompt Event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      console.log('[PWA] User installed the app');
    }
    setDeferredPrompt(null);
    setShowInstallPrompt(false);
  };

  return (
    <>
      {/* Offline Alert Bar */}
      {!isOnline && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-slate-950 px-4 py-2 text-xs font-bold flex items-center justify-center gap-2 shadow-lg animate-bounce">
          <WifiOff className="w-4 h-4" />
          <span>You are currently Offline. Mappls Driver PWA is caching all delivery actions locally!</span>
        </div>
      )}

      {/* Floating 1-Tap PWA Install Trigger */}
      {showInstallPrompt && (
        <div className="fixed bottom-20 sm:bottom-6 right-4 z-50 animate-in slide-in-from-bottom-5">
          <div className="glass-panel-glow bg-slate-900/95 border border-emerald-500/50 p-4 rounded-2xl shadow-2xl flex items-center gap-3 max-w-sm">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-cyan-500 flex items-center justify-center text-lg shrink-0 shadow-md">
              📱
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-bold text-white">Install Mappls Driver App</h4>
              <p className="text-[11px] text-slate-300">Run as full-screen native mobile app with offline maps</p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleInstallClick}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3 py-1.5 rounded-lg shadow-md transition-all active:scale-95 flex items-center gap-1"
              >
                <Download className="w-3 h-3" />
                <span>Install</span>
              </button>
              <button
                onClick={() => setShowInstallPrompt(false)}
                className="text-slate-400 hover:text-white text-xs px-1.5 py-1"
              >
                ✕
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
