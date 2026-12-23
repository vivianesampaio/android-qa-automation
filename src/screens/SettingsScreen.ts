/** Base screen object: receives the driver, so it works with any device instance. */
export class SettingsScreen {
  constructor(protected readonly driver: WebdriverIO.Browser) {}

  protected byText(regex: string) {
    return this.driver.$(`android=new UiSelector().textMatches("(?i)${regex}")`);
  }

  protected async tap(element: ReturnType<SettingsScreen['byText']>, timeout = 20000) {
    const el = await element;
    await el.waitForDisplayed({ timeout });
    await el.click();
  }
}
