Feature: Report the Transponder's status to the flight page

  Scenario: As a cabin crew on the Transponder my status reaches the flight page
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "b3899775-278e-4496-add1-21385a13d93e"
    Then I should receive flight event history within 2000ms
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/transponder-status" with body:
      """json
      {
        "simulator": "connected",
        "gsx": "searching"
      }
      """
    Then the response status should be 204
    And I should receive 1 transponder status message within 2000ms
    And the last received transponder status should be:
      """json
      {
        "flightId": "b3899775-278e-4496-add1-21385a13d93e",
        "simulator": "connected",
        "gsx": "searching",
        "localFeedPort": null,
        "ageSeconds": 0
      }
      """
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/transponder-status" with body:
      """json
      {
        "simulator": "connected",
        "gsx": "connected",
        "localFeedPort": 47744
      }
      """
    Then the response status should be 204
    And I should receive 2 transponder status messages within 2000ms
    And the last received transponder status should be:
      """json
      {
        "flightId": "b3899775-278e-4496-add1-21385a13d93e",
        "simulator": "connected",
        "gsx": "connected",
        "localFeedPort": 47744,
        "ageSeconds": 0
      }
      """

  Scenario: As a cabin crew opening the flight page I see the status my Transponder last reported
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/transponder-status" with body:
      """json
      {
        "simulator": "disconnected",
        "gsx": "off"
      }
      """
    Then the response status should be 204
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "b3899775-278e-4496-add1-21385a13d93e"
    Then I should receive flight event history within 2000ms
    And I should receive 1 transponder status message within 2000ms
    And the last received transponder status should be:
      """json
      {
        "flightId": "b3899775-278e-4496-add1-21385a13d93e",
        "simulator": "disconnected",
        "gsx": "off",
        "localFeedPort": null,
        "ageSeconds": 0
      }
      """

  Scenario: As a cabin crew in the browser I can't report a Transponder status
    Given I am signed in as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/transponder-status" with body:
      """json
      {
        "simulator": "connected",
        "gsx": "connected"
      }
      """
    Then the response status should be 403

  Scenario: As a cabin crew I can't report a Transponder status for a flight I'm not the captain of
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/11087d20-ead0-4b7e-97ee-f1ef0ea29e4f/transponder-status" with body:
      """json
      {
        "simulator": "connected",
        "gsx": "connected"
      }
      """
    Then the response status should be 403

  Scenario: As a cabin crew I can't report a Transponder status for a flight that doesn't exist
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/00000000-0000-4000-8000-000000000000/transponder-status" with body:
      """json
      {
        "simulator": "connected",
        "gsx": "connected"
      }
      """
    Then the response status should be 404

  Scenario Outline: As a cabin crew on the Transponder my status must name a known state
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/transponder-status" with body:
      """json
      <body>
      """
    Then the response status should be 400

    Examples:
      | body                                                                       |
      | { "simulator": "connected" }                                               |
      | { "gsx": "connected" }                                                     |
      | { "simulator": "paused", "gsx": "connected" }                              |
      | { "simulator": "connected", "gsx": "detected" }                            |
      | { "simulator": "connected", "gsx": "connected", "localFeedPort": 80 }      |
      | { "simulator": "connected", "gsx": "connected", "localFeedPort": 65536 }   |
      | { "simulator": "connected", "gsx": "connected", "localFeedPort": "47744" } |
