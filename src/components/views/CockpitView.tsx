import React from 'react';
import {
  ChevronDown,
  ChevronUp,
  Compass,
  Flame,
  Fuel,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Thermometer,
} from 'lucide-react';
import type {
  DataSourceMode,
  GearMode,
  RadioStation,
  ScreenTab,
  TelemetryState,
} from '../../types/telemetry';
import { PEAK_CV, REDLINE_RPM } from '../../services/simEngine';

interface CockpitViewProps {
  telemetry: TelemetryState;
  dataSource: DataSourceMode;
  onChangeGearMode: (mode: GearMode) => void;
  onPaddleShift: (dir: 'up' | 'down') => void;
  station: RadioStation;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrevStation: () => void;
  onNextStation: () => void;
  onNavigateTab: (tab: ScreenTab) => void;
}

const SHIFT_LEDS = 16;

function compassLabel(deg: number): string {
  const dirs = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  return dirs[Math.round(deg / 45) % 8];
}

export const CockpitView: React.FC<CockpitViewProps> = ({
  telemetry,
  dataSource,
  onChangeGearMode,
  onPaddleShift,
  station,
  isPlaying,
  onTogglePlay,
  onPrevStation,
  onNextStation,
  onNavigateTab,
}) => {
  const {
    speedKmh,
    rpm,
    gearMode,
    gearNumber,
    isShifting,
    powerCv,
    coolantTempC,
    instantConsumptionL100,
    fuelLevelPct,
    gLat,
    gLong,
    headingDeg,
    tripKm,
  } = telemetry;

  const rpmRatio = Math.min(1, Math.max(0, rpm / 6600));
  const shiftFlash = rpm >= 5950;

  const gearDisplay =
    gearMode === 'N' || gearMode === 'R'
      ? gearMode
      : `${gearMode}${gearNumber}`;

  return (
    <div className="flex-1 flex flex-col gap-2 p-2.5 overflow-hidden">
      {/* Progressive GR / F1 Shift-Light RPM Strip */}
      <div
        className={`h-5 px-2.5 rounded-lg bg-black/70 border border-white/10 flex items-center gap-1.5 shrink-0 ${
          shiftFlash ? 'animate-shift-flash border-rose-500' : ''
        }`}
      >
        <span className="text-[10px] font-mono-num text-white/55 w-16 shrink-0">
          {Math.round(rpm)} RPM
        </span>
        <div className="flex-1 grid grid-cols-16 gap-1 h-2.5">
          {Array.from({ length: SHIFT_LEDS }).map((_, idx) => {
            const threshold = (idx + 1) / SHIFT_LEDS;
            const lit = rpmRatio >= threshold * 0.96;
            let color = 'bg-emerald-400 shadow-[0_0_8px_#34d399]';
            if (idx >= 12) color = 'bg-rose-500 shadow-[0_0_10px_#f43f5e]';
            else if (idx >= 8) color = 'bg-amber-400 shadow-[0_0_8px_#fbbf24]';

            return (
              <div
                key={idx}
                className={`rounded-sm transition-all duration-75 ${
                  lit ? color : 'bg-white/[0.07]'
                }`}
              />
            );
          })}
        </div>
        <span
          className={`text-[10px] font-display font-bold tracking-wider w-14 text-right shrink-0 ${
            shiftFlash ? 'text-rose-400' : 'text-white/45'
          }`}
        >
          {shiftFlash ? 'UPSHIFT!' : `${REDLINE_RPM}`}
        </span>
      </div>

      {/* Split Screen Automotive Body */}
      <div className="flex-1 grid grid-cols-12 gap-2.5 min-h-0">
        {/* LEFT 7 COLS: Primary Speedo + x-shift Sequential Cluster */}
        <div className="col-span-12 sm:col-span-7 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex flex-col justify-between relative overflow-hidden">
          {/* Subtle Ambient Glow */}
          <div
            className="absolute -top-16 -left-16 w-48 h-48 rounded-full blur-3xl pointer-events-none opacity-20"
            style={{ background: 'var(--accent)' }}
          />

          {/* Top Row: x-shift Selector + Mode Readout */}
          <div className="flex items-center justify-between gap-2 z-10">
            <div className="flex items-center gap-1">
              {(['R', 'N', 'E', 'M'] as GearMode[]).map((m) => {
                const active = gearMode === m;
                return (
                  <button
                    key={m}
                    onClick={() => onChangeGearMode(m)}
                    className={`w-7 h-7 rounded-md font-display font-bold text-xs transition cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] text-black shadow-[0_0_12px_var(--accent-glow)]'
                        : 'bg-white/[0.06] text-white/60 hover:text-white hover:bg-white/12'
                    }`}
                    title={`Select x-shift ${m} mode`}
                  >
                    {m}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              {isShifting && (
                <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 text-[9px] font-mono-num font-bold tracking-wider">
                  MMT CLUTCH
                </span>
              )}
              <span className="text-[10px] font-display uppercase tracking-widest text-white/50">
                x-shift · {dataSource}
              </span>
            </div>
          </div>

          {/* Center Row: Digital Speedometer + Giant x-shift Gear Pod */}
          <div className="flex items-center justify-between gap-3 my-auto py-1 z-10">
            {/* Speedometer */}
            <div className="flex flex-col">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-bold text-6xl md:text-7xl leading-none tracking-tight text-white">
                  {Math.round(speedKmh)}
                </span>
                <div className="flex flex-col">
                  <span className="font-display font-bold text-sm text-[var(--accent-bright)]">
                    km/h
                  </span>
                  <span className="text-[10px] font-mono-num text-white/45">
                    GPS/CAN
                  </span>
                </div>
              </div>

              {/* Live 89 CV Power Output Bar */}
              <div className="mt-2.5 w-44 sm:w-52">
                <div className="flex justify-between text-[10px] font-mono-num mb-1">
                  <span className="text-white/55 flex items-center gap-1">
                    <Flame className="w-3 h-3 text-[var(--accent-bright)]" />
                    POWER OUTPUT
                  </span>
                  <span className="font-bold text-white">
                    {Math.round(powerCv)}{' '}
                    <span className="text-white/50">/ {PEAK_CV} CV</span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-100"
                    style={{
                      width: `${Math.min(100, (powerCv / PEAK_CV) * 100)}%`,
                      background:
                        'linear-gradient(90deg, var(--accent) 0%, var(--secondary) 100%)',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* x-shift Gear Indicator + Touch Paddles */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onPaddleShift('down')}
                className="h-14 w-7 rounded-lg bg-white/[0.06] hover:bg-white/15 active:scale-95 border border-white/10 flex flex-col items-center justify-center text-white/75 hover:text-white cursor-pointer"
                title="Left Steering Paddle (- Downshift)"
              >
                <ChevronDown className="w-4 h-4" />
                <span className="text-[9px] font-bold">-</span>
              </button>

              <div className="w-20 h-20 rounded-xl bg-black/75 border-2 border-[var(--accent)]/60 shadow-[inset_0_0_20px_rgba(0,0,0,0.8)] flex flex-col items-center justify-center">
                <span className="text-[9px] font-mono-num uppercase tracking-widest text-white/45">
                  GEAR
                </span>
                <span
                  className="font-display font-bold text-3xl leading-tight"
                  style={{ color: 'var(--accent-bright)' }}
                >
                  {gearDisplay}
                </span>
                <span className="text-[9px] font-mono-num text-white/50">
                  {gearMode === 'E'
                    ? 'EASY AUTO'
                    : gearMode === 'M'
                    ? 'PADDLE SEQ'
                    : gearMode === 'R'
                    ? 'REVERSE'
                    : 'NEUTRAL'}
                </span>
              </div>

              <button
                onClick={() => onPaddleShift('up')}
                className="h-14 w-7 rounded-lg bg-white/[0.06] hover:bg-white/15 active:scale-95 border border-white/10 flex flex-col items-center justify-center text-white/75 hover:text-white cursor-pointer"
                title="Right Steering Paddle (+ Upshift)"
              >
                <ChevronUp className="w-4 h-4" />
                <span className="text-[9px] font-bold">+</span>
              </button>
            </div>
          </div>

          {/* Bottom Micro-Gauges: Coolant, Fuel, Consumption */}
          <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10 z-10">
            <div className="flex items-center gap-1.5">
              <Thermometer
                className={`w-3.5 h-3.5 ${
                  coolantTempC < 60
                    ? 'text-sky-400'
                    : coolantTempC > 102
                    ? 'text-rose-400'
                    : 'text-emerald-400'
                }`}
              />
              <div className="text-[11px] font-mono-num">
                <span className="text-white font-bold">{Math.round(coolantTempC)}°C</span>
                <span className="text-white/45 ml-1 hidden md:inline">COOLANT</span>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Fuel className="w-3.5 h-3.5 text-amber-400" />
              <div className="text-[11px] font-mono-num">
                <span className="text-white font-bold">{Math.round(fuelLevelPct)}%</span>
                <span className="text-white/45 ml-1">
                  ({instantConsumptionL100.toFixed(1)}L)
                </span>
              </div>
            </div>

            <button
              onClick={() => onNavigateTab('telemetry')}
              className="text-right text-[11px] font-display font-bold text-[var(--accent-bright)] hover:underline cursor-pointer"
            >
              89CV DYNO →
            </button>
          </div>
        </div>

        {/* RIGHT 5 COLS: Media Deck + Mini GPS / G-Meter */}
        <div className="hidden sm:flex sm:col-span-5 flex-col gap-2.5 min-h-0">
          {/* Now Playing DAB+ / Bluetooth Card */}
          <div className="flex-1 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono-num font-bold bg-white/10 text-white/80">
                    {station.freqLabel}
                  </span>
                  {isPlaying && (
                    <span className="text-[9px] font-mono-num text-emerald-400 font-bold">
                      ● LIVE STREAM
                    </span>
                  )}
                </div>
                <h3 className="font-display font-bold text-sm text-white truncate mt-1">
                  {station.name}
                </h3>
                <p className="text-[11px] text-white/55 truncate">{station.genre}</p>
              </div>

              {/* Animated Equalizer Bars */}
              <div className="flex items-end gap-0.5 h-6 shrink-0 pt-1">
                {[0.55, 0.95, 0.7, 1, 0.6].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 rounded-full transition-all duration-150"
                    style={{
                      height: isPlaying
                        ? `${Math.max(20, ((Math.sin(rpm / 180 + i) + 1) / 2) * 100 * h)}%`
                        : '22%',
                      backgroundColor: 'var(--accent-bright)',
                    }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex items-center gap-1.5">
                <button
                  onClick={onPrevStation}
                  className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/15 text-white cursor-pointer"
                  title="Previous Station (or Steering Wheel Prev)"
                >
                  <SkipBack className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={onTogglePlay}
                  className="px-3.5 py-2 rounded-lg bg-[var(--accent)] text-black font-bold flex items-center gap-1 cursor-pointer shadow-[0_0_12px_var(--accent-soft)]"
                  title="Play / Pause Live Radio"
                >
                  {isPlaying ? (
                    <Pause className="w-3.5 h-3.5 fill-current" />
                  ) : (
                    <Play className="w-3.5 h-3.5 fill-current" />
                  )}
                </button>
                <button
                  onClick={onNextStation}
                  className="p-2 rounded-lg bg-white/[0.06] hover:bg-white/15 text-white cursor-pointer"
                  title="Next Station (or Steering Wheel Next)"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={() => onNavigateTab('media')}
                className="text-[10px] font-display font-bold text-white/60 hover:text-white cursor-pointer"
              >
                STATIONS →
              </button>
            </div>
          </div>

          {/* Mini Navigation Compass + G-Force Ball */}
          <div
            onClick={() => onNavigateTab('nav')}
            className="flex-1 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex items-center justify-between gap-3 cursor-pointer hover:border-white/25 transition"
          >
            <div className="flex flex-col justify-between h-full">
              <div className="flex items-center gap-1.5 text-xs font-display font-bold text-white/85">
                <Compass className="w-4 h-4 text-[var(--accent-bright)]" />
                <span>
                  {compassLabel(headingDeg)} · {Math.round(headingDeg)}°
                </span>
              </div>
              <div className="text-[11px] font-mono-num text-white/55">
                TRIP: <strong className="text-white">{tripKm.toFixed(1)} km</strong>
              </div>
              <span className="text-[10px] font-display font-bold text-[var(--accent-bright)]">
                OPEN RADAR MAP →
              </span>
            </div>

            {/* Live G-Force Crosshair Meter */}
            <div className="flex items-center gap-2">
              <div className="relative w-16 h-16 rounded-full bg-black/80 border border-white/15 flex items-center justify-center">
                <div className="absolute inset-2 rounded-full border border-white/10" />
                <div className="absolute inset-x-0 h-px bg-white/10" />
                <div className="absolute inset-y-0 w-px bg-white/10" />
                <div
                  className="w-2.5 h-2.5 rounded-full shadow-[0_0_8px_var(--accent-bright)] transition-transform duration-75"
                  style={{
                    backgroundColor: 'var(--accent-bright)',
                    transform: `translate(${Math.max(-22, Math.min(22, gLat * 20))}px, ${Math.max(
                      -22,
                      Math.min(22, -gLong * 20)
                    )}px)`,
                  }}
                />
              </div>
              <div className="text-[10px] font-mono-num text-white/60 leading-tight">
                <div>{Math.hypot(gLat, gLong).toFixed(2)}G</div>
                <div className="text-white/35">FORCE</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
