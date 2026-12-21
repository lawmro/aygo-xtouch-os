import { computeDynoAtRpm, deduceAygoGear } from './simEngine';

// Common BLE OBD2 (ELM327 BLE 4.0 / Vgate iCar Pro / Viecar / Veepeak) GATT Service UUIDs
const OBD_BLE_SERVICES = [
  '0000fff0-0000-1000-8000-00805f9b34fb',
  '0000ffe0-0000-1000-8000-00805f9b34fb',
  '000018f0-0000-1000-8000-00805f9b34fb',
  'e7810a71-73ae-499d-8c15-faa9aef0c3f2',
];

export interface ObdReading {
  rpm?: number;
  speedKmh?: number;
  coolantTempC?: number;
  throttlePct?: number;
  engineLoadPct?: number;
  batteryVolts?: number;
  estimatedGear?: number;
  powerCv?: number;
  torqueNm?: number;
}

interface MinimalBleCharacteristic {
  properties: {
    notify?: boolean;
    indicate?: boolean;
    write?: boolean;
    writeWithoutResponse?: boolean;
  };
  startNotifications(): Promise<MinimalBleCharacteristic>;
  addEventListener(type: string, listener: (ev: Event) => void): void;
  writeValue(value: BufferSource): Promise<void>;
  value?: DataView;
}

interface MinimalBleService {
  getCharacteristics(): Promise<MinimalBleCharacteristic[]>;
}

interface MinimalBleServer {
  connected: boolean;
  getPrimaryServices(): Promise<MinimalBleService[]>;
  disconnect(): void;
}

interface MinimalBleDevice {
  name?: string;
  gatt?: {
    connect(): Promise<MinimalBleServer>;
    disconnect(): void;
  };
  addEventListener(type: string, listener: () => void): void;
}

export class Obd2BleClient {
  private server: MinimalBleServer | null = null;
  private writeChar: MinimalBleCharacteristic | null = null;
  private buffer = '';
  private pendingResolve: ((resp: string) => void) | null = null;
  private polling = false;

  public isSupported(): boolean {
    return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
  }

  public async connect(
    onData: (reading: ObdReading) => void,
    onStatus: (msg: string) => void
  ): Promise<string> {
    if (!this.isSupported()) {
      throw new Error(
        'Web Bluetooth is not supported in this browser. Use Chrome/Edge on Android or Desktop, or Bluefy on iOS.'
      );
    }

    onStatus('Scanning for BLE OBD2 (ELM327 / Vgate)...');
    const navBt = (navigator as unknown as {
      bluetooth: {
        requestDevice(opts: unknown): Promise<MinimalBleDevice>;
      };
    }).bluetooth;

    const device = await navBt.requestDevice({
      acceptAllDevices: true,
      optionalServices: OBD_BLE_SERVICES,
    });

    device.addEventListener('gattserverdisconnected', () => {
      this.polling = false;
      onStatus('OBD2 disconnected');
    });

    onStatus(`Connecting to ${device.name || 'OBD2 Adapter'}...`);
    const server = await device.gatt!.connect();
    this.server = server;

    const services = await server.getPrimaryServices();
    let notifyChar: MinimalBleCharacteristic | null = null;
    let writeChar: MinimalBleCharacteristic | null = null;

    for (const svc of services) {
      const chars = await svc.getCharacteristics();
      for (const c of chars) {
        if (!notifyChar && (c.properties.notify || c.properties.indicate)) {
          notifyChar = c;
        }
        if (!writeChar && (c.properties.write || c.properties.writeWithoutResponse)) {
          writeChar = c;
        }
      }
    }

    if (!notifyChar || !writeChar) {
      throw new Error('Could not find ELM327 UART GATT characteristics on this BLE device.');
    }

    this.writeChar = writeChar;
    await notifyChar.startNotifications();
    notifyChar.addEventListener('characteristicvaluechanged', (ev: Event) => {
      const target = ev.target as unknown as MinimalBleCharacteristic;
      if (!target.value) return;
      const chunk = new TextDecoder().decode(target.value);
      this.buffer += chunk;
      if (this.buffer.includes('>')) {
        const full = this.buffer;
        this.buffer = '';
        if (this.pendingResolve) {
          const resolve = this.pendingResolve;
          this.pendingResolve = null;
          resolve(full);
        }
      }
    });

    onStatus('Initializing Toyota Aygo ISO 15765-4 CAN...');
    await this.sendCommand('ATZ', 1500);
    await this.sendCommand('ATE0');
    await this.sendCommand('ATL0');
    await this.sendCommand('ATS0');
    await this.sendCommand('ATSP0'); // Auto protocol (Aygo AB40 uses 11-bit 500kbps CAN)

    const adapterName = device.name || 'BLE OBD2';
    onStatus(`Live: ${adapterName}`);
    this.startPollingLoop(onData, onStatus);
    return adapterName;
  }

