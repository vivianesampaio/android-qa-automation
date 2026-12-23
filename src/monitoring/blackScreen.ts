import { PNG } from 'pngjs';
import { Adb } from '../core/Adb.js';

/** True when at least 98% of the sampled pixels are almost black. */
export function isBlack(png: Buffer): boolean {
  const { data } = PNG.sync.read(png);
  let dark = 0;
  let total = 0;
  for (let i = 0; i < data.length; i += 4 * 50) {
    total++;
    if (data[i] < 12 && data[i + 1] < 12 && data[i + 2] < 12) dark++;
  }
  return dark / total >= 0.98;
}

export const capture = (adb: Adb, timeoutMs: number) =>
  adb.raw(['exec-out', 'screencap', '-p'], timeoutMs);

/**
 * Returns how long the screen stays black, sampling until it recovers or maxMs is reached.
 * The first black frame goes to onBlack, because the screen may recover before evidence is collected.
 */
export function blackDurationMs(
  adb: Adb, timeoutMs: number, onBlack: (png: Buffer) => void, maxMs = 15000,
): number {
  const start = Date.now();
  let duration = 0;
  while (duration < maxMs) {
    const png = capture(adb, timeoutMs);
    if (!isBlack(png)) break;
    if (duration === 0) onBlack(png);
    duration = Date.now() - start;
  }
  return duration;
}
