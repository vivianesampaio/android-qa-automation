import { Given, When, Then } from '@wdio/cucumber-framework';
import { browser } from '@wdio/globals';
import assert from 'node:assert/strict';
import { HEAD_UNIT } from '../../config/shared.js';
import { Adb } from '../core/Adb.js';
import { WifiScreen } from '../screens/WifiScreen.js';

const adb = new Adb(HEAD_UNIT);
const waitForWifi = (state: string) =>
  browser.waitUntil(async () => adb.isWifiEnabled() === (state === 'enabled'), {
    timeout: 20000,
    timeoutMsg: `Wi-Fi did not become ${state}`,
  });

Given('Wi-Fi is {string}', async (state: string) => {
  adb.setWifi(state === 'enabled');
  await waitForWifi(state);
});

When('the user taps the Wi-Fi switch in Settings', async () => {
  adb.shell('am start -W -a android.settings.WIFI_SETTINGS');
  await new WifiScreen(browser).toggle();
});

Then('Wi-Fi should be {string}', async (state: string) => {
  await waitForWifi(state);
  assert.equal(adb.isWifiEnabled(), state === 'enabled');
});