  private sendCommand(cmd: string, timeoutMs = 900): Promise<string> {
    if (!this.writeChar) return Promise.resolve('');
    return new Promise((resolve) => {
      const timer = window.setTimeout(() => {
        this.pendingResolve = null;
        resolve(this.buffer);
        this.buffer = '';
      }, timeoutMs);

      this.pendingResolve = (resp: string) => {
        window.clearTimeout(timer);
        resolve(resp);
      };

      const payload = new TextEncoder().encode(`${cmd}\r`);
      this.writeChar!.writeValue(payload).catch(() => {
        window.clearTimeout(timer);
        this.pendingResolve = null;
        resolve('');
      });
    });
  }

  private parseHexBytes(raw: string, prefix: string): number[] | null {
    const cleaned = raw.replace(/[^0-9A-Fa-f]/g, '').toUpperCase();
    const idx = cleaned.indexOf(prefix);
    if (idx === -1) return null;
    const hexAfter = cleaned.slice(idx + prefix.length);
    const bytes: number[] = [];
    for (let i = 0; i + 1 < hexAfter.length; i += 2) {
      bytes.push(parseInt(hexAfter.slice(i, i + 2), 16));
    }
    return bytes;
  }

  private async startPollingLoop(
    onData: (reading: ObdReading) => void,
    onStatus: (msg: string) => void
  ) {
    this.polling = true;
    let tick = 0;
    let latestRpm = 800;
    let latestSpeed = 0;
    let latestLoad = 15;

    while (this.polling && this.server?.connected) {
      try {
        // High-frequency fast PIDs: RPM (010C) + Speed (010D)
        const rpmRaw = await this.sendCommand('010C', 450);
        const rpmBytes = this.parseHexBytes(rpmRaw, '410C');
        if (rpmBytes && rpmBytes.length >= 2) {
          latestRpm = (rpmBytes[0] * 256 + rpmBytes[1]) / 4;
        }

        const spdRaw = await this.sendCommand('010D', 450);
        const spdBytes = this.parseHexBytes(spdRaw, '410D');
        if (spdBytes && spdBytes.length >= 1) {
          latestSpeed = spdBytes[0];
        }

        const thrRaw = await this.sendCommand('0111', 450);
        const thrBytes = this.parseHexBytes(thrRaw, '4111');
        const throttlePct =
          thrBytes && thrBytes.length >= 1 ? (thrBytes[0] * 100) / 255 : undefined;

        let coolantTempC: number | undefined;
        let batteryVolts: number | undefined;

        // Poll slower thermal / voltage PIDs every 6th cycle to keep RPM & Speed snappy
        if (tick % 6 === 0) {
          const loadRaw = await this.sendCommand('0104', 450);
          const loadBytes = this.parseHexBytes(loadRaw, '4104');
          if (loadBytes && loadBytes.length >= 1) {
            latestLoad = (loadBytes[0] * 100) / 255;
          }

          const tempRaw = await this.sendCommand('0105', 450);
          const tempBytes = this.parseHexBytes(tempRaw, '4105');
          if (tempBytes && tempBytes.length >= 1) {
            coolantTempC = tempBytes[0] - 40;
          }

          const voltRaw = await this.sendCommand('ATRV', 450);
          const voltMatch = voltRaw.match(/(\d+\.\d+)/);
          if (voltMatch) {
            batteryVolts = parseFloat(voltMatch[1]);
          }
        }

        const estimatedGear = deduceAygoGear(latestSpeed, latestRpm);
        const dyno = computeDynoAtRpm(latestRpm, latestLoad / 100);

        onData({
          rpm: latestRpm,
          speedKmh: latestSpeed,
          throttlePct,
          engineLoadPct: latestLoad,
          coolantTempC,
          batteryVolts,
          estimatedGear,
          powerCv: dyno.cv,
          torqueNm: dyno.nm,
        });

        tick++;
      } catch {
        onStatus('OBD2 read retry...');
      }
    }
  }

  public disconnect() {
    this.polling = false;
    if (this.server?.connected) {
      this.server.disconnect();
    }
  }
}
