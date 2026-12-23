const num = (name: string, fallback: number) => Number(process.env[name] ?? fallback);

export const settings = {
  iterations: num('ITERATIONS', 50),
  seed: num('SEED', 42),
  launchLimitMs: num('LAUNCH_LIMIT_MS', 3000),
  blackLimitMs: num('BLACK_LIMIT_MS', 2000),
  captureTimeoutMs: num('CAPTURE_TIMEOUT_MS', 10000),
  // Intents keep the test independent from vendor package names. Add the customer's apps here.
  targets: (process.env.TARGETS ?? [
    '-a android.settings.SETTINGS',
    '-a android.settings.BLUETOOTH_SETTINGS',
    '-a android.intent.action.VIEW -d geo:-23.55,-46.63',
    '-a android.intent.action.VIEW -d https://example.com',
    '-a android.intent.action.DIAL',
    '-a android.intent.action.MAIN -c android.intent.category.HOME',
  ].join(';')).split(';'),
};
