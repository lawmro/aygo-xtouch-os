import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Home,
  Maximize2,
  Music,
  Play,
  Power,
  Volume1,
  Volume2,
} from 'lucide-react';
import type { DataSourceMode, GearMode } from '../types/telemetry';

interface BezelWrapperProps {
  isKiosk: boolean;
  onToggleKiosk: () => void;
  onPressHome: () => void;
  onPressAudio: () => void;
  onVolumeDelta: (delta: number) => void;
  onTogglePowerStandby: () => void;
  isStandby: boolean;
  dataSource: DataSourceMode;
  autoCruise: boolean;
  onToggleAutoCruise: () => void;
  throttlePct: number;
  brakePct: number;
  onSetThrottle: (val: number) => void;
  onSetBrake: (val: number) => void;
  gearMode: GearMode;
  onChangeGearMode: (mode: GearMode) => void;
  onPaddleShift: (dir: 'up' | 'down') => void;
  children: React.ReactNode;
}

export const BezelWrapper: React.FC<BezelWrapperProps> = ({
  isKiosk,
  onToggleKiosk,
  onPressHome,
  onPressAudio,
  onVolumeDelta,
  onTogglePowerStandby,
  isStandby,
  dataSource,
  autoCruise,
  onToggleAutoCruise,
  throttlePct,
  brakePct,
  onSetThrottle,
  onSetBrake,
  gearMode,
  onChangeGearMode,
  onPaddleShift,
  children,
}) => {
  if (isKiosk) {
    return (
      <div className="fixed inset-0 w-screen h-dvh bg-[var(--screen-bg)] carbon-bg flex flex-col overflow-hidden">
        {children}
      </div>
    );
  }

  return (
    <div className="min-h-dvh w-full bg-[#050609] flex flex-col items-center justify-center p-3 sm:p-5 gap-3">
      {/* Top Context Pill */}
      <div className="w-full max-w-[920px] flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-white/60">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent-bright)] shadow-[0_0_8px_var(--accent-bright)]" />
          <span className="font-display font-bold tracking-wider text-white/90">
            TOYOTA AYGO II PHASE 2 (2018 · 89 CV · 5D · X-SHIFT)
          </span>
          <span className="hidden md:inline text-white/40">
            — Pioneer 7&quot; x-touch Simulator &amp; In-Car PWA
          </span>
        </div>
        <button
          onClick={onToggleKiosk}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--accent)] text-black font-display font-bold text-[11px] tracking-wider shadow-[0_0_15px_var(--accent-glow)] hover:brightness-110 cursor-pointer"
        >
          <Maximize2 className="w-3.5 h-3.5" />
          IN-CAR FULLSCREEN MODE
        </button>
      </div>

      {/* Authentic 2018 Aygo Piano-Black Trapezoidal X-Touch Fascia Housing */}
      <div className="w-full max-w-[920px] rounded-[28px] p-3 sm:p-5 bg-gradient-to-b from-[#1d2028] via-[#0e1015] to-[#08090c] border border-white/15 shadow-[0_25px_70px_rgba(0,0,0,0.9),inset_0_1px_1px_rgba(255,255,255,0.2)] relative">
        {/* Subtle Piano Black Gloss Reflection */}
        <div className="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent" />

        <div className="flex items-stretch gap-2.5 sm:gap-3.5">
          {/* Pioneer x-touch Left Capacitive Hardware Strip */}
          <div className="hidden sm:flex flex-col justify-between py-3 px-1.5 w-12 rounded-2xl bg-black/70 border border-white/8 items-center shrink-0">
            <button
              onClick={onTogglePowerStandby}
              className={`w-9 h-9 rounded-xl flex items-center justify-center transition cursor-pointer ${
                isStandby
                  ? 'bg-rose-600/30 text-rose-400 border border-rose-500/50'
                  : 'text-white/65 hover:text-white hover:bg-white/10'
              }`}
              title="Pioneer Power / Standby Clock"
            >
              <Power className="w-4 h-4" />
            </button>

            <div className="flex flex-col gap-2 items-center">
              <button
                onClick={() => onVolumeDelta(8)}
                className="w-9 h-9 rounded-xl text-white/65 hover:text-white hover:bg-white/10 flex flex-col items-center justify-center cursor-pointer"
                title="Volume +"
              >
                <Volume2 className="w-4 h-4" />
                <span className="text-[8px] font-mono-num">+</span>
              </button>
              <button
                onClick={() => onVolumeDelta(-8)}
                className="w-9 h-9 rounded-xl text-white/65 hover:text-white hover:bg-white/10 flex flex-col items-center justify-center cursor-pointer"
                title="Volume -"
              >
                <Volume1 className="w-4 h-4" />
                <span className="text-[8px] font-mono-num">-</span>
              </button>
            </div>

            <div className="flex flex-col gap-2 items-center">
              <button
                onClick={onPressAudio}
                className="w-9 h-9 rounded-xl text-white/65 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer"
                title="DAB+ / Audio Deck"
              >
                <Music className="w-4 h-4" />
              </button>
              <button
                onClick={onPressHome}
                className="w-9 h-9 rounded-xl bg-white/[0.06] text-[var(--accent-bright)] hover:bg-white/15 border border-white/10 flex items-center justify-center cursor-pointer"
                title="x-touch HOME"
              >
                <Home className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* 7-Inch 800x480 (16:9.6) Capacitive Glass Screen Viewport */}
          <div className="flex-1 aspect-[16/10] min-h-[360px] max-h-[520px] rounded-2xl overflow-hidden border-2 border-black shadow-[inset_0_0_24px_rgba(0,0,0,0.9)] bg-[var(--screen-bg)] carbon-bg flex flex-col relative">
            {children}
          </div>
        </div>

        {/* Pioneer OEM Bottom Branding */}
        <div className="mt-2.5 flex items-center justify-between px-4 text-[10px] tracking-[0.25em] uppercase text-white/30 font-display">
          <span>PIONEER · X-TOUCH CUSTOM OS</span>
          <span>TOYOTA AB40</span>
        </div>
      </div>

      {/* Interactive Desktop Driving & x-shift Paddle Test Bench (SIM Mode) */}
      {dataSource === 'SIM' && (
        <div className="w-full max-w-[920px] rounded-2xl bg-[#0d1017] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Auto-Cruise Toggle */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleAutoCruise}
              className={`px-3 py-1.5 rounded-lg font-display font-bold text-[11px] flex items-center gap-1.5 cursor-pointer transition ${
                autoCruise
                  ? 'bg-emerald-500/20 border border-emerald-400/60 text-emerald-300'
                  : 'bg-white/8 border border-white/15 text-white/75 hover:text-white'
              }`}
            >
              <Play className="w-3 h-3 fill-current" />
              {autoCruise ? 'DEMO CRUISE: ON' : 'MANUAL PEDALS'}
            </button>
            <span className="text-[11px] text-white/45 hidden lg:inline font-mono-num">
              Keys: [W/↑] Gas · [S/↓] Brake · [A / D] Paddles · [R/N/E/M] Gear
            </span>
          </div>

          {/* x-shift Console Selector + Steering Paddles */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPaddleShift('down')}
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 font-display font-bold text-[11px] flex items-center gap-1 cursor-pointer active:scale-95"
            >
              <ChevronDown className="w-3.5 h-3.5 text-[var(--accent-bright)]" /> PADDLE -
            </button>

            <div className="flex items-center bg-black/60 p-0.5 rounded-lg border border-white/10">
              {(['R', 'N', 'E', 'M'] as GearMode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => onChangeGearMode(m)}
                  className={`px-2.5 py-1 rounded-md font-display font-bold text-[11px] cursor-pointer ${
                    gearMode === m
                      ? 'bg-[var(--accent)] text-black'
                      : 'text-white/55 hover:text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            <button
              onClick={() => onPaddleShift('up')}
              className="px-2.5 py-1.5 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 font-display font-bold text-[11px] flex items-center gap-1 cursor-pointer active:scale-95"
            >
              PADDLE + <ChevronUp className="w-3.5 h-3.5 text-[var(--accent-bright)]" />
            </button>
          </div>

          {/* Hold-to-Rev Gas & Brake Touch Pedals */}
          <div className="flex items-center gap-2">
            <button
              onMouseDown={() => onSetBrake(85)}
              onMouseUp={() => onSetBrake(0)}
              onMouseLeave={() => onSetBrake(0)}
              onTouchStart={() => onSetBrake(85)}
              onTouchEnd={() => onSetBrake(0)}
              className={`px-3.5 py-1.5 rounded-lg font-display font-bold text-[11px] border cursor-pointer select-none ${
                brakePct > 10
                  ? 'bg-rose-600 text-white border-rose-400'
                  : 'bg-rose-500/15 text-rose-300 border-rose-500/35 hover:bg-rose-500/25'
              }`}
            >
              HOLD BRAKE
            </button>
            <button
              onMouseDown={() => onSetThrottle(100)}
              onMouseUp={() => onSetThrottle(0)}
              onMouseLeave={() => onSetThrottle(0)}
              onTouchStart={() => onSetThrottle(100)}
              onTouchEnd={() => onSetThrottle(0)}
              className={`px-4 py-1.5 rounded-lg font-display font-bold text-[11px] border cursor-pointer select-none ${
                !autoCruise && throttlePct > 10
                  ? 'bg-[var(--accent)] text-black border-white'
                  : 'bg-[var(--accent-soft)] text-[var(--accent-bright)] border-[var(--accent)]/50 hover:brightness-125'
              }`}
            >
              HOLD FULL GAS (89 CV)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
