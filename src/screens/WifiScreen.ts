import { SettingsScreen } from './SettingsScreen.js';

export class WifiScreen extends SettingsScreen {
  async toggle() {
    // Find the "Wi-Fi" label (any hyphen character), then the switch in the same row.
    const label = '//*[starts-with(@text,"Wi") and substring(@text,4)="Fi"]';
    const row = `${label}/ancestor::*[.//*[@checkable="true"]][1]`;
    await this.tap(this.driver.$(`${row}//*[@checkable="true"]`));
  }
}