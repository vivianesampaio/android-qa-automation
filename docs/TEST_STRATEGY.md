# Test Strategy and Execution Plan

## 1. Scope
| ID | Scenario | Automation | Oracle (how we know it passed) |
|----|----------|------------|--------------------------------|
| TC1 | Toggle Wi-Fi on/off | Appium UI + adb setup | `cmd wifi status` |
| TC2 | Bluetooth pairing, head unit and phone | Appium multiremote | bonded list on both devices |
| TC3 | Black screen / freeze while switching apps | adb soak runner | launch time, black duration, ANR, crash |

Manual or hardware-in-the-loop (not automated here): audio quality, real RF range and interference,
physical buttons, touch feel, boot under vehicle voltage conditions, iOS pairing.

## 2. Approach
- BDD (Gherkin) describes behavior; step definitions orchestrate; screen objects own the UI;
  `core/Adb` owns device commands; `monitoring` owns metrics.
- Arrange and assert through adb (fast, deterministic); act through the UI (real user path).
- No fixed sleeps in UI flows: explicit waits only.

## 3. Execution plan
1. Environment check (`adb devices`).
2. TC1 as smoke test.
3. TC2 with both devices unpaired.
4. TC3: detector validation, short run (`ITERATIONS=20`), then soak (2000+ iterations).
5. Analyze evidence and report (see RESULTS.md).

Entry criteria: devices online, English locale, screen unlocked.
Exit criteria: all scenarios executed, every failure with evidence and a classification
(product defect, test defect or environment).

## 4. Coordinating Android system, Android phone and iPhone
A single test runner is the orchestrator. It opens one Appium session per device and owns the
synchronization: each step waits for an observable state before the next device acts.

```
Cucumber + WebdriverIO (orchestrator)
 |- headUnit session -> UiAutomator2 driver -> Android head unit
 |- phone session    -> UiAutomator2 driver -> Android phone
 '- iphone session   -> XCUITest driver     -> iPhone   (design only, not implemented)
```
- Unique ports per device (`systemPort` on Android, `wdaLocalPort` on iOS).
- Phone actions would sit behind one contract (`allowDiscoverable`, `confirmPairing`) with an
  Android and an iOS implementation, so the feature file does not change.
- iOS needs macOS, Xcode, a signed WebDriverAgent and a physical iPhone, because the iOS Simulator
  has no Bluetooth. iOS has no adb equivalent here: assertions would use the UI and the head unit side.
- In CI: a self-hosted agent with the devices attached (a test bench) and a device lock per run.

## 5. Customer issue (TC3): investigation method
1. Collect facts: software version, apps involved, navigation sequence, uptime, temperature,
   connected phone, network, free storage, time of occurrence.
2. Reproduce with a seeded random app-switching sequence (replayable), using the customer's apps.
3. Add stress factors one at a time: long uptime, low memory, poor network, connected phone,
   incoming call, navigation running.
4. Monitor launch time, black screen duration, ANR, crashes, unresponsiveness; save logcat,
   meminfo, cpuinfo and gfxinfo at the failure.
5. Deep dive: `adb bugreport`, ANR traces and a Perfetto trace for main thread blocks,
   low memory killer activity and rendering stalls.
6. After the fix, run the same seed and iteration count to compare.

Default thresholds (assumptions, to be agreed with the product team): launch > 3 s,
black screen > 2 s.

## 6. Risks and limitations
- Emulator results do not represent head unit hardware performance.
- Settings UI differs across Android versions and vendors: only screen objects should change.
- TC3 samples through screencap, so very short black frames can be missed.
- The black screen check can flag legitimately black content: review the saved screenshot.
