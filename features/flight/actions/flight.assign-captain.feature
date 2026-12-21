Feature: Assign the captain of a ready flight

  Scenario: As an admin I cannot assign the captain
    Given I am signed in as "admin"
    When I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "725f5df2-0c78-4fe8-89a2-52566c89cf7f" }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As a cabin crew I cannot assign the captain
    Given I am signed in as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "fcf6f4bc-290d-43a9-843c-409cd47e143d" }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As operations I give a ready flight to another pilot, who alone can then check in
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "23952e79-6b38-49ed-a1db-bd4d9b3cedab"
    Then I should receive flight event history within 2000ms
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "725f5df2-0c78-4fe8-89a2-52566c89cf7f" }
      """
    Then the response status should be 200
    And the response body property "status" should contain:
      """json
      "ready"
      """
    And the response body property "pilot" should contain:
      """json
      {
        "id": "725f5df2-0c78-4fe8-89a2-52566c89cf7f",
        "name": "Alan Doe",
        "pilotLicenseId": "UK-34560",
        "totalFlightTime": 0
      }
      """
    And I should receive a live flight event of type "flight.captain-assigned" within 2000ms
    When I send a "GET" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/events"
    Then the response status should be 200
    And the response body property "3" should contain:
      """json
      {
        "id": "@uuid",
        "scope": "operations",
        "type": "flight.captain-assigned",
        "payload": { "captainId": "725f5df2-0c78-4fe8-89a2-52566c89cf7f" },
        "actor": {
          "id": "721ab705-8608-4386-86b4-2f391a3655a7",
          "name": "Alice Doe"
        },
        "createdAt": "@date('within 1 minute from now')"
      }
      """
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 403
    Given I am signed in as "Alan Doe"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    And I set database to initial state

  Scenario: As operations I give a captain to a flight released before captains were assigned
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/captain" with body:
      """json
      { "captainId": "629be07f-5e65-429a-9d69-d34b99185f50" }
      """
    Then the response status should be 200
    And the response body property "pilot" should contain:
      """json
      {
        "id": "629be07f-5e65-429a-9d69-d34b99185f50",
        "name": "Michael Doe",
        "pilotLicenseId": "UK-98540",
        "totalFlightTime": 0
      }
      """
    And I set database to initial state

  Scenario: As operations I cannot give a flight to anyone but a pilot
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "381334df-1e3c-41f5-8513-0e2de3c1662f" }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Only a pilot can be the captain of a flight.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As operations I cannot give a flight to a user that does not exist
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "6a0f4c1e-2b7d-4e95-8c3a-1f9d7b2e5a40" }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "User with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As operations I cannot assign the captain of a flight not released yet
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/flight/e91e13a9-09d8-48bf-8453-283cef467b88/captain" with body:
      """json
      { "captainId": "725f5df2-0c78-4fe8-89a2-52566c89cf7f" }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot assign a captain. Flight is not in ready status.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As operations I cannot assign the captain once the pilot checked in
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/flight/48760636-9520-4863-b32f-f3618556feb7/captain" with body:
      """json
      { "captainId": "725f5df2-0c78-4fe8-89a2-52566c89cf7f" }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot assign a captain. Flight is not in ready status.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As operations I cannot assign a captain without naming one
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      {}
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "message": "Request validation failed.",
        "error": "Bad Request",
        "statusCode": 400,
        "violations": {
          "captainId": ["captainId must be a UUID"]
        }
      }
      """

  Scenario: As operations I cannot assign the captain of a flight that does not exist
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/flight/141a2f56-708d-4cc9-b967-64dc0c2b20c4/captain" with body:
      """json
      { "captainId": "725f5df2-0c78-4fe8-89a2-52566c89cf7f" }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Flight with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As an unauthorized user I cannot assign the captain
    When I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "725f5df2-0c78-4fe8-89a2-52566c89cf7f" }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
