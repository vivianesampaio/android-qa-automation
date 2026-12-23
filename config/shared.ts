export const HEAD_UNIT = process.env.HEAD_UNIT_UDID ?? 'emulator-5554';
export const PHONE = process.env.PHONE_UDID ?? 'emulator-5556';

export const capabilitiesFor = (udid: string, systemPort: number) => ({
  platformName: 'Android',
  'appium:automationName': 'UiAutomator2',
  'appium:udid': udid,
  'appium:systemPort': systemPort, // must be unique per device
  'appium:noReset': true,
  'appium:newCommandTimeout': 600,
});

export const common = {
  runner: 'local' as const,
  hostname: '127.0.0.1',
  port: 4723,
  maxInstances: 1,
  logLevel: 'warn' as const,
  services: ['appium'],
  framework: 'cucumber',
  reporters: ['spec', ['allure', { outputDir: 'reports/allure-results' }]] as any,
};
