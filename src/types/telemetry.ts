export type GearMode = 'E' | 'M' | 'N' | 'R';

export type DataSourceMode = 'SIM' | 'GPS' | 'OBD2';

export type ThemeId = 'x-red' | 'x-cyan' | 'retro-86';

export type ScreenTab = 'cockpit' | 'telemetry' | 'media' | 'nav' | 'car';

export interface DoorStatus {
  fl: boolean; // Front Left
  fr: boolean; // Front Right
  rl: boolean; // Rear Left (5-door!)
  rr: boolean; // Rear Right (5-door!)
  hatch: boolean; // Rear Glass Hatch
}

export interface SprintRecord {
  zeroToFiftyMs: number | null;
  zeroToHundredMs: number | null;
  bestZeroToHundredMs: number | null;
  armed: boolean;
  running: boolean;
}

export interface TelemetryState {
  speedKmh: number;
  rpm: number;
  gearMode: GearMode;
  gearNumber: number; // 1..5 when in E or M
  isShifting: boolean; // True during x-shift single-clutch actuator pause
  throttlePct: number; // 0..100
  brakePct: number; // 0..100
  engineLoadPct: number; // 0..100
  powerCv: number; // Estimated live CV (up to 89 CV!)
  torqueNm: number; // Estimated live Torque Nm (up to ~118 Nm for 89 CV tune)
  coolantTempC: number;
  batteryVolts: number;
  fuelLevelPct: number;
  instantConsumptionL100: number;
  tripKm: number;
  gLat: number; // -1.5 .. +1.5 G
  gLong: number; // -1.5 .. +1.5 G
  headingDeg: number; // 0..359
  latitude: number;
  longitude: number;
  altitudeM: number;
  steeringDeg: number; // -35 .. +35 for reverse camera trajectory lines
}

export interface RadioStation {
  id: string;
  name: string;
  genre: string;
  freqLabel: string;
  streamUrl: string;
  accent: string;
}
