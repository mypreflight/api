Feature: Cancel a flight

  Scenario: As an admin I cannot cancel a flight
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/cancel" with body:
      """json
      { "reason": "simulator_crashed" }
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

  Scenario: As an unauthorized user I cannot cancel a flight
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/cancel" with body:
      """json
      { "reason": "simulator_crashed" }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

  Scenario: As a cabin crew I can cancel my flight in cruise with a reason
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/cancel" with body:
      """json
      {
        "reason": "simulator_crashed",
        "note": "  The sim froze over Long Island.  "
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/cancellation"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "reason": "simulator_crashed",
        "note": "The sim froze over Long Island.",
        "statusAtCancellation": "in_cruise",
        "cancelledBy": "pilot",
        "cancelledAt": "@date('within 1 minute from now')",
        "replacementFlightId": null
      }
      """
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/cancel" with body:
      """json
      { "reason": "simulator_crashed" }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "A flight can only be cancelled from check-in until landing.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """
    And I set database to initial state

  Scenario: As operations I can cancel a planned flight and put it back on the schedule
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/cancel" with body:
      """json
      {
        "reason": "aircraft_problem",
        "note": null,
        "flyAgain": true
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/cancellation"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "reason": "aircraft_problem",
        "note": null,
        "statusAtCancellation": "checked_in",
        "cancelledBy": "operations",
        "cancelledAt": "@date('within 1 minute from now')",
        "replacementFlightId": "@uuid"
      }
      """
    And I remember the response body property "replacementFlightId" as "replacementId"
    When I send a "GET" request to "/api/v1/flight/{{replacementId}}"
    Then the response status should be 200
    And the response body property "status" should contain:
      """json
      "ready"
      """
    And the response body property "pilot.id" should contain:
      """json
      "fcf6f4bc-290d-43a9-843c-409cd47e143d"
      """
    When I send a "GET" request to "/api/v1/flight?phase=upcoming"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "28"
    When I send a "GET" request to "/api/v1/rotation/d182d0f0-5b7d-4092-b6d9-0c3c11775a85"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "d182d0f0-5b7d-4092-b6d9-0c3c11775a85",
        "name": "BOS-PHL-BOS 2026-01-01",
        "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
        "pilotId": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
        "status": "ready",
        "createdBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" },
        "updatedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" },
        "canceledBy": null,
        "cancellationReason": null,
        "createdAt": "2026-01-01T00:00:00.000Z",
        "updatedAt": "@date('within 1 minute from now')",
        "canceledAt": null,
        "legs": [
          {
            "id": "69de1c35-96e1-4c0e-9b4c-c5777081f6e9",
            "flightNumber": "AA4908",
            "departure": {
              "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
              "iataCode": "BOS",
              "icaoCode": "KBOS",
              "name": "Boston Logan Intl"
            },
            "arrival": {
              "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
              "iataCode": "PHL",
              "icaoCode": "KPHL",
              "name": "Philadelphia Intl"
            },
            "offBlockTime": "2026-01-01T13:00:00.000Z",
            "onBlockTime": "2026-01-01T14:30:00.000Z",
            "blockTime": 90,
            "flight": { "id": "@uuid", "flightNumber": "AA4908", "status": "ready" }
          },
          {
            "id": "4a406198-f4a9-4859-bd30-b2b431f1b9ed",
            "flightNumber": "AA4910",
            "departure": {
              "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
              "iataCode": "PHL",
              "icaoCode": "KPHL",
              "name": "Philadelphia Intl"
            },
            "arrival": {
              "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
              "iataCode": "BOS",
              "icaoCode": "KBOS",
              "name": "Boston Logan Intl"
            },
            "offBlockTime": "2026-01-01T16:00:00.000Z",
            "onBlockTime": "2026-01-01T17:30:00.000Z",
            "blockTime": 90,
            "flight": null
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: A flight put back on the schedule after an accepted final carries the accepted revision, not final
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding"
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/cancel" with body:
      """json
      {
        "reason": "aircraft_problem",
        "note": null,
        "flyAgain": true
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/cancellation"
    Then the response status should be 200
    And I remember the response body property "replacementFlightId" as "replacementId"
    When I send a "GET" request to "/api/v1/flight/{{replacementId}}/loadsheet"
    Then the response status should be 200
    And the response body property "0.revision" should contain:
      """json
      1
      """
    And the response body property "0.isFinal" should contain:
      """json
      false
      """
    And the response body property "0.finalisedAt" should contain:
      """json
      null
      """
    And the response body property "0.passengers" should contain:
      """json
      296
      """
    When I send a "GET" request to "/api/v1/flight/{{replacementId}}/loadsheet?final=true"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """
    And I set database to initial state

  Scenario: A flight put back on the schedule after an edited final carries only the revisions Operations issued
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 3
        },
        "passengers": 290,
        "cargo": 8.5,
        "payload": 40.3,
        "zeroFuelWeight": 208.9,
        "blockFuel": 12.7
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/cancel" with body:
      """json
      {
        "reason": "aircraft_problem",
        "note": null,
        "flyAgain": true
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/cancellation"
    Then the response status should be 200
    And I remember the response body property "replacementFlightId" as "replacementId"
    When I send a "GET" request to "/api/v1/flight/{{replacementId}}/loadsheet"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      1
      """
    And the response body property "0.passengers" should contain:
      """json
      296
      """
    And the response body property "0.isFinal" should contain:
      """json
      false
      """
    When I send a "GET" request to "/api/v1/flight/{{replacementId}}/loadsheet?final=true"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """
    And I set database to initial state

  Scenario: As a cabin crew I can drop a planned flight and its rotation moves on to the next leg
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/cancel" with body:
      """json
      { "reason": "change_of_plans" }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/rotation/d182d0f0-5b7d-4092-b6d9-0c3c11775a85"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "d182d0f0-5b7d-4092-b6d9-0c3c11775a85",
        "name": "BOS-PHL-BOS 2026-01-01",
        "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
        "pilotId": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
        "status": "in_progress",
        "createdBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" },
        "updatedBy": null,
        "canceledBy": null,
        "cancellationReason": null,
        "createdAt": "2026-01-01T00:00:00.000Z",
        "updatedAt": null,
        "canceledAt": null,
        "legs": [
          {
            "id": "69de1c35-96e1-4c0e-9b4c-c5777081f6e9",
            "flightNumber": "AA4908",
            "departure": {
              "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
              "iataCode": "BOS",
              "icaoCode": "KBOS",
              "name": "Boston Logan Intl"
            },
            "arrival": {
              "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
              "iataCode": "PHL",
              "icaoCode": "KPHL",
              "name": "Philadelphia Intl"
            },
            "offBlockTime": "2026-01-01T13:00:00.000Z",
            "onBlockTime": "2026-01-01T14:30:00.000Z",
            "blockTime": 90,
            "flight": { "id": "b3899775-278e-4496-add1-21385a13d93e", "flightNumber": "AA4908", "status": "cancelled" }
          },
          {
            "id": "4a406198-f4a9-4859-bd30-b2b431f1b9ed",
            "flightNumber": "AA4910",
            "departure": {
              "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
              "iataCode": "PHL",
              "icaoCode": "KPHL",
              "name": "Philadelphia Intl"
            },
            "arrival": {
              "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
              "iataCode": "BOS",
              "icaoCode": "KBOS",
              "name": "Boston Logan Intl"
            },
            "offBlockTime": "2026-01-01T16:00:00.000Z",
            "onBlockTime": "2026-01-01T17:30:00.000Z",
            "blockTime": 90,
            "flight": null
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot put a flight I imported myself back on the schedule
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67/cancel" with body:
      """json
      { "reason": "wrong_plan_imported", "flyAgain": true }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Only a flight operations planned can be put back on the schedule. Import the plan again instead.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """
    When I send a "GET" request to "/api/v1/flight/7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67/cancellation"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "This flight was not cancelled.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As a cabin crew I cannot cancel a flight I am not the captain of
    Given I am signed in as "Alan Doe"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/cancel" with body:
      """json
      { "reason": "change_of_plans" }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Only the captain or operations can cancel this flight.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As operations I cannot cancel a flight nobody has checked in for
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/cancel" with body:
      """json
      { "reason": "change_of_plans" }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "A flight can only be cancelled from check-in until landing.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As a cabin crew I cannot cancel a flight that has landed
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/04be266c-df78-4bec-9f50-281cc02ce7f2/cancel" with body:
      """json
      { "reason": "simulator_crashed" }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "A flight can only be cancelled from check-in until landing.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As a cabin crew I must describe the reason when it is other
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/cancel" with body:
      """json
      { "reason": "other", "note": "   " }
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "message": "Request validation failed.",
        "error": "Bad Request",
        "statusCode": 400,
        "violations": {
          "note": ["note should not be empty"]
        }
      }
      """

  Scenario: As a cabin crew I cannot give a reason only the platform uses
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/cancel" with body:
      """json
      { "reason": "left_unfinished", "flyAgain": "yes" }
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "message": "Request validation failed.",
        "error": "Bad Request",
        "statusCode": 400,
        "violations": {
          "reason": [
            "reason must be one of the following values: simulator_crashed, wrong_plan_imported, plan_needs_changes, change_of_plans, weather, aircraft_problem, mypreflight_problem, trying_out, other"
          ],
          "flyAgain": ["flyAgain must be a boolean value"]
        }
      }
      """
