import React, { useState } from 'react';
import { Compass, Crosshair, ExternalLink, MapPin, Navigation } from 'lucide-react';
import type { DataSourceMode, TelemetryState } from '../../types/telemetry';

interface NavViewProps {
  telemetry: TelemetryState;
  dataSource: DataSourceMode;
  onEnableLiveGps: () => void;
}

export const NavView: React.FC<NavViewProps> = ({
  telemetry,
  dataSource,
  onEnableLiveGps,
}) => {
  const { latitude, longitude, speedKmh, headingDeg, altitudeM } = telemetry;
  const [mapCenter, setMapCenter] = useState({ lat: latitude, lon: longitude });

  const syncMapToPosition = () => {
    setMapCenter({ lat: latitude, lon: longitude });
  };

  const delta = 0.008;
  const bbox = `${(mapCenter.lon - delta).toFixed(5)},${(mapCenter.lat - delta).toFixed(
    5
  )},${(mapCenter.lon + delta).toFixed(5)},${(mapCenter.lat + delta).toFixed(5)}`;
  const osmEmbedUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${latitude.toFixed(
    5
  )},${longitude.toFixed(5)}`;

  return (
    <div className="flex-1 relative overflow-hidden m-2.5 rounded-xl border border-[var(--panel-border)] bg-[#090d14] flex flex-col">
      {/* Dark-Filtered OpenStreetMap Live Embed */}
      <iframe
        title="Aygo Night Radar Map"
        src={osmEmbedUrl}
        className="w-full h-full border-0 automotive-map-filter"
        loading="lazy"
      />

      {/* Top-Left Speed & Heading HUD Card */}
      <div className="absolute top-2.5 left-2.5 z-10 flex items-center gap-2.5 px-3 py-2 rounded-xl bg-black/85 border border-white/15 backdrop-blur-md shadow-xl">
        <div>
          <div className="font-display font-bold text-2xl leading-none text-white">
            {Math.round(speedKmh)}{' '}
            <span className="text-[11px] text-[var(--accent-bright)]">km/h</span>
          </div>
          <div className="text-[10px] font-mono-num text-white/55 mt-0.5 flex items-center gap-1">
            <Compass className="w-3 h-3 text-[var(--accent-bright)]" />
            HDG {Math.round(headingDeg)}° · ALT {Math.round(altitudeM)}m
          </div>
        </div>

        {/* European Speed Sign Style Badge */}
        <div className="w-9 h-9 rounded-full bg-white border-[3.5px] border-[#eb0a1e] flex items-center justify-center text-black font-display font-extrabold text-xs shadow">
          {speedKmh > 92 ? '110' : speedKmh > 54 ? '90' : '50'}
        </div>
      </div>

      {/* Top-Right Re-Center & Live GPS Trigger */}
      <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
        {dataSource !== 'GPS' && (
          <button
            onClick={() => {
              onEnableLiveGps();
              setTimeout(syncMapToPosition, 600);
            }}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--accent)] text-black font-display font-bold text-[11px] shadow-lg cursor-pointer"
          >
            <Navigation className="w-3.5 h-3.5" />
            USE PHONE GPS (€0)
          </button>
        )}
        <button
          onClick={syncMapToPosition}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-black/85 hover:bg-black border border-white/20 text-white font-display font-bold text-[11px] backdrop-blur-md cursor-pointer"
        >
          <Crosshair className="w-3.5 h-3.5 text-[var(--accent-bright)]" />
          RE-CENTER
        </button>
      </div>

      {/* Bottom Turn-by-Turn App Handoff Dock (Waze / Google Maps / Apple Maps) */}
      <div className="absolute bottom-2.5 inset-x-2.5 z-10 flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-black/85 border border-white/15 backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-[11px] font-mono-num text-white/70">
          <MapPin className="w-3.5 h-3.5 text-[var(--accent-bright)]" />
          <span>
            {latitude.toFixed(4)}°N, {longitude.toFixed(4)}°E
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <a
            href={`https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-300 font-display font-bold text-[10px] hover:bg-sky-500/30"
          >
            WAZE <ExternalLink className="w-2.5 h-2.5" />
          </a>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 font-display font-bold text-[10px] hover:bg-emerald-500/30"
          >
            GOOGLE MAPS <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>
    </div>
  );
};
