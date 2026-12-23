import { execFileSync } from 'node:child_process';

/** Thin wrapper around adb for one device: used for setup, assertions and diagnostics. */
export class Adb {
  constructor(readonly udid: string) {}

  raw(args: string[], timeoutMs = 30000): Buffer {
    return execFileSync('adb', ['-s', this.udid, ...args], {
      timeout: timeoutMs,
      maxBuffer: 64 * 1024 * 1024,
    });
  }

  shell(command: string, timeoutMs?: number): string {
    return this.raw(['shell', command], timeoutMs).toString().trim();
  }

  isWifiEnabled(): boolean {
    return /Wifi is enabled/i.test(this.shell('cmd wifi status'));
  }

  setWifi(enabled: boolean): void {
    this.shell(`svc wifi ${enabled ? 'enable' : 'disable'}`);
  }

  enableBluetooth(): void {
    this.shell('cmd bluetooth_manager enable');
  }

  bluetoothName(): string {
    return this.shell('settings get secure bluetooth_name');
  }

  bondedDevices(): string {
    const dump = this.shell('dumpsys bluetooth_manager');
    return dump.match(/Bonded devices:\s*\n((?:[ \t]+\S.*\n?)*)/)?.[1] ?? '';
  }
}
