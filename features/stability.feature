Feature: Stability and performance while switching applications

  @stability
  Scenario: Black screen detector is able to detect a black screen
    When the display is forced off
    Then the detector should report a black screen

  @stability
  Scenario: No black screen, freeze, crash or ANR during repeated app switching
    Given device logs are cleared
    When the user switches between applications repeatedly
    Then no stability incident should be recorded
