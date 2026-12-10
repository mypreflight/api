Feature: Report GSX turnaround services

  Scenario: As a cabin crew on the Transponder a GSX service changing state reaches the flight page
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "b3899775-278e-4496-add1-21385a13d93e"
    Then I should receive flight event history within 2000ms
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      {
        "service": "refueling",
        "state": "performing",
        "operator": "Total Energies"
      }
      """
    Then the response status should be 204
    And I should receive a live flight event of type "flight.turnaround-service-changed" within 2000ms
    And the received live flight events should contain:
      """json
      [
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "refueling",
            "state": "performing",
            "operator": "Total Energies"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state

  Scenario: As a cabin crew on the Transponder a GSX state reported twice is recorded once
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      {
        "service": "jetway",
        "state": "requested"
      }
      """
    Then the response status should be 204
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      {
        "service": "jetway",
        "state": "requested"
      }
      """
    Then the response status should be 204
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      {
        "service": "jetway",
        "state": "completed"
      }
      """
    Then the response status should be 204
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/events"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "6df6997c-98ad-43b1-8d36-72b921bec1c3",
          "scope": "operations",
          "type": "flight.created",
          "payload": {},
          "actor": {
            "id": "721ab705-8608-4386-86b4-2f391a3655a7",
            "name": "Alice Doe"
          },
          "createdAt": "2026-01-01T11:00:00.000Z"
        },
        {
          "id": "4f9d78e7-b0c9-48a3-a5c8-27d6edd530a1",
          "scope": "operations",
          "type": "flight.preliminary-loadsheet-updated",
          "payload": {},
          "actor": {
            "id": "721ab705-8608-4386-86b4-2f391a3655a7",
            "name": "Alice Doe"
          },
          "createdAt": "2026-01-01T11:05:00.000Z"
        },
        {
          "id": "47c8db09-e786-4287-840c-b54278d543b5",
          "scope": "operations",
          "type": "flight.released",
          "payload": {},
          "actor": {
            "id": "721ab705-8608-4386-86b4-2f391a3655a7",
            "name": "Alice Doe"
          },
          "createdAt": "2026-01-01T11:10:00.000Z"
        },
        {
          "id": "82746826-3d70-40b0-93ac-d61d6af0ef43",
          "scope": "user",
          "type": "flight.pilot-checked-in",
          "payload": {},
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:00:00.000Z"
        },
        {
          "id": "7815d6eb-3c8c-4845-b01e-19020d23d9b4",
          "scope": "user",
          "type": "flight.live-position-received",
          "payload": {},
          "actor": null,
          "createdAt": "2026-01-01T12:55:00.000Z"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "jetway",
            "state": "requested",
            "operator": null
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "jetway",
            "state": "completed",
            "operator": null
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state

  Scenario: As a cabin crew in the browser I can't report a turnaround service
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      {
        "service": "refueling",
        "state": "requested"
      }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "This action is not available to the browser.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """
    And I set database to initial state

  Scenario: As an admin I can't report a turnaround service
    Given I am signed in as "admin"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      {
        "service": "refueling",
        "state": "requested"
      }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "This action is not available to the browser.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As an unauthorized user I can't report a turnaround service
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      {
        "service": "refueling",
        "state": "requested"
      }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

  Scenario: As a cabin crew with the GSX integration off my Transponder can't report a turnaround service
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      {
        "service": "refueling",
        "state": "requested"
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "GSX cannot do this, because its GSX setting is off."
      }
      """

  Scenario: As a cabin crew I can't report a turnaround service for a flight I'm not the captain of
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/11087d20-ead0-4b7e-97ee-f1ef0ea29e4f/turnaround-service" with body:
      """json
      {
        "service": "refueling",
        "state": "requested"
      }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "statusCode": 403,
        "error": "Forbidden",
        "message": "Only the flight's captain can report its ground handling progress."
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I can't report a turnaround service for a flight that doesn't exist
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/2da9d4f3-20e5-4b84-826b-c4f729aafbde/turnaround-service" with body:
      """json
      {
        "service": "refueling",
        "state": "requested"
      }
      """
    Then the response status should be 404

  Scenario Outline: As a cabin crew I can't report a turnaround service for a flight that is <status>
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/<flight>/turnaround-service" with body:
      """json
      {
        "service": "refueling",
        "state": "requested"
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot report a turnaround service for flight, because flight is not between check-in and closing."
      }
      """
    And I set database to initial state

    Examples:
      | status    | flight                               |
      | ready     | 792e3698-b46d-4c1b-bc99-451596660760 |
      | closed    | 48760636-9520-4863-b32f-f3618556feb7 |
      | cancelled | dfe10590-be76-41a5-9869-dda730faa331 |

  Scenario Outline: As a cabin crew on the Transponder my report must name a turnaround service and its state
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/turnaround-service" with body:
      """json
      <body>
      """
    Then the response status should be 400

    Examples:
      | body                                                                                                                               |
      | { "service": "boarding", "state": "performing" }                                                                                   |
      | { "service": "refueling", "state": "available" }                                                                                   |
      | { "service": "refueling", "state": "performing", "operator": "" }                                                                  |
      | { "service": "refueling", "state": "performing", "operator": "12345678901234567890123456789012345678901234567890123456789012345" } |
