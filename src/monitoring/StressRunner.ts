import { mkdirSync, writeFileSync } from 'node:fs';
import { Adb } from '../core/Adb.js';
import { blackDurationMs, capture } from './blackScreen.js';
import { settings } from './thresholds.js';

export interface Sample {
  iteration: number;
  target: string;
  launchMs: number | null;
  blackMs: number;
  incidents: string[];
}

/** Small seeded PRNG so a failing navigation sequence can be replayed. */
const random = (seed: number) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

export class StressRunner {
  readonly samples: Sample[] = [];
  private readonly dir = `reports/stability/${new Date().toISOString().replace(/[:.]/g, '-')}`;

  constructor(private readonly adb: Adb) {
    mkdirSync(this.dir, { recursive: true });
  }

  run(): Sample[] {
    const next = random(settings.seed);
    for (let i = 1; i <= settings.iterations; i++) {
      const target = settings.targets[Math.floor(next() * settings.targets.length)];
      const sample = this.step(i, target);
      this.samples.push(sample);
      this.save();
      // Short black screens are not incidents, but their evidence matters for the investigation.
      if (sample.incidents.length || sample.blackMs > 0) this.collectEvidence(i);
    }
    return this.samples;
  }

  private step(iteration: number, target: string): Sample {
    const sample: Sample = { iteration, target, launchMs: null, blackMs: 0, incidents: [] };
    try {
      this.adb.shell('logcat -b all -c'); // each iteration keeps its own log
      const output = this.adb.shell(`am start -W ${target}`, 30000);
      const total = output.match(/TotalTime:\s*(\d+)/);
      sample.launchMs = total ? Number(total[1]) : null;
      if (/^Error/m.test(output)) sample.incidents.push('LAUNCH_ERROR');
      else if (sample.launchMs === null) sample.incidents.push('NO_LAUNCH_TIME');
      sample.blackMs = blackDurationMs(this.adb, settings.captureTimeoutMs, (png) =>
        writeFileSync(`${this.dir}/${iteration}-black.png`, png));
      if ((sample.launchMs ?? 0) > settings.launchLimitMs) sample.incidents.push('SLOW_LAUNCH');
      if (sample.blackMs > settings.blackLimitMs) sample.incidents.push('BLACK_SCREEN');
      const log = this.adb.shell('logcat -d -b main,system,crash -t 2000');
      if (log.includes('ANR in ')) sample.incidents.push('ANR');
      if (log.includes('FATAL EXCEPTION')) sample.incidents.push('CRASH');
    } catch (error) {
      sample.incidents.push(`UNRESPONSIVE: ${(error as Error).message.split('\n')[0]}`);
    }
    return sample;
  }

  private collectEvidence(iteration: number) {
    const save = (name: string, read: () => Buffer | string) => {
      try {
        writeFileSync(`${this.dir}/${iteration}-${name}`, read());
      } catch {
        // A frozen device may refuse a command; keep collecting the others.
      }
    };
    save('screen.png', () => capture(this.adb, settings.captureTimeoutMs));
    save('logcat.txt', () => this.adb.raw(['logcat', '-d']));
    save('meminfo.txt', () => this.adb.shell('dumpsys meminfo'));
    save('cpuinfo.txt', () => this.adb.shell('dumpsys cpuinfo'));
    save('gfxinfo.txt', () => this.adb.shell('dumpsys gfxinfo'));
  }

  private save() {
    const rows = this.samples.map((s) =>
      [s.iteration, `"${s.target}"`, s.launchMs ?? '', s.blackMs, `"${s.incidents.join('|')}"`].join(','));
    writeFileSync(`${this.dir}/metrics.csv`,
      ['iteration,target,launch_ms,black_ms,incidents', ...rows].join('\n'));
    const times = this.samples.flatMap((s) => (s.launchMs ? [s.launchMs] : [])).sort((a, b) => a - b);
    const pct = (p: number) => times[Math.max(0, Math.ceil(times.length * p) - 1)] ?? null;
    writeFileSync(`${this.dir}/summary.json`, JSON.stringify({
      seed: settings.seed,
      iterations: this.samples.length,
      launchP50Ms: pct(0.5),
      launchP95Ms: pct(0.95),
      failedIterations: this.samples.filter((s) => s.incidents.length).length,
    }, null, 2));
  }
}
