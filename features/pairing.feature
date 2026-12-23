Feature: Bluetooth pairing between head unit and smartphone

  @pairing
  Scenario: Head unit pairs with a discoverable phone
    Given Bluetooth is enabled on both devices
    And the devices are not paired
    And the phone is discoverable
    When the head unit requests pairing with the phone
    And both users confirm the pairing request
    Then each device should list the other as bonded
