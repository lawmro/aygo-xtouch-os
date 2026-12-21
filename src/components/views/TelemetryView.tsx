import React, { useMemo } from 'react';
import { Activity, Gauge, RotateCcw, Timer, Zap } from 'lucide-react';
import type { SprintRecord, TelemetryState } from '../../types/telemetry';
import {
  AYGO_GEAR_RATIOS,
  computeDynoAtRpm,
  PEAK_CV,
  speedAtRpmAndGear,
} from '../../services/simEngine';

interface TelemetryViewProps {
  telemetry: TelemetryState;
  sprint: SprintRecord;
  onResetSprint: () => void;
}

export const TelemetryView: React.FC<TelemetryViewProps> = ({
  telemetry,
  sprint,
  onResetSprint,
}) => {
  const {
    rpm,
    speedKmh,
    gearMode,
    gearNumber,
    powerCv,
    torqueNm,
    throttlePct,
    engineLoadPct,
    coolantTempC,
    batteryVolts,
  } = telemetry;

  // Precompute the 89 CV WOT dyno SVG polyline once
  const dynoPoints = useMemo(() => {
    const ptsCv: string[] = [];
    const ptsNm: string[] = [];
    for (let r = 800; r <= 6600; r += 200) {
      const { cv, nm } = computeDynoAtRpm(r, 1);
      const x = ((r - 800) / (6600 - 800)) * 300;
      const yCv = 115 - (cv / 100) * 105;
      const yNm = 115 - (nm / 135) * 105;
      ptsCv.push(`${x.toFixed(1)},${yCv.toFixed(1)}`);
      ptsNm.push(`${x.toFixed(1)},${yNm.toFixed(1)}`);
    }
    return { cvPath: ptsCv.join(' '), nmPath: ptsNm.join(' ') };
  }, []);

  const liveX = Math.max(0, Math.min(300, ((rpm - 800) / (6600 - 800)) * 300));
  const liveY = Math.max(6, Math.min(115, 115 - (powerCv / 100) * 105));

  return (
    <div className="flex-1 grid grid-cols-12 gap-2.5 p-2.5 overflow-y-auto no-scrollbar">
      {/* Left 7 Cols: Live 89 CV Power & Torque Dyno Graph */}
      <div className="col-span-12 sm:col-span-7 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-xs tracking-wider uppercase text-white flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-[var(--accent-bright)]" />
              1KR-FE · {PEAK_CV} CV LIVE DYNO CURVE
            </h2>
            <p className="text-[10px] text-white/50 font-mono-num">
              3-Cyl 998cc VVT-i · Peak 89 CV @ 6,050 RPM
            </p>
          </div>
          <div className="text-right font-mono-num">
            <div className="text-sm font-bold text-white">
              {Math.round(powerCv)}{' '}
              <span className="text-[10px] text-[var(--accent-bright)]">CV</span> ·{' '}
              {Math.round(torqueNm)}{' '}
              <span className="text-[10px] text-amber-400">Nm</span>
            </div>
          </div>
        </div>

        {/* SVG Dyno Chart */}
        <div className="my-1.5 bg-black/55 rounded-lg border border-white/10 p-2">
          <svg viewBox="0 0 300 125" className="w-full h-32 overflow-visible">
            {/* Grid lines */}
            {[25, 55, 85, 115].map((y) => (
              <line
                key={y}
                x1="0"
                y1={y}
                x2="300"
                y2={y}
                stroke="rgba(255,255,255,0.07)"
                strokeWidth="1"
              />
            ))}
            {/* WOT Torque Reference Curve (Amber dashed) */}
            <polyline
              fill="none"
              stroke="#f59e0b"
              strokeWidth="1.8"
              strokeDasharray="4 3"
              opacity="0.65"
              points={dynoPoints.nmPath}
            />
            {/* WOT 89 CV Power Envelope Curve */}
            <polyline
              fill="none"
              stroke="var(--accent-bright)"
              strokeWidth="2.5"
              points={dynoPoints.cvPath}
            />
            {/* Current RPM vertical cursor */}
            <line
              x1={liveX}
              y1="5"
              x2={liveX}
              y2="115"
              stroke="rgba(255,255,255,0.3)"
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            {/* Live Engine Operating Dot */}
            <circle
              cx={liveX}
              cy={liveY}
              r="5"
              fill="#ffffff"
              stroke="var(--accent-bright)"
              strokeWidth="2.5"
            />
            {/* RPM Axis Labels */}
            <text x="2" y="124" fill="rgba(255,255,255,0.4)" fontSize="7">
              1k
            </text>
            <text x="100" y="124" fill="rgba(255,255,255,0.4)" fontSize="7">
              3k
            </text>
            <text x="205" y="124" fill="rgba(255,255,255,0.4)" fontSize="7">
              5k
            </text>
            <text x="272" y="124" fill="#f43f5e" fontSize="7" fontWeight="bold">
              6.4k
            </text>
          </svg>
        </div>

        {/* Throttle / Load / Voltage Bars */}
        <div className="grid grid-cols-4 gap-2 text-[10px] font-mono-num">
          <div className="bg-black/45 rounded p-1.5 border border-white/8">
            <div className="text-white/45">THROTTLE</div>
            <div className="text-white font-bold text-xs">{Math.round(throttlePct)}%</div>
          </div>
          <div className="bg-black/45 rounded p-1.5 border border-white/8">
            <div className="text-white/45">ENG LOAD</div>
            <div className="text-white font-bold text-xs">{Math.round(engineLoadPct)}%</div>
          </div>
          <div className="bg-black/45 rounded p-1.5 border border-white/8">
            <div className="text-white/45">COOLANT</div>
            <div className="text-white font-bold text-xs">{Math.round(coolantTempC)}°C</div>
          </div>
          <div className="bg-black/45 rounded p-1.5 border border-white/8">
            <div className="text-white/45">BATTERY</div>
            <div className="text-emerald-400 font-bold text-xs">
              {batteryVolts.toFixed(1)}V
            </div>
          </div>
        </div>
      </div>

      {/* Right 5 Cols: 0-100 Sprint Timer + x-shift 5-Speed Ratio Matrix */}
      <div className="col-span-12 sm:col-span-5 flex flex-col gap-2.5">
        {/* 0-100 km/h Automatic Sprint Chronometer */}
        <div className="rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="font-display font-bold text-xs tracking-wider text-white flex items-center gap-1.5">
              <Timer className="w-3.5 h-3.5 text-[var(--accent-bright)]" />
              SPRINT CHRONO
            </span>
            <button
              onClick={onResetSprint}
              className="flex items-center gap-1 px-2 py-0.5 rounded bg-white/8 hover:bg-white/15 text-[10px] font-mono-num text-white/75 cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              ARM / RESET
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 my-2">
            <div className="bg-black/55 rounded-lg p-2 border border-white/10">
              <div className="text-[9px] font-mono-num text-white/45">0 – 50 KM/H</div>
              <div className="font-mono-num font-bold text-lg text-white">
                {sprint.zeroToFiftyMs !== null
                  ? `${(sprint.zeroToFiftyMs / 1000).toFixed(2)}s`
                  : sprint.running
                  ? '...'
                  : 'READY'}
              </div>
            </div>
            <div className="bg-black/55 rounded-lg p-2 border border-white/10">
              <div className="text-[9px] font-mono-num text-white/45">0 – 100 KM/H</div>
              <div
                className="font-mono-num font-bold text-lg"
                style={{ color: 'var(--accent-bright)' }}
              >
                {sprint.zeroToHundredMs !== null
                  ? `${(sprint.zeroToHundredMs / 1000).toFixed(2)}s`
                  : sprint.running
                  ? 'TIMING'
                  : speedKmh < 2
                  ? 'ARMED'
                  : 'STOP TO ARM'}
              </div>
            </div>
          </div>

          <div className="text-[10px] font-mono-num text-white/50 flex justify-between">
            <span>
              STATUS:{' '}
              <strong className="text-emerald-400">
                {sprint.running
                  ? 'LAUNCHING'
                  : speedKmh < 2
                  ? 'READY AT 0 KM/H'
                  : 'CRUISING'}
              </strong>
            </span>
            {sprint.bestZeroToHundredMs !== null && (
              <span>BEST: {(sprint.bestZeroToHundredMs / 1000).toFixed(2)}s</span>
            )}
          </div>
        </div>

        {/* x-shift 5-Speed MMT Ratio Analyzer */}
        <div className="flex-1 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-1">
            <span className="font-display font-bold text-xs tracking-wider text-white flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-amber-400" />
              X-SHIFT MMT RATIOS
            </span>
            <span className="text-[10px] font-mono-num text-white/45 flex items-center gap-1">
              <Gauge className="w-3 h-3" /> FD 4.294
            </span>
          </div>

          <div className="space-y-1">
            {[1, 2, 3, 4, 5].map((g) => {
              const isCurrent =
                (gearMode === 'E' || gearMode === 'M') && gearNumber === g;
              const vmaxInGear = Math.round(speedAtRpmAndGear(6250, g));
              return (
                <div
                  key={g}
                  className={`flex items-center justify-between px-2 py-1 rounded text-[11px] font-mono-num ${
                    isCurrent
                      ? 'bg-[var(--accent-soft)] border border-[var(--accent)]/60 text-white font-bold'
                      : 'bg-black/35 text-white/55'
                  }`}
                >
                  <span>
                    {g}ST/ND/RD:{' '}
                    <strong className={isCurrent ? 'text-[var(--accent-bright)]' : ''}>
                      G{g}
                    </strong>{' '}
                    ({AYGO_GEAR_RATIOS[g].toFixed(3)})
                  </span>
                  <span>MAX {vmaxInGear} km/h</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
