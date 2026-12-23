Feature: Native Wi-Fi control

  @wifi
  Scenario Outline: User changes Wi-Fi from <initial> to <expected>
    Given Wi-Fi is "<initial>"
    When the user taps the Wi-Fi switch in Settings
    Then Wi-Fi should be "<expected>"

    Examples:
      | initial  | expected |
      | disabled | enabled  |
      | enabled  | disabled |
