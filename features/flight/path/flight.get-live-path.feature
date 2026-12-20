Feature: Get the live track the receiver holds for a flight

  Scenario: As a visitor I get a public flight's live track
    Given I am signed out
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/live-path"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "callsign": "AAL4908",
          "date": "2026-01-01T12:55:00.000Z",
          "latitude": 42.36454,
          "longitude": -71.01663,
          "altitude": 0,
          "verticalRate": 0,
          "groundSpeed": 0,
          "track": 0,
          "isOnGround": true,
          "squawk": "1000",
          "alert": false,
          "emergency": false,
          "spi": false
        }
      ]
      """

  Scenario: As a visitor I get a link-only flight's live track
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/tracking" with body:
      """json
      {
        "tracking": "private"
      }
      """
    Then the response status should be 204
    Given I am signed out
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/live-path"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "callsign": "AAL4908",
          "date": "2026-01-01T12:55:00.000Z",
          "latitude": 42.36454,
          "longitude": -71.01663,
          "altitude": 0,
          "verticalRate": 0,
          "groundSpeed": 0,
          "track": 0,
          "isOnGround": true,
          "squawk": "1000",
          "alert": false,
          "emergency": false,
          "spi": false
        }
      ]
      """
    And I set database to initial state

  Scenario: As a visitor I cannot get a hidden flight's live track, while a signed-in pilot can
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/tracking" with body:
      """json
      {
        "tracking": "disabled"
      }
      """
    Then the response status should be 204
    Given I am signed out
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/live-path"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Flight with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/live-path"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "callsign": "AAL4908",
          "date": "2026-01-01T12:55:00.000Z",
          "latitude": 42.36454,
          "longitude": -71.01663,
          "altitude": 0,
          "verticalRate": 0,
          "groundSpeed": 0,
          "track": 0,
          "isOnGround": true,
          "squawk": "1000",
          "alert": false,
          "emergency": false,
          "spi": false
        }
      ]
      """
    And I set database to initial state

  Scenario: A flight that hasn't checked in gets no live track, even when the receiver holds one under its callsign
    Given I am signed out
    When I send a "GET" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/live-path"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: A closed flight gets no live track; its stored path is the record
    Given I am signed out
    When I send a "GET" request to "/api/v1/flight/d085c107-308d-48e6-9c93-beca6552a8a3/live-path"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: I cannot get the live track of a flight that doesn't exist
    Given I am signed out
    When I send a "GET" request to "/api/v1/flight/6f1d1a8e-2c55-4a3f-9d8e-0b7c4e2f1a33/live-path"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Flight with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """
