import type { GearMode, TelemetryState } from '../types/telemetry';

// Authentic 2018 Toyota Aygo II Phase 2 (AB40) 5-speed x-shift (MMT) drivetrain constants
export const AYGO_GEAR_RATIOS: Record<number, number> = {
  1: 3.545,
  2: 1.913,
  3: 1.310,
  4: 0.973,
  5: 0.804,
};

export const REVERSE_RATIO = 3.214;
export const FINAL_DRIVE = 4.294;
export const TIRE_CIRCUMFERENCE_M = 1.819; // 165/60 R15 OEM x-play / x-cite wheel
export const IDLE_RPM = 780;
export const REDLINE_RPM = 6350;
export const MAX_RPM = 6800;
export const PEAK_CV = 89; // User's 89 CV Aygo spec!

/**
 * Computes the 89 CV tuned 1.0L 3-cylinder power & torque curve at full throttle (WOT)
 * for any given RPM, then scales by engine load / throttle.
 */
export function computeDynoAtRpm(rpm: number, loadFactor = 1): { cv: number; nm: number } {
  const clampedRpm = Math.max(IDLE_RPM, Math.min(MAX_RPM, rpm));
  // Tuned 89 CV curve peaking near 6,050 RPM, peak torque ~118 Nm around 4,200 RPM
  const norm = (clampedRpm - 800) / (6050 - 800);
  // Torque bell curve (Nm at WOT)
  const baseTorqueWot =
    76 +
    42 * Math.exp(-Math.pow((clampedRpm - 4250) / 1950, 2)) -
    (clampedRpm > 6200 ? ((clampedRpm - 6200) / 600) * 24 : 0);

  const effectiveLoad = Math.max(0.05, Math.min(1, loadFactor));
  const nm = Math.max(0, baseTorqueWot * effectiveLoad);
  // Power (CV): P_kW = (Torque_Nm * RPM) / 9549; 1 kW = 1.35962 CV
  const rawCv = ((nm * clampedRpm) / 9549) * 1.35962;
  // Normalize peak cleanly to 89 CV at 6,050 RPM WOT
  const scaleFactor = norm > 0 ? 1.005 : 1;
  const cv = Math.min(PEAK_CV, Math.max(0, rawCv * scaleFactor));
  return { cv, nm };
}

/**
 * Deduces active x-shift gear (1-5) from live RPM & vehicle speed (used for real OBD2 mode!).
 */
export function deduceAygoGear(speedKmh: number, rpm: number): number {
  if (speedKmh < 3 || rpm < 950) return 1;
  const speedMs = speedKmh / 3.6;
  const wheelRpm = (speedMs / TIRE_CIRCUMFERENCE_M) * 60;
  if (wheelRpm <= 1) return 1;
  const measuredOverallRatio = rpm / wheelRpm;
  const measuredGearRatio = measuredOverallRatio / FINAL_DRIVE;

  let closestGear = 1;
  let smallestDiff = Infinity;
  for (let g = 1; g <= 5; g++) {
    const diff = Math.abs(AYGO_GEAR_RATIOS[g] - measuredGearRatio);
    if (diff < smallestDiff) {
      smallestDiff = diff;
      closestGear = g;
    }
  }
  return closestGear;
}

export function speedAtRpmAndGear(rpm: number, gear: number): number {
  const ratio = AYGO_GEAR_RATIOS[gear] ?? AYGO_GEAR_RATIOS[1];
  const wheelRpm = rpm / (ratio * FINAL_DRIVE);
  const speedMs = (wheelRpm / 60) * TIRE_CIRCUMFERENCE_M;
  return speedMs * 3.6;
}

export interface SimInputs {
  throttlePct: number; // 0..100
  brakePct: number; // 0..100
  steeringDeg: number; // -35..+35
  autoCruise: boolean;
}

export class AygoSimEngine {
  private shiftTimerMs = 0;
  private cruisePhase = 0;

