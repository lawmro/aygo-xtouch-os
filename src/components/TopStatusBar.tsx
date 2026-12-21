import React, { useEffect, useState } from 'react';
import {
  Bluetooth,
  DoorOpen,
  Maximize2,
  Minimize2,
  Navigation,
  Radio,
  ShieldCheck,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { DataSourceMode, DoorStatus } from '../types/telemetry';

interface TopStatusBarProps {
  dataSource: DataSourceMode;
  onSelectDataSource: (mode: DataSourceMode) => void;
  obdStatus: string;
  gpsActive: boolean;
  wakeLockActive: boolean;
  doors: DoorStatus;
  onOpenCarTab: () => void;
  muted: boolean;
  volume: number;
  onToggleMute: () => void;
  isKiosk: boolean;
  onToggleKiosk: () => void;
}

export const TopStatusBar: React.FC<TopStatusBarProps> = ({
  dataSource,
  onSelectDataSource,
  obdStatus,
  gpsActive,
  wakeLockActive,
  doors,
  onOpenCarTab,
  muted,
  volume,
  onToggleMute,
  isKiosk,
  onToggleKiosk,
}) => {
  const [clock, setClock] = useState(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setClock(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      );
    }, 5000);
    return () => window.clearInterval(id);
  }, []);

  const openDoorCount = Object.values(doors).filter(Boolean).length;

  return (
    <header className="h-10 px-3 flex items-center justify-between border-b border-white/10 bg-black/70 backdrop-blur-md shrink-0 select-none">
      {/* Left: Aygo AB40 Phase 2 Identity + Door Warning */}
      <div className="flex items-center gap-2 min-w-0">
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-[var(--accent-soft)] border border-[var(--accent)]/40">
          <span
            className="font-display font-bold text-xs tracking-wider"
            style={{ color: 'var(--accent-bright)' }}
          >
            X-TOUCH
          </span>
          <span className="text-[10px] font-mono-num text-white/75 hidden sm:inline">
            AB40 · 89CV
          </span>
        </div>

        {openDoorCount > 0 && (
          <button
            onClick={onOpenCarTab}
            className="flex items-center gap-1 px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[11px] font-semibold animate-pulse cursor-pointer"
            title="Inspect 5-Door Status"
          >
            <DoorOpen className="w-3.5 h-3.5" />
            <span>{openDoorCount} DOOR</span>
          </button>
        )}
      </div>

      {/* Center: Data Source Mode Pill Switcher */}
      <div className="flex items-center gap-1 bg-white/[0.05] p-0.5 rounded-lg border border-white/10">
        <button
          onClick={() => onSelectDataSource('SIM')}
          className={`px-2 py-0.5 rounded-md text-[11px] font-display font-semibold tracking-wide transition cursor-pointer ${
            dataSource === 'SIM'
              ? 'bg-[var(--accent)] text-black shadow-sm font-bold'
              : 'text-white/60 hover:text-white'
          }`}
        >
          SIM
        </button>
        <button
          onClick={() => onSelectDataSource('GPS')}
          className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-display font-semibold tracking-wide transition cursor-pointer ${
            dataSource === 'GPS'
              ? 'bg-[var(--accent)] text-black shadow-sm font-bold'
              : 'text-white/60 hover:text-white'
          }`}
          title="€0 Live Phone GPS Speed & Heading"
        >
          <Navigation className="w-3 h-3" />
          <span>GPS</span>
          {gpsActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />}
        </button>
        <button
          onClick={() => onSelectDataSource('OBD2')}
          className={`flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-display font-semibold tracking-wide transition cursor-pointer ${
            dataSource === 'OBD2'
              ? 'bg-[var(--accent)] text-black shadow-sm font-bold'
              : 'text-white/60 hover:text-white'
          }`}
          title={obdStatus || 'Connect €20 BLE ELM327 OBD2 Dongle'}
        >
          <Bluetooth className="w-3 h-3" />
          <span>OBD2</span>
        </button>
      </div>

      {/* Right: Status Icons + Clock + Kiosk Button */}
      <div className="flex items-center gap-2.5">
        {wakeLockActive && (
          <span
            className="hidden md:flex items-center gap-1 text-[10px] font-mono-num text-emerald-400/90"
            title="Screen Wake Lock active (display stays awake while driving)"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            WAKE
          </span>
        )}

        <button
          onClick={onToggleMute}
          className="flex items-center gap-1 text-white/75 hover:text-white text-xs font-mono-num cursor-pointer"
          title="Toggle Audio Mute"
        >
          {muted || volume === 0 ? (
            <VolumeX className="w-3.5 h-3.5 text-rose-400" />
          ) : (
            <Volume2 className="w-3.5 h-3.5 text-white/80" />
          )}
          <span className="hidden sm:inline">{muted ? 'MUTE' : `${volume}%`}</span>
        </button>

        <div className="hidden sm:flex items-center gap-1 text-[11px] text-white/60 font-mono-num">
          <Radio className="w-3 h-3 text-[var(--accent-bright)]" />
          <span>14°C</span>
        </div>

        <span className="font-mono-num font-bold text-sm tracking-tight text-white">
          {clock}
        </span>

        <button
          onClick={onToggleKiosk}
          className="p-1 rounded bg-white/8 hover:bg-white/15 border border-white/10 text-white/80 hover:text-white cursor-pointer"
          title={isKiosk ? 'Show 7" Aygo X-Bezel & Sim Pedals' : 'Enter Fullscreen In-Car Kiosk Mode'}
        >
          {isKiosk ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>
    </header>
  );
};
