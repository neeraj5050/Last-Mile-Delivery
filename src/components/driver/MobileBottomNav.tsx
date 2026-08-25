'use client';

import React from 'react';
import { ListOrdered, MapPin, MessageSquare, User, Radio, Flame } from 'lucide-react';

export type DriverTab = 'MANIFEST' | 'MAP' | 'DISPATCH_CHAT' | 'PROFILE';

interface MobileBottomNavProps {
  activeTab: DriverTab;
  onChangeTab: (tab: DriverTab) => void;
  pendingCount: number;
}

export default function MobileBottomNav({
  activeTab,
  onChangeTab,
  pendingCount,
}: MobileBottomNavProps) {
  const tabs: { id: DriverTab; label: string; icon: any; badge?: number }[] = [
    { id: 'MANIFEST', label: 'Manifest', icon: ListOrdered, badge: pendingCount },
    { id: 'MAP', label: 'Route Map', icon: MapPin },
    { id: 'DISPATCH_CHAT', label: 'Dispatcher', icon: MessageSquare },
    { id: 'PROFILE', label: 'Earnings', icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-950/95 backdrop-blur-lg border-t border-slate-800/80 px-2 py-1.5 flex items-center justify-around max-w-md mx-auto shadow-2xl">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`flex-1 py-1.5 px-1 flex flex-col items-center justify-center gap-1 rounded-2xl transition-all relative ${
              isActive
                ? 'text-emerald-400 bg-emerald-500/10'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <div className="relative">
              <Icon className={`w-5 h-5 ${isActive ? 'scale-110' : ''} transition-transform`} />
              {typeof tab.badge === 'number' && tab.badge > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-emerald-500 text-slate-950 text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                  {tab.badge}
                </span>
              )}
            </div>
            <span className={`text-[10px] font-semibold ${isActive ? 'text-emerald-300' : ''}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}
