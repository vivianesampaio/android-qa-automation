import { Given, When, Then } from '@wdio/cucumber-framework';
import assert from 'node:assert/strict';
import { HEAD_UNIT } from '../../config/shared.js';
import { Adb } from '../core/Adb.js';
import { capture, isBlack } from '../monitoring/blackScreen.js';
import { Sample, StressRunner } from '../monitoring/StressRunner.js';
import { settings } from '../monitoring/thresholds.js';

const adb = new Adb(HEAD_UNIT);
let samples: Sample[] = [];
let detected = false;

When('the display is forced off', async () => {
  adb.shell('input keyevent KEYCODE_SLEEP');
  await new Promise((resolve) => setTimeout(resolve, 2000));
  detected = isBlack(capture(adb, settings.captureTimeoutMs));
  adb.shell('input keyevent KEYCODE_WAKEUP');
  adb.shell('wm dismiss-keyguard');
});

Then('the detector should report a black screen', () => assert.ok(detected));

Given('device logs are cleared', () => {
  adb.shell('input keyevent KEYCODE_HOME'); // known starting state
  adb.shell('logcat -b all -c');
});

When('the user switches between applications repeatedly', () => {
  samples = new StressRunner(adb).run();
});

Then('no stability incident should be recorded', () => {
  const failed = samples.filter((s) => s.incidents.length);
  assert.equal(failed.length, 0,
    failed.map((s) => `#${s.iteration} ${s.incidents.join(',')}`).join('; '));
});
