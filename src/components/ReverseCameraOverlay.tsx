import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Camera, VideoOff, X } from 'lucide-react';

interface ReverseCameraOverlayProps {
  steeringDeg: number;
  speedKmh: number;
  onChangeSteering: (deg: number) => void;
  onClose: () => void;
  isReverseGear: boolean;
}

export const ReverseCameraOverlay: React.FC<ReverseCameraOverlayProps> = ({
  steeringDeg,
  speedKmh,
  onChangeSteering,
  onClose,
  isReverseGear,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [useLiveCamera, setUseLiveCamera] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    if (useLiveCamera && navigator.mediaDevices?.getUserMedia) {
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
          }
          setCameraError(null);
        })
        .catch(() => {
          setCameraError('Camera permission declined — showing simulated Aygo bumper feed.');
          setUseLiveCamera(false);
        });
    }
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [useLiveCamera]);

  // Dynamic trajectory curve offset from steering wheel angle (-35..+35 deg)
  const curveShift = (steeringDeg / 35) * 115;

  return (
    <div className="absolute inset-0 z-40 bg-[#05070b] flex flex-col justify-between overflow-hidden">
      {/* Simulated Asphalt Night-Vision Parking Lot + Optional Live Video */}
      <div className="absolute inset-0">
        {useLiveCamera ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover"
          />
        ) : (
          <div
            className="w-full h-full relative"
            style={{
              background:
                'radial-gradient(circle at 50% 35%, #1c2432 0%, #0c1018 58%, #05070a 100%)',
            }}
          >
            {/* Horizon & Parking Bay Markings */}
            <div className="absolute inset-x-0 top-[26%] h-px bg-white/15" />
            <svg
              viewBox="0 0 800 480"
              className="w-full h-full opacity-35"
              preserveAspectRatio="none"
            >
              {/* Perspective parking bay lines */}
              <line x1="250" y1="130" x2="70" y2="470" stroke="#94a3b8" strokeWidth="3" strokeDasharray="14 10" />
              <line x1="550" y1="130" x2="730" y2="470" stroke="#94a3b8" strokeWidth="3" strokeDasharray="14 10" />
              <line x1="215" y1="185" x2="585" y2="185" stroke="#64748b" strokeWidth="2" />
            </svg>
          </div>
        )}

        {/* Pioneer x-touch Dynamic Trajectory & Bumper Distance SVG Guidelines */}
        <svg
          viewBox="0 0 800 480"
          className="absolute inset-0 w-full h-full pointer-events-none"
          preserveAspectRatio="none"
        >
          {/* Fixed Reference Width Box (Green/Cyan/Red) */}
          <path
            d="M 255 215 L 145 435 M 545 215 L 655 435"
            stroke="#22d3ee"
            strokeWidth="3.5"
            fill="none"
            opacity="0.7"
          />
          {/* 2.0m Safe Line */}
          <line x1="255" y1="215" x2="545" y2="215" stroke="#22c55e" strokeWidth="3" opacity="0.8" />
          {/* 1.0m Caution Line */}
          <line x1="205" y1="315" x2="595" y2="315" stroke="#f59e0b" strokeWidth="3.5" opacity="0.85" />
          {/* 0.4m Bumper Red Stop Line */}
          <line x1="158" y1="410" x2="642" y2="410" stroke="#ef4444" strokeWidth="5" opacity="0.95" />
          <line x1="382" y1="410" x2="418" y2="410" stroke="#ffffff" strokeWidth="5" />

          {/* Dynamic Amber Steering Trajectory Arcs */}
          <path
            d={`M 162 430 Q ${210 + curveShift * 0.45} 310 ${265 + curveShift} 205`}
            stroke="#fbbf24"
            strokeWidth="5"
            fill="none"
          />
          <path
            d={`M 638 430 Q ${590 + curveShift * 0.45} 310 ${535 + curveShift} 205`}
            stroke="#fbbf24"
            strokeWidth="5"
            fill="none"
          />
          <line
            x1={265 + curveShift}
            y1="205"
            x2={535 + curveShift}
            y2="205"
            stroke="#fbbf24"
            strokeWidth="3"
            strokeDasharray="10 8"
          />

          {/* Subtle Aygo Rear Bumper Silhouette */}
          <path
            d="M 80 480 Q 400 446 720 480 Z"
            fill="#090b10"
            stroke="#eb0a1e"
            strokeWidth="2"
            opacity="0.9"
          />
        </svg>
      </div>

      {/* Top HUD Banner */}
      <div className="relative z-10 flex items-center justify-between px-4 py-2.5 bg-black/75 border-b border-white/15 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 rounded bg-rose-600 text-white font-display font-bold text-xs tracking-wider animate-pulse">
            R · REVERSE CAM
          </span>
          <span className="text-xs text-amber-300 flex items-center gap-1.5 font-medium">
            <AlertTriangle className="w-3.5 h-3.5" />
            Check surroundings for safety
          </span>
          {cameraError && (
            <span className="text-[11px] text-rose-300 hidden md:inline">{cameraError}</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono-num text-xs text-white/80 bg-white/10 px-2 py-1 rounded">
            {speedKmh.toFixed(0)} km/h
          </span>
          <button
            onClick={() => setUseLiveCamera((v) => !v)}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-white/10 hover:bg-white/20 text-xs font-semibold text-white cursor-pointer"
          >
            {useLiveCamera ? <VideoOff className="w-3.5 h-3.5" /> : <Camera className="w-3.5 h-3.5" />}
            <span>{useLiveCamera ? 'Sim View' : 'Device Cam'}</span>
          </button>
          <button
            onClick={onClose}
            className="flex items-center gap-1 px-2.5 py-1 rounded bg-rose-600/80 hover:bg-rose-600 text-xs font-bold text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>{isReverseGear ? 'SHIFT TO E' : 'CLOSE'}</span>
          </button>
        </div>
      </div>

      {/* Bottom Steering Angle Interactive Slider */}
      <div className="relative z-10 flex items-center justify-between gap-4 px-4 py-2 bg-black/75 border-t border-white/15 backdrop-blur-md">
        <span className="text-[11px] font-mono-num text-white/70 shrink-0">
          STEERING ANGLE: <strong className="text-amber-300">{steeringDeg.toFixed(0)}°</strong>
        </span>
        <input
          type="range"
          min={-35}
          max={35}
          value={steeringDeg}
          onChange={(e) => onChangeSteering(Number(e.target.value))}
          className="w-full max-w-xs accent-amber-400 cursor-pointer"
        />
        <button
          onClick={() => onChangeSteering(0)}
          className="text-[11px] px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-white/80 font-mono-num cursor-pointer shrink-0"
        >
          CENTER 0°
        </button>
      </div>
    </div>
  );
};
