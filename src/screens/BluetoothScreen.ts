import { SettingsScreen } from './SettingsScreen.js';

export class BluetoothScreen extends SettingsScreen {
  async allowDiscoverable() {
    await this.tap(this.byText('^allow$'));
  }

  async requestPairing(deviceName: string) {
    const pairNew = await this.byText('.*pair new device.*');
    if (await pairNew.waitForDisplayed({ timeout: 5000 }).catch(() => false)) await pairNew.click();
    const name = deviceName.replace(/[.*+?^${}()|[\]\\]/g, '.');
    await this.tap(this.byText(`^${name}$`), 60000);
  }

  async confirmPairing() {
    await this.tap(this.byText('^pair$'), 30000);
  }
}
