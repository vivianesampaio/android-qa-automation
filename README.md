# Android Automotive QA Automation

Stack: TypeScript, WebdriverIO 9, Cucumber, Appium 3 (UiAutomator2), adb, Allure.

## Environment setup (once)
These steps use Windows and PowerShell, where the project was developed.

1. Install [Node.js](https://nodejs.org) (version used: 26), JDK 17 and
   [Android Studio](https://developer.android.com/studio).
2. In Android Studio, open **SDK Manager > SDK Tools** and install *Android SDK Platform-Tools* and
   *Android Emulator*.
3. Set the environment variables, then open a new terminal:
   - `ANDROID_HOME`: the SDK folder, usually `%LOCALAPPDATA%\Android\Sdk`
   - `JAVA_HOME`: the JDK 17 folder
   - `PATH`: add `%ANDROID_HOME%\platform-tools` and `%ANDROID_HOME%\emulator`
4. In **Device Manager**, create two virtual phones with the **API 34, Google APIs (x86_64)** image:
   - `HeadUnit`: stands in for the car system (all tests)
   - `Phone`: stands in for the smartphone (pairing test only)
5. Keep both emulators in English (US), because some selectors use the text on the screen.
6. Get the project and install its dependencies. Appium and its Android driver are included:
   ```powershell
   git clone https://github.com/vivianesampaio/android-qa-automation.git
   cd android-qa-automation
   npm install
   ```

## Running the tests
1. Start the car emulator and leave this terminal open:
   ```powershell
   emulator -avd HeadUnit -port 5554
   ```
2. In a second terminal, in the project folder, check that it is ready:
   ```powershell
   adb devices                                             # emulator-5554   device
   adb -s emulator-5554 shell getprop sys.boot_completed   # 1
   ```
3. Run TC1 and TC3. The Appium server starts and stops automatically:
   ```powershell
   npm run test:wifi
   $env:ITERATIONS=20; npm run test:stability
   ```
   Do not touch the emulator during the run. TC3 fails when an app takes more than 3 s to open, which is
   common on a computer with little memory. See [docs/RESULTS.md](docs/RESULTS.md).
4. Open the report:
   ```powershell
   npm run report
   ```
   TC3 also saves metrics, screenshots and logs in `reports/stability`.

### TC2: pairing (two emulators)
Needs more memory: 8 GB was not enough on the development machine.

1. With `HeadUnit` running, start the phone in another terminal:
   ```powershell
   emulator -avd Phone -port 5556
   ```
2. Give the phone a different Bluetooth name (**Settings > Connected devices > Connection preferences >
   Bluetooth > Device name**). The test finds the phone by its name.
3. Make sure the two devices are not paired, then run:
   ```powershell
   npm run test:pairing
   ```

### Options
| Variable | Default | Purpose |
|----------|---------|---------|
| `ITERATIONS` | 50 | Number of app switches in TC3 (2000+ for a soak run) |
| `SEED` | 42 | Repeats the same sequence of apps |
| `HEAD_UNIT_UDID` | emulator-5554 | Car device id |
| `PHONE_UDID` | emulator-5556 | Phone device id |

### Troubleshooting
| Problem | What to do |
|---------|------------|
| `adb` or `emulator` is not recognized | Check `PATH` and open a new terminal |
| Device is `offline` or missing | Wait for the boot to finish, then run `adb devices` again |
| `local port #8200 is busy` | Close old test runs, or restart the emulator |
| "System UI isn't responding" | Wait or restart the emulator, and close other programs |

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
