import React from 'react';
import { Car, Compass, Gauge, Music2, Zap } from 'lucide-react';
import type { ScreenTab } from '../types/telemetry';

interface BottomDockProps {
  activeTab: ScreenTab;
  onChangeTab: (tab: ScreenTab) => void;
  isPlayingAudio: boolean;
  onOpenReverseCam: () => void;
}

const TABS: Array<{ id: ScreenTab; label: string; icon: React.FC<{ className?: string }> }> = [
  { id: 'cockpit', label: 'COCKPIT', icon: Gauge },
  { id: 'telemetry', label: '89CV DYNO', icon: Zap },
  { id: 'media', label: 'DAB+ / BT', icon: Music2 },
  { id: 'nav', label: 'RADAR GPS', icon: Compass },
  { id: 'car', label: '5-DOOR · €50', icon: Car },
];

export const BottomDock: React.FC<BottomDockProps> = ({
  activeTab,
  onChangeTab,
  isPlayingAudio,
  onOpenReverseCam,
}) => {
  return (
    <nav className="h-12 px-2 bg-black/85 border-t border-white/10 flex items-center justify-between gap-1 shrink-0">
      <div className="flex items-center gap-1 flex-1 h-full py-1">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className={`relative flex-1 h-full rounded-lg flex items-center justify-center gap-1.5 px-2 transition-all cursor-pointer ${
                active
                  ? 'bg-[var(--accent-soft)] border border-[var(--accent)]/60 text-white shadow-[0_0_16px_var(--accent-soft)]'
                  : 'text-white/55 hover:text-white/90 hover:bg-white/[0.04] border border-transparent'
              }`}
            >
              <Icon
                className={`w-4 h-4 shrink-0 ${
                  active ? 'text-[var(--accent-bright)]' : ''
                }`}
              />
              <span className="font-display font-bold text-[11px] tracking-wider truncate">
                {tab.label}
              </span>
              {tab.id === 'media' && isPlayingAudio && (
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              )}
              {active && (
                <span
                  className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full"
                  style={{ backgroundColor: 'var(--accent-bright)' }}
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Quick Rear-View Camera trigger just like Pioneer x-touch */}
      <button
        onClick={onOpenReverseCam}
        className="h-9 px-2.5 rounded-lg bg-white/[0.05] hover:bg-white/10 border border-white/15 text-[10px] font-display font-bold tracking-wider text-amber-300 cursor-pointer shrink-0"
        title="View Rear Parking Camera Overlay (auto-activates in R gear)"
      >
        R-CAM
      </button>
    </nav>
  );
};
