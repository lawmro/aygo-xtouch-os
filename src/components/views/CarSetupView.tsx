import React, { useState } from 'react';
import { CheckCircle2, Palette, Smartphone, Wrench } from 'lucide-react';
import type { DoorStatus, ThemeId } from '../../types/telemetry';

interface CarSetupViewProps {
  doors: DoorStatus;
  onToggleDoor: (door: keyof DoorStatus) => void;
  theme: ThemeId;
  onChangeTheme: (theme: ThemeId) => void;
}

const THEMES: Array<{ id: ThemeId; label: string; desc: string; swatch: string }> = [
  {
    id: 'x-red',
    label: 'X-RED GR',
    desc: 'Signature Aygo Crimson & Carbon',
    swatch: '#eb0a1e',
  },
  {
    id: 'x-cyan',
    label: 'X-CITE CYAN',
    desc: 'Phase 2 Electric Neon Blue',
    swatch: '#00d4ff',
  },
  {
    id: 'retro-86',
    label: 'AE86 RETRO VF',
    desc: '80s Toyota Vacuum-Fluorescent',
    swatch: '#22f39a',
  },
];

export const CarSetupView: React.FC<CarSetupViewProps> = ({
  doors,
  onToggleDoor,
  theme,
  onChangeTheme,
}) => {
  const [subTab, setSubTab] = useState<'car' | 'guide'>('car');

  return (
    <div className="flex-1 flex flex-col gap-2 p-2.5 overflow-y-auto no-scrollbar">
      {/* Sub-navigation Switcher */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setSubTab('car')}
            className={`px-3 py-1 rounded-lg font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer ${
              subTab === 'car'
                ? 'bg-[var(--accent)] text-black'
                : 'bg-white/8 text-white/70 hover:text-white'
            }`}
          >
            <Palette className="w-3.5 h-3.5" />
            5-DOOR & THEMES
          </button>
          <button
            onClick={() => setSubTab('guide')}
            className={`px-3 py-1 rounded-lg font-display font-bold text-xs flex items-center gap-1.5 cursor-pointer ${
              subTab === 'guide'
                ? 'bg-[var(--accent)] text-black'
                : 'bg-white/8 text-white/70 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" />
            INSTALL IN CAR (&lt; €50 GUIDE)
          </button>
        </div>

        <span className="text-[10px] font-mono-num text-white/45 hidden sm:inline">
          2018 AYGO II PHASE 2 · 89CV · 5D · X-SHIFT
        </span>
      </div>

      {subTab === 'car' ? (
        <div className="flex-1 grid grid-cols-12 gap-2.5 min-h-0">
          {/* Left 6 Cols: Interactive 2018 Aygo 5-Door Top-Down SVG */}
          <div className="col-span-12 sm:col-span-6 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex items-center justify-between gap-3">
            <div className="space-y-1.5">
              <h3 className="font-display font-bold text-xs tracking-wider text-white">
                5-DOOR AB40 CHASSIS
              </h3>
              <p className="text-[11px] text-white/55 leading-snug">
                Tap any door or the glass hatch to test ajar sensors:
              </p>
              <div className="grid grid-cols-2 gap-1 pt-1 text-[10px] font-mono-num">
                {(
                  [
                    ['fl', 'Front L'],
                    ['fr', 'Front R'],
                    ['rl', 'Rear L'],
                    ['rr', 'Rear R'],
                    ['hatch', 'Glass Hatch'],
                  ] as Array<[keyof DoorStatus, string]>
                ).map(([key, label]) => (
                  <button
                    key={key}
                    onClick={() => onToggleDoor(key)}
                    className={`px-2 py-1 rounded border text-left cursor-pointer ${
                      doors[key]
                        ? 'bg-amber-500/20 border-amber-400 text-amber-300 font-bold'
                        : 'bg-black/45 border-white/10 text-white/65 hover:text-white'
                    }`}
                  >
                    {label}: {doors[key] ? 'OPEN' : 'OK'}
                  </button>
                ))}
              </div>
              <div className="pt-1 text-[10px] font-mono-num text-emerald-400 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> TPMS 2.3 bar · Oil OK
              </div>
            </div>

            {/* Crisp Top-Down 5-Door Aygo Phase 2 X-Nose SVG */}
            <svg viewBox="0 0 160 250" className="w-28 h-44 shrink-0">
              {/* Car Body Outline */}
              <rect
                x="34"
                y="14"
                width="92"
                height="220"
                rx="28"
                fill="#11151f"
                stroke="rgba(255,255,255,0.3)"
                strokeWidth="2.5"
              />
              {/* Signature Phase 2 X-Front Hood Graphic */}
              <path
                d="M 46 22 L 80 54 L 114 22 M 52 54 L 80 34 L 108 54"
                stroke="var(--accent-bright)"
                strokeWidth="3"
                fill="none"
              />
              {/* Windshield & Roof */}
              <path
                d="M 44 66 L 116 66 L 110 96 L 50 96 Z"
                fill="#1e293b"
                stroke="rgba(255,255,255,0.2)"
              />
              <rect x="48" y="98" width="64" height="86" rx="6" fill="#0b0e15" />

              {/* Front Left Door */}
              <line
                x1="34"
                y1="92"
                x2={doors.fl ? '10' : '34'}
                y2="136"
                stroke={doors.fl ? '#fbbf24' : 'var(--accent-bright)'}
                strokeWidth="5"
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => onToggleDoor('fl')}
              />
              {/* Front Right Door */}
              <line
                x1="126"
                y1="92"
                x2={doors.fr ? '150' : '126'}
                y2="136"
                stroke={doors.fr ? '#fbbf24' : 'var(--accent-bright)'}
                strokeWidth="5"
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => onToggleDoor('fr')}
              />
              {/* Rear Left Door (5-Door!) */}
              <line
                x1="34"
                y1="142"
                x2={doors.rl ? '12' : '34'}
                y2="184"
                stroke={doors.rl ? '#fbbf24' : 'var(--accent-bright)'}
                strokeWidth="5"
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => onToggleDoor('rl')}
              />
              {/* Rear Right Door (5-Door!) */}
              <line
                x1="126"
                y1="142"
                x2={doors.rr ? '148' : '126'}
                y2="184"
                stroke={doors.rr ? '#fbbf24' : 'var(--accent-bright)'}
                strokeWidth="5"
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => onToggleDoor('rr')}
              />
              {/* Rear Glass Hatch */}
              <path
                d={
                  doors.hatch
                    ? 'M 48 228 Q 80 248 112 228'
                    : 'M 48 222 Q 80 230 112 222'
                }
                stroke={doors.hatch ? '#fbbf24' : '#ef4444'}
                strokeWidth="5"
                fill="none"
                strokeLinecap="round"
                className="cursor-pointer"
                onClick={() => onToggleDoor('hatch')}
              />
            </svg>
          </div>

          {/* Right 6 Cols: Cockpit Theme Switcher */}
          <div className="col-span-12 sm:col-span-6 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex flex-col justify-between">
            <div>
              <h3 className="font-display font-bold text-xs tracking-wider text-white mb-2">
                COCKPIT DISPLAY THEME
              </h3>
              <div className="space-y-1.5">
                {THEMES.map((t) => {
                  const active = theme === t.id;
                  return (
                    <button
                      key={t.id}
                      onClick={() => onChangeTheme(t.id)}
                      className={`w-full p-2.5 rounded-lg border flex items-center justify-between text-left transition cursor-pointer ${
                        active
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-white'
                          : 'bg-black/40 border-white/10 text-white/70 hover:text-white'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-4 h-4 rounded-full border border-white/30 shrink-0"
                          style={{ backgroundColor: t.swatch }}
                        />
                        <div>
                          <div className="font-display font-bold text-xs">
                            {t.label}
                          </div>
                          <div className="text-[10px] text-white/50">{t.desc}</div>
                        </div>
                      </div>
                      {active && (
                        <span className="text-[10px] font-mono-num font-bold text-[var(--accent-bright)]">
                          ACTIVE
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="text-[10px] text-white/50 font-mono-num pt-2 border-t border-white/10 flex items-center gap-1.5">
              <Wrench className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                Stock x-touch hidden menu: Hold <strong>MENU</strong> + cycle headlights 3×
              </span>
            </div>
          </div>
        </div>
      ) : (
        /* UNDER €50 REAL IN-CAR SETUP PLAYBOOK */
        <div className="flex-1 grid grid-cols-12 gap-2.5">
          <div className="col-span-12 sm:col-span-6 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-mono-num font-bold text-[10px]">
                TOTAL: €18 – €32
              </span>
              <span className="text-[10px] font-mono-num text-white/45">
                WORKS ON ANY 2018 AYGO
              </span>
            </div>
            <h3 className="font-display font-bold text-sm text-white">
              Setup 1: Phone / Spare Mini-Tablet PWA + BLE OBD2
            </h3>
            <ul className="text-[11px] text-white/70 space-y-1 list-disc pl-4 leading-snug">
              <li>
                <strong>€0 GPS Mode today:</strong> Host or open this app on your phone, tap{' '}
                <em>Add to Home Screen</em>, pair audio to your Aygo Bluetooth, and tap{' '}
                <strong>GPS</strong> on top! Your Aygo steering wheel buttons control the radio!
              </li>
              <li>
                <strong>€18–€22 Live RPM &amp; Gear:</strong> Plug a{' '}
                <strong>Bluetooth LE 4.0 OBD2</strong> adapter (e.g. Vgate iCar Pro BLE 4.0 or
                Viecar BLE) into the white OBD2 port above your Aygo&apos;s pedals, then tap{' '}
                <strong>OBD2</strong> in Chrome Android (or Bluefy app on iPhone).
              </li>
              <li>
                <strong>€10 Clean Mount:</strong> Clip a low-profile MagSafe / CD-slot mount
                flush beside or in front of the x-touch bezel.
              </li>
            </ul>
          </div>

          <div className="col-span-12 sm:col-span-6 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 font-mono-num font-bold text-[10px]">
                TOTAL: €0 – €20
              </span>
              <span className="text-[10px] font-mono-num text-white/45">
                ANDROID + WIRED AA X-TOUCH
              </span>
            </div>
            <h3 className="font-display font-bold text-sm text-white">
              Setup 2: Project Directly onto Stock 7&quot; Pioneer x-touch
            </h3>
            <ul className="text-[11px] text-white/70 space-y-1 list-disc pl-4 leading-snug">
              <li>
                <em>Note:</em> Standalone &quot;Android AI Boxes&quot; cost €95–€150, so skip them on a
                €50 budget!
              </li>
              <li>
                If your 2018 Phase 2 x-touch has wired <strong>Android Auto</strong> and you
                use an Android phone, install open-source <strong>ScreenOnAuto</strong> (via
                AA Developer Mode) with a <strong>€0 USB cable</strong>.
              </li>
              <li>
                It mirrors this fullscreen Kiosk PWA straight onto your stock 7-inch Aygo
                touchscreen with full touch forwarding!
              </li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
