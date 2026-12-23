import { Before, After } from '@wdio/cucumber-framework';
import { HEAD_UNIT, PHONE } from '../../config/shared.js';
import { Adb } from '../core/Adb.js';

const headUnit = new Adb(HEAD_UNIT);
const phone = new Adb(PHONE);

// Apps opened by the tests. Closing them discards the previous navigation.
const APPS = [
  'com.android.settings',
  'com.android.chrome',
  'com.google.android.apps.maps',
  'com.google.android.dialer',
];

function reset(device: Adb) {
  device.shell('input keyevent KEYCODE_WAKEUP');
  device.shell('wm dismiss-keyguard');
  APPS.forEach((app) => device.shell(`am force-stop ${app}`));
  device.shell('input keyevent KEYCODE_HOME');
}

Before(() => reset(headUnit));
After(() => {
  headUnit.setWifi(true); // default state of the test bench
  reset(headUnit);
});

Before({ tags: '@pairing' }, () => reset(phone));
After({ tags: '@pairing' }, () => reset(phone));