  public step(
    prev: TelemetryState,
    inputs: SimInputs,
    dtSec: number
  ): TelemetryState {
    const dt = Math.min(0.1, Math.max(0.004, dtSec));
    let {
      speedKmh,
      rpm,
      gearMode,
      gearNumber,
      coolantTempC,
      fuelLevelPct,
      tripKm,
      headingDeg,
      latitude,
      longitude,
    } = prev;

    let throttle = inputs.throttlePct;
    let brake = inputs.brakePct;
    let steering = inputs.steeringDeg;

    // Hands-free Demo Cruise driver so the cockpit looks alive out of the box
    if (inputs.autoCruise && (gearMode === 'E' || gearMode === 'M')) {
      this.cruisePhase += dt * 0.42;
      const targetSpeed =
        64 +
        34 * Math.sin(this.cruisePhase) +
        18 * Math.sin(this.cruisePhase * 2.3);
      const speedErr = targetSpeed - speedKmh;
      if (speedErr > 0) {
        throttle = Math.min(92, Math.max(18, speedErr * 4.2 + 22));
        brake = 0;
      } else {
        throttle = Math.max(0, 14 + speedErr * 1.5);
        brake = speedErr < -8 ? Math.min(45, Math.abs(speedErr) * 2.4) : 0;
      }
      steering = Math.sin(this.cruisePhase * 1.4) * 12;
    }

    // Decrement x-shift single-clutch actuator pause (320ms authentic MMT feel!)
    if (this.shiftTimerMs > 0) {
      this.shiftTimerMs = Math.max(0, this.shiftTimerMs - dt * 1000);
    }
    const isShifting = this.shiftTimerMs > 0;

    // Effective throttle drops briefly while x-shift actuator disengages clutch
    const activeThrottle = isShifting ? throttle * 0.15 : throttle;

    let prevSpeed = speedKmh;

    if (gearMode === 'N') {
      // Free-revving 3-cylinder in Neutral
      const targetRpm = IDLE_RPM + (activeThrottle / 100) * (REDLINE_RPM - IDLE_RPM);
      rpm += (targetRpm - rpm) * Math.min(1, dt * 8.5);
      // Coasting drag + brake
      const decel = 1.2 + (brake / 100) * 28;
      speedKmh = Math.max(0, speedKmh - decel * dt);
    } else if (gearMode === 'R') {
      gearNumber = 1;
      const ratio = REVERSE_RATIO * FINAL_DRIVE;
      const accel = (activeThrottle / 100) * 9.5 - (brake / 100) * 26 - 1.4;
      speedKmh = Math.max(0, Math.min(34, speedKmh + accel * dt));
      const wheelRpm = (speedKmh / 3.6 / TIRE_CIRCUMFERENCE_M) * 60;
      rpm = Math.max(IDLE_RPM, Math.min(5200, wheelRpm * ratio + (activeThrottle > 5 && speedKmh < 4 ? 450 : 0)));
    } else {
      // E (Easy Automated) or M (Sequential Paddle Manual)
      const currentRatio = AYGO_GEAR_RATIOS[gearNumber] ?? AYGO_GEAR_RATIOS[1];
      const overallRatio = currentRatio * FINAL_DRIVE;

      // Wheel-coupled RPM + clutch slip below 8 km/h
      const wheelRpm = (speedKmh / 3.6 / TIRE_CIRCUMFERENCE_M) * 60;
      const coupledRpm = wheelRpm * overallRatio;
      const launchSlip = speedKmh < 9 && activeThrottle > 5 ? (activeThrottle / 100) * 1150 : 0;
      const targetRpm = Math.max(IDLE_RPM, Math.min(MAX_RPM, coupledRpm + launchSlip));
      rpm += (targetRpm - rpm) * Math.min(1, dt * 14);

      // Compute 89 CV engine thrust vs aero/rolling drag (Aygo curb weight: ~860 kg!)
      const loadFactor = Math.max(0.06, activeThrottle / 100);
      const { nm } = computeDynoAtRpm(rpm, loadFactor);
      const revLimiterCut = rpm >= REDLINE_RPM ? 0.12 : 1;

      const wheelTorque = nm * overallRatio * 0.89 * revLimiterCut;
      const tireRadiusM = TIRE_CIRCUMFERENCE_M / (2 * Math.PI);
      const driveForceN = activeThrottle > 1 ? wheelTorque / tireRadiusM : -140 * currentRatio;
      const speedMs = speedKmh / 3.6;
      const aeroDragN = 0.5 * 1.225 * 0.32 * 2.05 * speedMs * speedMs;
      const rollingDragN = speedKmh > 0.2 ? 115 : 0;
      const brakeForceN = (brake / 100) * 7600;

      const netForceN = driveForceN - aeroDragN - rollingDragN - brakeForceN;
      const massKg = 925; // 855kg Aygo + driver
      const accelMs2 = netForceN / massKg;

      speedKmh = Math.max(0, Math.min(186, speedKmh + accelMs2 * 3.6 * dt));

      // Automatic shifting logic in 'E' mode (and stall/over-rev protection in 'M' mode)
      if (!isShifting) {
        if (gearMode === 'E') {
          const upshiftRpm = 2650 + (throttle / 100) * 3250; // Economy ~2.7k, Kickdown ~5.9k!
          const downshiftRpm = throttle > 75 ? 2450 : 1480;
          if (gearNumber < 5 && rpm > upshiftRpm && speedKmh > 14) {
            gearNumber += 1;
            this.shiftTimerMs = 330; // Classic Aygo x-shift automated clutch pause
          } else if (gearNumber > 1 && rpm < downshiftRpm) {
            gearNumber -= 1;
            this.shiftTimerMs = 240;
          }
        } else if (gearMode === 'M') {
          // Even in M mode, real Aygo x-shift auto-downshifts near stall (~1,150 RPM)
          if (gearNumber > 1 && rpm < 1180) {
            gearNumber -= 1;
            this.shiftTimerMs = 210;
          } else if (
            inputs.autoCruise &&
            gearNumber < 5 &&
            rpm > 5400
          ) {
            gearNumber += 1;
            this.shiftTimerMs = 220;
          }
        }
      }
    }

    const loadPct = Math.min(
      100,
      Math.max(8, activeThrottle * 0.88 + (speedKmh / 175) * 18)
    );
    const { cv, nm } =
      gearMode === 'N'
        ? { cv: (activeThrottle / 100) * 12, nm: (activeThrottle / 100) * 25 }
        : computeDynoAtRpm(rpm, activeThrottle / 100);

    // Warm coolant gradually from cold start up to 89°C operating temp
    if (coolantTempC < 89) {
      coolantTempC = Math.min(89, coolantTempC + dt * (0.4 + (rpm / 6000) * 1.2));
    } else {
      const targetTemp = 89 + (loadPct > 80 ? 3 : 0);
      coolantTempC += (targetTemp - coolantTempC) * dt * 0.3;
    }

    const deltaSpeedMs = (speedKmh - prevSpeed) / 3.6;
    const gLong = Math.max(-1.25, Math.min(0.85, deltaSpeedMs / dt / 9.81));
    const gLat = Math.max(
      -1.15,
      Math.min(1.15, ((steering / 35) * (speedKmh / 90) * 0.72))
    );

    const distKm = (speedKmh / 3600) * dt;
    tripKm += distKm;
    fuelLevelPct = Math.max(5, fuelLevelPct - distKm * 0.014);
    const instantConsumptionL100 =
      speedKmh < 3
        ? 0.6
        : Math.min(16.5, Math.max(2.9, 3.4 + (loadPct / 100) * 6.8 - (gearNumber - 1) * 0.35));

    // Advance simulated GPS coordinates & heading along a subtle city loop
    headingDeg = (headingDeg + steering * 0.38 * (speedKmh / 50) * dt + 360) % 360;
    const rad = (headingDeg * Math.PI) / 180;
    const meters = distKm * 1000;
    latitude += (Math.cos(rad) * meters) / 111320;
    longitude +=
      (Math.sin(rad) * meters) / (111320 * Math.cos((latitude * Math.PI) / 180));

    return {
      ...prev,
      speedKmh,
      rpm,
      gearMode,
      gearNumber,
      isShifting,
      throttlePct: throttle,
      brakePct: brake,
      engineLoadPct: loadPct,
      powerCv: activeThrottle < 2 ? 0 : cv,
      torqueNm: activeThrottle < 2 ? 0 : nm,
      coolantTempC,
      batteryVolts: rpm > 900 ? 14.2 : 12.6,
      fuelLevelPct,
      instantConsumptionL100,
      tripKm,
      gLat,
      gLong,
      headingDeg,
      latitude,
      longitude,
      steeringDeg: steering,
    };
  }

  public triggerManualShift(
    state: TelemetryState,
    direction: 'up' | 'down'
  ): TelemetryState {
    // Pulling a steering paddle in E mode temporarily/automatically engages M sequential control!
    const nextMode: GearMode =
      state.gearMode === 'E' || state.gearMode === 'M' ? 'M' : state.gearMode;
    if (nextMode !== 'M') return state;

    let nextGear = state.gearNumber;
    if (direction === 'up' && state.gearNumber < 5) {
      nextGear = state.gearNumber + 1;
      this.shiftTimerMs = 220;
    } else if (direction === 'down' && state.gearNumber > 1) {
      // Prevent money-shift past 6,500 RPM!
      const projectedRatio = AYGO_GEAR_RATIOS[state.gearNumber - 1] * FINAL_DRIVE;
      const wheelRpm = (state.speedKmh / 3.6 / TIRE_CIRCUMFERENCE_M) * 60;
      if (wheelRpm * projectedRatio < 6450) {
        nextGear = state.gearNumber - 1;
        this.shiftTimerMs = 190;
      }
    }
    return {
      ...state,
      gearMode: nextMode,
      gearNumber: nextGear,
      isShifting: this.shiftTimerMs > 0,
    };
  }
}
