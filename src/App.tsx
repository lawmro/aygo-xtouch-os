import React, { useCallback, useEffect, useRef, useState } from 'react';
import type {
  DataSourceMode,
  DoorStatus,
  GearMode,
  RadioStation,
  ScreenTab,
  SprintRecord,
  TelemetryState,
  ThemeId,
} from './types/telemetry';
import { AygoSimEngine, computeDynoAtRpm, deduceAygoGear } from './services/simEngine';
import { Obd2BleClient } from './services/obd2Service';
import { AYGO_RADIO_STATIONS } from './services/radioStations';
import { BezelWrapper } from './components/BezelWrapper';
import { TopStatusBar } from './components/TopStatusBar';
import { BottomDock } from './components/BottomDock';
import { ReverseCameraOverlay } from './components/ReverseCameraOverlay';
import { CockpitView } from './components/views/CockpitView';
import { TelemetryView } from './components/views/TelemetryView';
import { MediaView } from './components/views/MediaView';
import { NavView } from './components/views/NavView';
import { CarSetupView } from './components/views/CarSetupView';

const INITIAL_TELEMETRY: TelemetryState = {
  speedKmh: 0,
  rpm: 780,
  gearMode: 'E',
  gearNumber: 1,
  isShifting: false,
  throttlePct: 0,
  brakePct: 0,
  engineLoadPct: 14,
  powerCv: 0,
  torqueNm: 0,
  coolantTempC: 78,
  batteryVolts: 14.2,
  fuelLevelPct: 74,
  instantConsumptionL100: 4.3,
  tripKm: 18.4,
  gLat: 0,
  gLong: 0,
  headingDeg: 48,
  latitude: 48.8566, // Paris default until Live GPS locks
  longitude: 2.3522,
  altitudeM: 42,
  steeringDeg: 0,
};

export const App: React.FC = () => {
  const [theme, setTheme] = useState<ThemeId>(() => {
    const saved = localStorage.getItem('aygo_theme') as ThemeId | null;
    return saved || 'x-red';
  });
  const [activeTab, setActiveTab] = useState<ScreenTab>('cockpit');
  const [isKiosk, setIsKiosk] = useState<boolean>(() => {
    return new URLSearchParams(window.location.search).get('kiosk') === '1';
  });
  const [isStandby, setIsStandby] = useState(false);
  const [manualReverseCam, setManualReverseCam] = useState(false);

  const [dataSource, setDataSource] = useState<DataSourceMode>('SIM');
  const [obdStatus, setObdStatus] = useState('Not connected');
  const [gpsActive, setGpsActive] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);

  const [telemetry, setTelemetry] = useState<TelemetryState>(INITIAL_TELEMETRY);
  const [autoCruise, setAutoCruise] = useState(true);
  const [doors, setDoors] = useState<DoorStatus>({
    fl: false,
    fr: false,
    rl: false,
    rr: false,
    hatch: false,
  });

  // 0-100 km/h Sprint Chronometer state
  const [sprint, setSprint] = useState<SprintRecord>({
    zeroToFiftyMs: null,
    zeroToHundredMs: null,
    bestZeroToHundredMs: null,
    armed: true,
    running: false,
  });
  const sprintStartRef = useRef<number | null>(null);

  // Audio / DAB+ Radio state
  const [stationIndex, setStationIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(72);
  const [muted, setMuted] = useState(false);
  const [localTrackName, setLocalTrackName] = useState<string | null>(null);
  const [localTrackUrl, setLocalTrackUrl] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Physics & Hardware Refs
  const simEngineRef = useRef(new AygoSimEngine());
  const obdClientRef = useRef(new Obd2BleClient());
  const inputsRef = useRef({
    throttlePct: 0,
    brakePct: 0,
    steeringDeg: 0,
    autoCruise: true,
  });

  const currentStation = AYGO_RADIO_STATIONS[stationIndex];

  // Apply theme attribute to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('aygo_theme', theme);
  }, [theme]);

  // Keep Screen Wake Lock active when in car so screen never dims while driving
  useEffect(() => {
    let sentinel: { release?: () => Promise<void> } | null = null;
    const requestWake = async () => {
      try {
        const navWl = navigator as unknown as {
          wakeLock?: { request(type: 'screen'): Promise<{ release: () => Promise<void> }> };
        };
        if (navWl.wakeLock) {
          sentinel = await navWl.wakeLock.request('screen');
          setWakeLockActive(true);
        }
      } catch {
        setWakeLockActive(false);
      }
    };
    requestWake();
    const onVis = () => {
      if (document.visibilityState === 'visible') requestWake();
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      sentinel?.release?.();
    };
  }, []);

  // Sync AutoCruise into inputsRef
  useEffect(() => {
    inputsRef.current.autoCruise = autoCruise;
  }, [autoCruise]);

  // Update 0-100 km/h sprint chronometer whenever speed changes
  useEffect(() => {
    const spd = telemetry.speedKmh;
    setSprint((prev) => {
      if (spd < 1.5 && !prev.running) {
        sprintStartRef.current = null;
        return prev.armed ? prev : { ...prev, armed: true };
      }
      if (prev.armed && !prev.running && spd >= 2.0) {
        sprintStartRef.current = performance.now();
        return {
          ...prev,
          armed: false,
          running: true,
          zeroToFiftyMs: null,
          zeroToHundredMs: null,
        };
      }
      if (prev.running && sprintStartRef.current !== null) {
        const elapsed = performance.now() - sprintStartRef.current;
        const nextFifty =
          prev.zeroToFiftyMs === null && spd >= 50 ? elapsed : prev.zeroToFiftyMs;
        if (spd >= 100) {
          const best =
            prev.bestZeroToHundredMs === null
              ? elapsed
              : Math.min(prev.bestZeroToHundredMs, elapsed);
          return {
            zeroToFiftyMs: nextFifty,
            zeroToHundredMs: elapsed,
            bestZeroToHundredMs: best,
            armed: false,
            running: false,
          };
        }
        if (nextFifty !== prev.zeroToFiftyMs) {
          return { ...prev, zeroToFiftyMs: nextFifty };
        }
      }
      return prev;
    });
  }, [telemetry.speedKmh]);

  // 60 FPS Simulation Loop when DataSource === 'SIM'
  useEffect(() => {
    if (dataSource !== 'SIM') return;
    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dtSec = (now - lastTs) / 1000;
      lastTs = now;
      setTelemetry((prev) => simEngineRef.current.step(prev, inputsRef.current, dtSec));
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [dataSource]);

  // €0 Live Phone GPS + Accelerometer G-Meter Loop when DataSource === 'GPS'
  useEffect(() => {
    if (dataSource !== 'GPS') {
      setGpsActive(false);
      return;
    }
    if (!navigator.geolocation) {
      setObdStatus('Geolocation unavailable on this device');
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setGpsActive(true);
        const speedMs = pos.coords.speed ?? 0;
        const speedKmh = Math.max(0, speedMs * 3.6);
        const heading = pos.coords.heading ?? telemetry.headingDeg;
        const alt = pos.coords.altitude ?? telemetry.altitudeM;

        // Estimate realistic RPM & gear from Aygo 5-speed ratios when using GPS-only mode
        const estGear = speedKmh < 18 ? 1 : speedKmh < 38 ? 2 : speedKmh < 62 ? 3 : speedKmh < 86 ? 4 : 5;
        const estRpm = Math.min(
          6200,
          Math.max(800, 950 + (speedKmh / (estGear * 28)) * 3100)
        );
        const dyno = computeDynoAtRpm(estRpm, speedKmh > 2 ? 0.55 : 0.05);

        setTelemetry((prev) => ({
          ...prev,
          speedKmh,
          rpm: estRpm,
          gearMode: 'E',
          gearNumber: deduceAygoGear(speedKmh, estRpm),
          powerCv: speedKmh > 1 ? dyno.cv : 0,
          torqueNm: speedKmh > 1 ? dyno.nm : 0,
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
          headingDeg: Number.isFinite(heading) ? heading : prev.headingDeg,
          altitudeM: Number.isFinite(alt) ? alt : prev.altitudeM,
        }));
      },
      () => {
        setGpsActive(false);
      },
      { enableHighAccuracy: true, maximumAge: 500, timeout: 8000 }
    );

    const onMotion = (e: DeviceMotionEvent) => {
      const ax = e.accelerationIncludingGravity?.x ?? 0;
      const ay = e.accelerationIncludingGravity?.y ?? 0;
      setTelemetry((prev) => ({
        ...prev,
        gLat: Math.max(-1.3, Math.min(1.3, ax / 9.81)),
        gLong: Math.max(-1.3, Math.min(1.3, ay / 9.81)),
      }));
    };
    window.addEventListener('devicemotion', onMotion);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.removeEventListener('devicemotion', onMotion);
    };
  }, [dataSource, telemetry.altitudeM, telemetry.headingDeg]);

  // Keyboard Driving Controls for Desktop Test-Drive
  const handlePaddleShift = useCallback((dir: 'up' | 'down') => {
    setAutoCruise(false);
    setTelemetry((prev) => simEngineRef.current.triggerManualShift(prev, dir));
  }, []);

  const handleChangeGearMode = useCallback((mode: GearMode) => {
    if (mode === 'N' || mode === 'R') {
      setAutoCruise(false);
    }
    setTelemetry((prev) => ({
      ...prev,
      gearMode: mode,
      gearNumber: mode === 'R' || mode === 'N' ? 1 : prev.gearNumber,
    }));
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        setAutoCruise(false);
        inputsRef.current.throttlePct = 100;
      } else if (k === 's' || e.key === 'ArrowDown') {
        setAutoCruise(false);
        inputsRef.current.brakePct = 90;
      } else if (k === 'a' || k === '[') {
        handlePaddleShift('down');
      } else if (k === 'd' || k === ']') {
        handlePaddleShift('up');
      } else if (k === 'e') {
        handleChangeGearMode('E');
      } else if (k === 'm') {
        handleChangeGearMode('M');
      } else if (k === 'n') {
        handleChangeGearMode('N');
      } else if (k === 'r') {
        handleChangeGearMode('R');
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === 'w' || e.key === 'ArrowUp') {
        inputsRef.current.throttlePct = 0;
      } else if (k === 's' || e.key === 'ArrowDown') {
        inputsRef.current.brakePct = 0;
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [handleChangeGearMode, handlePaddleShift]);

  // Select Data Source (SIM / GPS / BLE OBD2)
  const handleSelectDataSource = async (mode: DataSourceMode) => {
    if (mode === 'OBD2') {
      setDataSource('OBD2');
      try {
        await obdClientRef.current.connect(
          (reading) => {
            setTelemetry((prev) => ({
              ...prev,
              rpm: reading.rpm ?? prev.rpm,
              speedKmh: reading.speedKmh ?? prev.speedKmh,
              throttlePct: reading.throttlePct ?? prev.throttlePct,
              engineLoadPct: reading.engineLoadPct ?? prev.engineLoadPct,
              coolantTempC: reading.coolantTempC ?? prev.coolantTempC,
              batteryVolts: reading.batteryVolts ?? prev.batteryVolts,
              gearNumber: reading.estimatedGear ?? prev.gearNumber,
              powerCv: reading.powerCv ?? prev.powerCv,
              torqueNm: reading.torqueNm ?? prev.torqueNm,
            }));
          },
          (status) => setObdStatus(status)
        );
      } catch (err) {
        setObdStatus(err instanceof Error ? err.message : 'OBD2 connection cancelled');
        setDataSource('SIM');
      }
    } else {
      obdClientRef.current.disconnect();
      setDataSource(mode);
    }
  };

  // HTML5 Audio + Aygo Steering Wheel Bluetooth AVRCP MediaSession Integration
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.preload = 'none';
    }
    const audio = audioRef.current;
    audio.volume = muted ? 0 : volume / 100;
  }, [volume, muted]);

  const playSource = useCallback(
    async (src: string, title: string, subtitle: string) => {
      if (!audioRef.current) return;
      setAudioError(null);
      try {
        if (audioRef.current.src !== src) {
          audioRef.current.src = src;
        }
        await audioRef.current.play();
        setIsPlaying(true);

        if ('mediaSession' in navigator) {
          navigator.mediaSession.metadata = new MediaMetadata({
            title,
            artist: subtitle,
            album: 'Toyota Aygo x-touch OS',
          });
        }
      } catch {
        setIsPlaying(false);
        setAudioError('Stream blocked or offline — try another DAB+ preset or MP3 file.');
      }
    },
    []
  );

  const handleTogglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      const src = localTrackUrl || currentStation.streamUrl;
      playSource(
        src,
        localTrackName || currentStation.name,
        localTrackName ? 'Local USB Audio' : currentStation.genre
      );
    }
  }, [currentStation, isPlaying, localTrackName, localTrackUrl, playSource]);

  const handleStepStation = useCallback(
    (delta: number) => {
      setLocalTrackName(null);
      setLocalTrackUrl(null);
      const nextIdx =
        (stationIndex + delta + AYGO_RADIO_STATIONS.length) %
        AYGO_RADIO_STATIONS.length;
      setStationIndex(nextIdx);
      const nextSt = AYGO_RADIO_STATIONS[nextIdx];
      if (isPlaying) {
        playSource(nextSt.streamUrl, nextSt.name, nextSt.genre);
      }
    },
    [isPlaying, playSource, stationIndex]
  );

  // Wire physical Aygo Bluetooth Steering Wheel buttons via MediaSession API!
  useEffect(() => {
    if (!('mediaSession' in navigator)) return;
    navigator.mediaSession.setActionHandler('play', handleTogglePlay);
    navigator.mediaSession.setActionHandler('pause', handleTogglePlay);
    navigator.mediaSession.setActionHandler('previoustrack', () => handleStepStation(-1));
    navigator.mediaSession.setActionHandler('nexttrack', () => handleStepStation(1));
  }, [handleStepStation, handleTogglePlay]);

  const handleSelectStation = (st: RadioStation) => {
    const idx = AYGO_RADIO_STATIONS.findIndex((s) => s.id === st.id);
    if (idx !== -1) setStationIndex(idx);
    setLocalTrackName(null);
    setLocalTrackUrl(null);
    playSource(st.streamUrl, st.name, st.genre);
  };

  const handleLoadLocalFile = (file: File) => {
    const url = URL.createObjectURL(file);
    setLocalTrackName(file.name.replace(/\.[^.]+$/, ''));
    setLocalTrackUrl(url);
    playSource(url, file.name, 'Local Audio');
  };

  const handleToggleKiosk = async () => {
    const next = !isKiosk;
    setIsKiosk(next);
    try {
      if (next && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (!next && document.fullscreenElement) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen API optional on iOS Safari (handled via Add to Home Screen PWA)
    }
  };

  const showReverseCamera = telemetry.gearMode === 'R' || manualReverseCam;

  return (
    <BezelWrapper
      isKiosk={isKiosk}
      onToggleKiosk={handleToggleKiosk}
      onPressHome={() => {
        setIsStandby(false);
        setManualReverseCam(false);
        setActiveTab('cockpit');
      }}
      onPressAudio={() => {
        setIsStandby(false);
        setManualReverseCam(false);
        setActiveTab('media');
      }}
      onVolumeDelta={(d) => {
        setMuted(false);
        setVolume((v) => Math.max(0, Math.min(100, v + d)));
      }}
      onTogglePowerStandby={() => setIsStandby((s) => !s)}
      isStandby={isStandby}
      dataSource={dataSource}
      autoCruise={autoCruise}
      onToggleAutoCruise={() => setAutoCruise((c) => !c)}
      throttlePct={telemetry.throttlePct}
      brakePct={telemetry.brakePct}
      onSetThrottle={(val) => {
        if (val > 0) setAutoCruise(false);
        inputsRef.current.throttlePct = val;
      }}
      onSetBrake={(val) => {
        if (val > 0) setAutoCruise(false);
        inputsRef.current.brakePct = val;
      }}
      gearMode={telemetry.gearMode}
      onChangeGearMode={handleChangeGearMode}
      onPaddleShift={handlePaddleShift}
    >
      {isStandby ? (
        /* Minimalist Night Standby Clock Screen (Tap anywhere to wake) */
        <div
          onClick={() => setIsStandby(false)}
          className="flex-1 bg-black flex flex-col items-center justify-center cursor-pointer select-none"
        >
          <div className="font-display font-bold text-6xl tracking-widest text-white/85">
            {new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
              hour12: false,
            })}
          </div>
          <div className="mt-2 text-xs font-display tracking-[0.3em] text-[var(--accent-bright)]">
            AYGO · X-SHIFT STANDBY — TAP TO WAKE
          </div>
        </div>
      ) : (
        <>
          <TopStatusBar
            dataSource={dataSource}
            onSelectDataSource={handleSelectDataSource}
            obdStatus={obdStatus}
            gpsActive={gpsActive}
            wakeLockActive={wakeLockActive}
            doors={doors}
            onOpenCarTab={() => setActiveTab('car')}
            muted={muted}
            volume={volume}
            onToggleMute={() => setMuted((m) => !m)}
            isKiosk={isKiosk}
            onToggleKiosk={handleToggleKiosk}
          />

          {/* OBD2 Status Toast Banner when in OBD2 mode */}
          {dataSource === 'OBD2' && (
            <div className="px-3 py-1 bg-sky-500/15 border-b border-sky-400/30 text-[11px] font-mono-num text-sky-200 flex items-center justify-between">
              <span>BLE OBD2: {obdStatus}</span>
              <button
                onClick={() => handleSelectDataSource('OBD2')}
                className="underline font-bold cursor-pointer"
              >
                Re-scan Adapter
              </button>
            </div>
          )}

          {/* Active Screen View */}
          <main className="flex-1 flex flex-col min-h-0 relative overflow-hidden">
            {activeTab === 'cockpit' && (
              <CockpitView
                telemetry={telemetry}
                dataSource={dataSource}
                onChangeGearMode={handleChangeGearMode}
                onPaddleShift={handlePaddleShift}
                station={currentStation}
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                onPrevStation={() => handleStepStation(-1)}
                onNextStation={() => handleStepStation(1)}
                onNavigateTab={setActiveTab}
              />
            )}

            {activeTab === 'telemetry' && (
              <TelemetryView
                telemetry={telemetry}
                sprint={sprint}
                onResetSprint={() => {
                  sprintStartRef.current = null;
                  setSprint((prev) => ({
                    ...prev,
                    zeroToFiftyMs: null,
                    zeroToHundredMs: null,
                    armed: true,
                    running: false,
                  }));
                }}
              />
            )}

            {activeTab === 'media' && (
              <MediaView
                stations={AYGO_RADIO_STATIONS}
                currentStation={currentStation}
                onSelectStation={handleSelectStation}
                isPlaying={isPlaying}
                onTogglePlay={handleTogglePlay}
                onPrev={() => handleStepStation(-1)}
                onNext={() => handleStepStation(1)}
                volume={volume}
                onChangeVolume={(v) => {
                  setMuted(false);
                  setVolume(v);
                }}
                localTrackName={localTrackName}
                onLoadLocalFile={handleLoadLocalFile}
                audioError={audioError}
              />
            )}

            {activeTab === 'nav' && (
              <NavView
                telemetry={telemetry}
                dataSource={dataSource}
                onEnableLiveGps={() => handleSelectDataSource('GPS')}
              />
            )}

            {activeTab === 'car' && (
              <CarSetupView
                doors={doors}
                onToggleDoor={(d) => setDoors((prev) => ({ ...prev, [d]: !prev[d] }))}
                theme={theme}
                onChangeTheme={setTheme}
              />
            )}

            {/* Automatic Reverse Gear / Manual R-CAM Parking Overlay */}
            {showReverseCamera && (
              <ReverseCameraOverlay
                steeringDeg={telemetry.steeringDeg}
                speedKmh={telemetry.speedKmh}
                onChangeSteering={(deg) => {
                  inputsRef.current.steeringDeg = deg;
                  setTelemetry((prev) => ({ ...prev, steeringDeg: deg }));
                }}
                isReverseGear={telemetry.gearMode === 'R'}
                onClose={() => {
                  setManualReverseCam(false);
                  if (telemetry.gearMode === 'R') {
                    handleChangeGearMode('E');
                  }
                }}
              />
            )}
          </main>

          <BottomDock
            activeTab={activeTab}
            onChangeTab={setActiveTab}
            isPlayingAudio={isPlaying}
            onOpenReverseCam={() => setManualReverseCam((v) => !v)}
          />
        </>
      )}
    </BezelWrapper>
  );
};
export default App;
