import type { Metadata, Viewport } from 'next';
import 'leaflet/dist/leaflet.css';
import './globals.css';
import Link from 'next/link';
import { Navigation, MapPin, ShieldAlert, Cpu, Sparkles, Smartphone, BarChart3, Radio } from 'lucide-react';
import ServiceWorkerRegister from '@/components/pwa/ServiceWorkerRegister';
import InstallPwaBanner from '@/components/pwa/InstallPwaBanner';

export const metadata: Metadata = {
  title: 'Mappls Smart Last-Mile Route Optimizer & Driver PWA',
  description: 'Production-grade last-mile logistics routing & address risk remediation platform powered by MapMyIndia (Mappls) APIs and 2-Opt TSP optimization.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'Mappls Rider',
  },
  icons: {
    icon: '/icons/icon.svg',
    apple: '/icons/icon.svg',
  },
};

export const viewport: Viewport = {
  themeColor: '#090d16',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Mappls Rider" />
      </head>
      <body className="bg-[#090d16] text-slate-100 min-h-screen flex flex-col antialiased selection:bg-emerald-500 selection:text-white pb-safe">
        {/* Service Worker and Offline Alert Engine */}
        <ServiceWorkerRegister />

        {/* Top Announcement / Hackathon Banner */}
        <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-cyan-950 border-b border-emerald-500/20 px-4 py-1.5 text-xs text-center flex items-center justify-center gap-2 text-emerald-300">
          <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-spin" />
          <span className="font-medium">Powered by Mappls (MapMyIndia) Advanced Maps & 2-Opt TSP Optimization Engine</span>
          <span className="hidden md:inline text-slate-500">|</span>
          <span className="hidden md:inline text-slate-400">PWA Mobile App Ready</span>
        </div>

        {/* Global Navigation Header */}
        <header className="sticky top-0 z-50 bg-[#090d16]/90 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                <Navigation className="w-5 h-5 text-white transform -rotate-45" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-base md:text-lg tracking-tight bg-gradient-to-r from-white via-slate-100 to-emerald-400 bg-clip-text text-transparent">
                    Mappls RouteOptimizer
                  </span>
                  <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                    PWA PRO
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 flex items-center gap-1">
                  <span>Smart Last-Mile Logistics</span>
                  <span className="text-emerald-500">•</span>
                  <span className="text-slate-500">Address Risk Engine</span>
                </p>
              </div>
            </Link>

            {/* Navigation Tabs & PWA Install Button */}
            <nav className="flex items-center gap-1 md:gap-2">
              <Link
                href="/"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium text-slate-200 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                <Cpu className="w-4 h-4 text-emerald-400" />
                <span className="hidden sm:inline">Dispatcher</span> Dashboard
              </Link>
              <Link
                href="/driver"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/60 transition-colors"
              >
                <Smartphone className="w-4 h-4 text-cyan-400" />
                <span>Driver App</span>
              </Link>
              <Link
                href="/pitch"
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs md:text-sm font-medium bg-gradient-to-r from-emerald-500/20 to-teal-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition-colors shadow-sm"
              >
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                <span className="font-semibold">Pitch Deck & ROI</span>
              </Link>
              <div className="pl-1">
                <InstallPwaBanner />
              </div>
            </nav>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 lg:p-6 flex flex-col">
          {children}
        </main>

        {/* Footer */}
        <footer className="border-t border-slate-800/80 bg-[#070a12] py-4 px-4 text-center text-xs text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
            <div>
              <span>© 2026 Mappls Smart Last-Mile Route Optimizer. Built for High-Density Indian Metro Logistics.</span>
            </div>
            <div className="flex items-center gap-4 text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span>PWA Service Worker: Active</span>
              </span>
              <span>•</span>
              <span>Offline Cache Ready</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
