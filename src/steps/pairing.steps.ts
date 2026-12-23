import { Given, When, Then } from '@wdio/cucumber-framework';
import { multiremotebrowser } from '@wdio/globals';
import assert from 'node:assert/strict';
import { HEAD_UNIT, PHONE } from '../../config/shared.js';
import { Adb } from '../core/Adb.js';
import { BluetoothScreen } from '../screens/BluetoothScreen.js';

const headUnit = new Adb(HEAD_UNIT);
const phone = new Adb(PHONE);
const screen = (name: 'headUnit' | 'phone') =>
  new BluetoothScreen(multiremotebrowser.getInstance(name));

Given('Bluetooth is enabled on both devices', () => {
  headUnit.enableBluetooth();
  phone.enableBluetooth();
});

Given('the devices are not paired', () => {
  assert.ok(!headUnit.bondedDevices().includes(phone.bluetoothName()),
    'Precondition failed: forget the phone on the head unit first');
  assert.ok(!phone.bondedDevices().includes(headUnit.bluetoothName()),
    'Precondition failed: forget the head unit on the phone first');
});

Given('the phone is discoverable', async () => {
  phone.shell('am start -a android.bluetooth.adapter.action.REQUEST_DISCOVERABLE');
  await screen('phone').allowDiscoverable();
});

When('the head unit requests pairing with the phone', async () => {
  headUnit.shell('am start -W -a android.settings.BLUETOOTH_SETTINGS');
  await screen('headUnit').requestPairing(phone.bluetoothName());
});

When('both users confirm the pairing request', async () => {
  await Promise.all([screen('headUnit').confirmPairing(), screen('phone').confirmPairing()]);
});

Then('each device should list the other as bonded', async () => {
  await multiremotebrowser.getInstance('headUnit').waitUntil(
    async () =>
      headUnit.bondedDevices().includes(phone.bluetoothName()) &&
      phone.bondedDevices().includes(headUnit.bluetoothName()),
    { timeout: 30000, timeoutMsg: 'Bond was not created on both devices' },
  );
});
