Feature: Verify a Simbrief user ID

  Scenario: As a cabin crew I can verify a Simbrief user ID and see its most recent flight
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/simbrief/987654"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "simbriefUserId": "987654",
        "latestFlight": {
          "callsign": "DLH0400",
          "origin": {
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "city": "Frankfurt",
            "name": "FRANKFURT INTL"
          },
          "destination": {
            "icaoCode": "EPWA",
            "iataCode": "WAW",
            "city": "Warsaw",
            "name": "WARSAW CHOPIN"
          },
          "aircraft": {
            "registration": "D-AIRC",
            "type": "A320",
            "name": "A320-200",
            "seats": null
          },
          "passengers": 148,
          "scheduledOffBlockTime": "2026-08-16T14:47:00.000Z",
          "scheduledOnBlockTime": "2026-08-16T16:47:00.000Z",
          "generatedAt": "2026-08-16T15:01:57.000Z"
        }
      }
      """

  Scenario: As an admin I can verify a Simbrief user ID
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/user/simbrief/987654"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "simbriefUserId": "987654",
        "latestFlight": {
          "callsign": "DLH0400",
          "origin": {
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "city": "Frankfurt",
            "name": "FRANKFURT INTL"
          },
          "destination": {
            "icaoCode": "EPWA",
            "iataCode": "WAW",
            "city": "Warsaw",
            "name": "WARSAW CHOPIN"
          },
          "aircraft": {
            "registration": "D-AIRC",
            "type": "A320",
            "name": "A320-200",
            "seats": null
          },
          "passengers": 148,
          "scheduledOffBlockTime": "2026-08-16T14:47:00.000Z",
          "scheduledOnBlockTime": "2026-08-16T16:47:00.000Z",
          "generatedAt": "2026-08-16T15:01:57.000Z"
        }
      }
      """

  Scenario: The latest flight gives the seats of the cabin layout the fleet holds for its aircraft
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "de-321"
      }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/user/simbrief/123456"
    Then the response status should be 200
    And the response body property "latestFlight.aircraft" should contain:
      """json
      {
        "registration": "D-AIMC",
        "type": "A339",
        "name": "@any",
        "seats": 220
      }
      """
    And the response body property "latestFlight.passengers" should contain:
      """json
      348
      """
    And I set database to initial state

  Scenario: As a cabin crew I am told when Simbrief does not know the user ID
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/simbrief/999999"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "SimBrief account with given ID does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As an unauthorized user I cannot verify a Simbrief user ID
    When I send a "GET" request to "/api/v1/user/simbrief/987654"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
