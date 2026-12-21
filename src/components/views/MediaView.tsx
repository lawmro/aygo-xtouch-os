import React, { useRef } from 'react';
import {
  Disc3,
  ExternalLink,
  FolderOpen,
  Pause,
  Play,
  Radio,
  SkipBack,
  SkipForward,
  Volume2,
} from 'lucide-react';
import type { RadioStation } from '../../types/telemetry';

interface MediaViewProps {
  stations: RadioStation[];
  currentStation: RadioStation;
  onSelectStation: (station: RadioStation) => void;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPrev: () => void;
  onNext: () => void;
  volume: number;
  onChangeVolume: (vol: number) => void;
  localTrackName: string | null;
  onLoadLocalFile: (file: File) => void;
  audioError: string | null;
}

export const MediaView: React.FC<MediaViewProps> = ({
  stations,
  currentStation,
  onSelectStation,
  isPlaying,
  onTogglePlay,
  onPrev,
  onNext,
  volume,
  onChangeVolume,
  localTrackName,
  onLoadLocalFile,
  audioError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="flex-1 grid grid-cols-12 gap-2.5 p-2.5 overflow-y-auto no-scrollbar">
      {/* Left 6 Cols: Active Deck + Volume + Steering Wheel AVRCP Info */}
      <div className="col-span-12 sm:col-span-6 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="px-2 py-0.5 rounded bg-[var(--accent-soft)] border border-[var(--accent)]/40 text-[10px] font-mono-num font-bold text-[var(--accent-bright)]">
              {localTrackName ? 'LOCAL USB / MP3' : currentStation.freqLabel}
            </span>
            <span className="text-[10px] font-mono-num text-emerald-400">
              BT AVRCP STEERING SYNC
            </span>
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div
              className={`w-14 h-14 rounded-xl bg-black/70 border border-white/15 flex items-center justify-center shrink-0 ${
                isPlaying ? 'animate-spin' : ''
              }`}
              style={{ animationDuration: '7s' }}
            >
              <Disc3 className="w-8 h-8 text-[var(--accent-bright)]" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display font-bold text-base text-white truncate">
                {localTrackName || currentStation.name}
              </h2>
              <p className="text-xs text-white/55 truncate">
                {localTrackName
                  ? 'Playing from device storage'
                  : currentStation.genre}
              </p>
              {audioError && (
                <p className="text-[10px] text-amber-300 mt-0.5 truncate">
                  {audioError}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Transport Controls */}
        <div className="my-2 flex items-center justify-center gap-3">
          <button
            onClick={onPrev}
            className="p-2.5 rounded-xl bg-white/8 hover:bg-white/15 text-white cursor-pointer"
          >
            <SkipBack className="w-4 h-4" />
          </button>
          <button
            onClick={onTogglePlay}
            className="px-6 py-2.5 rounded-xl bg-[var(--accent)] text-black font-display font-bold text-xs tracking-wider flex items-center gap-1.5 shadow-[0_0_16px_var(--accent-glow)] cursor-pointer"
          >
            {isPlaying ? (
              <>
                <Pause className="w-4 h-4 fill-current" /> PAUSE
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" /> PLAY LIVE
              </>
            )}
          </button>
          <button
            onClick={onNext}
            className="p-2.5 rounded-xl bg-white/8 hover:bg-white/15 text-white cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
        </div>

        {/* Volume Bar + App Deep Links */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <div className="flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-white/65 shrink-0" />
            <input
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => onChangeVolume(Number(e.target.value))}
              className="w-full accent-[var(--accent)] cursor-pointer"
            />
            <span className="text-[11px] font-mono-num text-white/75 w-9 text-right">
              {volume}%
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1.5 pt-0.5">
            <a
              href="https://open.spotify.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-[#1DB954]/15 border border-[#1DB954]/40 text-[#4ade80] text-[10px] font-display font-bold hover:bg-[#1DB954]/25"
            >
              SPOTIFY <ExternalLink className="w-2.5 h-2.5" />
            </a>
            <a
              href="https://music.youtube.com"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[10px] font-display font-bold hover:bg-rose-500/25"
            >
              YT MUSIC <ExternalLink className="w-2.5 h-2.5" />
            </a>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-1 py-1.5 rounded-lg bg-white/8 border border-white/15 text-white/85 text-[10px] font-display font-bold hover:bg-white/15 cursor-pointer"
            >
              <FolderOpen className="w-3 h-3" /> MP3 FILE
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="audio/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onLoadLocalFile(file);
              }}
            />
          </div>
        </div>
      </div>

      {/* Right 6 Cols: 5 Preset DAB+ Internet Radio Channels */}
      <div className="col-span-12 sm:col-span-6 rounded-xl bg-[var(--panel-bg)] border border-[var(--panel-border)] p-3 flex flex-col justify-between">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-display font-bold text-xs tracking-wider text-white flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 text-[var(--accent-bright)]" />
            X-TOUCH DAB+ LIVE PRESETS
          </span>
          <span className="text-[10px] font-mono-num text-white/45">5 CHANNELS</span>
        </div>

        <div className="space-y-1.5 flex-1 flex flex-col justify-center">
          {stations.map((st, i) => {
            const selected = !localTrackName && currentStation.id === st.id;
            return (
              <button
                key={st.id}
                onClick={() => onSelectStation(st)}
                className={`w-full px-2.5 py-2 rounded-lg flex items-center justify-between text-left transition cursor-pointer ${
                  selected
                    ? 'bg-[var(--accent-soft)] border border-[var(--accent)]/60 text-white'
                    : 'bg-black/40 hover:bg-white/[0.06] border border-white/5 text-white/75'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-5 h-5 rounded bg-white/10 flex items-center justify-center font-mono-num text-[10px] font-bold shrink-0">
                    P{i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs truncate">
                      {st.name}
                    </div>
                    <div className="text-[10px] text-white/45 truncate">
                      {st.genre}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-mono-num text-white/55 shrink-0 ml-2">
                  {st.freqLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
