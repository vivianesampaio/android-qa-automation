# Android Automotive QA Automation

Stack: TypeScript, WebdriverIO 9, Cucumber, Appium 3 (UiAutomator2), adb, Allure.

## Requirements
- Node.js 26 (version used), JDK 17, Android Studio (SDK, platform-tools, emulator)
- `ANDROID_HOME` and `JAVA_HOME` set; `platform-tools` and `emulator` in `PATH`
- Two AVDs, API 34, Google APIs image, English (US). Emulators share virtual Bluetooth (netsim).

## Run
```bash
npm install
adb devices              # expects emulator-5554 and emulator-5556
npm run test:wifi
npm run test:pairing
npm run test:stability   # ITERATIONS=2000 SEED=7 for a soak run
npm run report
```
PowerShell: `$env:ITERATIONS=2000; npm run test:stability`

Other device ids: set `HEAD_UNIT_UDID` and `PHONE_UDID`.

## Structure
```
features/        business behavior (Gherkin)
src/steps/       orchestration
src/screens/     screen objects (UI selectors)
src/core/        adb access
src/monitoring/  stability and performance
config/          WebdriverIO configurations
docs/            strategy and results
docs/evidence/   Allure report and stability metrics
```
The phone emulator stands in for the smartphone and a second emulator for the car system.

## Status
TC1 and TC3 were executed on one emulator. TC2 (pairing) is implemented but was not executed: the host
could not sustain two emulators. See [docs/RESULTS.md](docs/RESULTS.md).
