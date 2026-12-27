Feature: The state an aircraft takes from its flights

  Scenario: Planning a flight leaves an aircraft in the air in cruise
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/" with body:
      """json
      {
        "flightNumber": "AA990",
        "callsign": "AAL990",
        "isEtops": false,
        "aircraftId": "8694eb6d-83e4-4f24-8a72-b67523b4d6bf",
        "departureAirportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "destinationAirportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
        "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-02 12:00",
            "takeoffTime": "2026-01-02 12:15",
            "arrivalTime": "2026-01-02 21:00",
            "onBlockTime": "2026-01-02 21:10"
          }
        },
        "loadsheet": null
      }
      """
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/aircraft/8694eb6d-83e4-4f24-8a72-b67523b4d6bf"
    Then the response status should be 200
    And the response body property "currentState" should contain:
      """json
      "cruise"
      """
    And I set database to initial state

  Scenario: Cancelling a flight leaves the aircraft planned while it has another planned flight
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/" with body:
      """json
      {
        "flightNumber": "AA990",
        "callsign": "AAL990",
        "isEtops": false,
        "aircraftId": "e7c6c5e3-84ff-4c5b-a40c-79f178c5b379",
        "departureAirportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "destinationAirportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
        "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-02 12:00",
            "takeoffTime": "2026-01-02 12:15",
            "arrivalTime": "2026-01-02 21:00",
            "onBlockTime": "2026-01-02 21:10"
          }
        },
        "loadsheet": null
      }
      """
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/aircraft/e7c6c5e3-84ff-4c5b-a40c-79f178c5b379"
    Then the response status should be 200
    And the response body property "currentState" should contain:
      """json
      "checked_in"
      """
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/cancel" with body:
      """json
      { "reason": "simulator_crashed" }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/aircraft/e7c6c5e3-84ff-4c5b-a40c-79f178c5b379"
    Then the response status should be 200
    And the response body property "currentState" should contain:
      """json
      "planned"
      """
    And I set database to initial state

  Scenario: Cancelling an aircraft's only flight makes the aircraft idle
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/cancel" with body:
      """json
      { "reason": "simulator_crashed" }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/aircraft/e7c6c5e3-84ff-4c5b-a40c-79f178c5b379"
    Then the response status should be 200
    And the response body property "currentState" should contain:
      """json
      "idle"
      """
    And I set database to initial state

  Scenario: Closing a flight leaves the aircraft planned while it has another planned flight
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/" with body:
      """json
      {
        "flightNumber": "AA990",
        "callsign": "AAL990",
        "isEtops": false,
        "aircraftId": "69811511-fa34-4837-ab5d-dd480aeab8b6",
        "departureAirportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "destinationAirportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
        "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-02 12:00",
            "takeoffTime": "2026-01-02 12:15",
            "arrivalTime": "2026-01-02 21:00",
            "onBlockTime": "2026-01-02 21:10"
          }
        },
        "loadsheet": null
      }
      """
    Then the response status should be 201
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/38644393-deee-434d-bfd1-7242abdbc4e1/close" with body:
      """json
      { "actualFuelBurned": 10.2 }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/aircraft/69811511-fa34-4837-ab5d-dd480aeab8b6"
    Then the response status should be 200
    And the response body property "currentState" should contain:
      """json
      "planned"
      """
    And I set database to initial state
