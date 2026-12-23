# Test Results

**Date:** 2026-12-23 | **Device:** one Android emulator, API 34 (Google APIs)
**Host:** Windows 11, 8 GB RAM, Node 26.15.1, Appium 3.9.1, WebdriverIO 9.33.1

| Scenario | Executions | Passed | Failed | Evidence |
|----------|-----------|--------|--------|----------|
| TC1 Wi-Fi (after selector fix) | 9 | 8 | 1 | Latest run: [evidence/allure](evidence/allure/index.html) |
| TC2 Pairing | 0 | - | - | Implemented, not executed |
| TC3 Detector validation | 5 | 5 | 0 | Latest run: [evidence/allure](evidence/allure/index.html) |
| TC3 App switching | 5 | 0 | 5 | [evidence/stability](evidence/stability) |

Download `evidence/allure/index.html` and open it in a browser: GitHub does not render it.

## Performance (seed 42, 20 iterations per run)
| Run (UTC) | p50 | p95 | Slow launches (> 3 s) | No launch time | Black screen samples |
|-----------|-----|-----|-----------------------|----------------|----------------------|
| 14:28 | 1397 ms | 5749 ms | 5 (#1, #4, #8, #16, #17) | 0 | 0 |
| 14:40 | 1233 ms | 3131 ms | 1 (#8) | 0 | 0 |
| 15:27 | 1711 ms | 5226 ms | 4 (#1, #3, #4, #8) | 2 (#16, #17) | 0 |
| 15:35 | 1576 ms | 4377 ms | 5 (#1, #3, #4, #8, #13) | 1 (#16) | 2 (#9: 1979 ms, #17: 1681 ms) |
| 15:40 | 1468 ms | 5131 ms | 5 (#1, #2, #4, #8, #13) | 1 (#16) | 1 (#17: 1492 ms) |

With about 20 samples, p95 equals the slowest launch.

## Findings
1. **Transient black screen while switching apps (TC3), needs investigation.** Seen 3 times in 100
   switches: opening Settings (#9, 15:35) and the dialer (#17, 15:35 and 15:40). All recovered below the
   2 s limit, so they were not counted as incidents. The display had not been turned off. Durations are
   approximate (they include capture time).
   - Evidence from 15:40: [black frame](evidence/stability/2026-12-23T15-40-03-658Z/17-black.png),
     [screen after recovery](evidence/stability/2026-12-23T15-40-03-658Z/17-screen.png) and
     [logcat](evidence/stability/2026-12-23T15-40-03-658Z/17-logcat.txt).
   - The whole frame is pure black, including the status bar. This points to screen composition or
     capture rather than to the app itself; the root cause is not confirmed.
   - Both #17 cases came right after a Maps launch that returned no launch time (finding 3).
   - It resembles the first half of the customer report, but no freeze followed.
   - Next: repeat on real hardware with a Perfetto trace, and film the display to rule out a capture
     artifact.
2. **Slow launches (TC3), probably environment.** 20 of 100 switches exceeded 3 s; 16 of them were the
   first time that target was opened in the run. Iteration 8 (first dialer launch) was slow in all
   runs, and the logs of the last three show its process being created. Host memory was low.
   Next: repeat on real hardware.
3. **Missing launch time (TC3), cause unknown.** Four switches returned no launch time, three of them
   at #16 (Maps). The 15:27 run did not flag its two; the runner now reports `NO_LAUNCH_TIME`.
   The 15:35 screenshot shows Maps on screen, so the app did open.
4. **TC1 failure at 11:33 (local time), cause not confirmed.** The Wi-Fi switch was not displayed
   within 20 s. Leftover navigation state is suspected. The next 4 runs passed.
5. **TC1 failures before the selector fix, test defect.** The test clicked the wrong control.
6. **ANRs during emulator setup, environment.** Android recorded several, the last at 11:11 local
   time, before the first TC3 run.

## Conclusion
- Verified: Wi-Fi control through the UI, and black screen detection.
- Customer issue **not fully reproduced**: three short black screens, with no freeze, ANR or
  crash detected in 100 switches. Short emulator runs can neither confirm nor rule out the defect.
- Not verified: Bluetooth pairing (the host could not sustain two emulators) and iOS (no device).
- Recommendation: keep the issue open; run a 2000+ iteration soak on the real head unit with the
  customer's apps, and run TC2 on two physical devices.
