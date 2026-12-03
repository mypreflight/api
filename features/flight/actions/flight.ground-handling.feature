Feature: Report boarding and deboarding progress from GSX

  Scenario: As a cabin crew subscribing to a boarding flight I receive its ground handling
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "05986dd3-ff01-4112-ad35-ecd85db05c77"
    Then I should receive flight event history within 2000ms
    And I should receive 1 ground handling message within 2000ms
    And the received ground handling should be:
      """json
      [
        {
          "flightId": "05986dd3-ff01-4112-ad35-ecd85db05c77",
          "service": "boarding",
          "state": "performing",
          "startedAt": "2026-01-01T12:30:00.000Z",
          "lastSeenAt": "2026-01-01T12:41:00.000Z",
          "completedAt": null,
          "passengers": {
            "done": 142,
            "total": 286,
            "estimatedDoneAt": "2026-01-01T12:49:51.692Z"
          },
          "bagsPercent": 60,
          "holds": [
            {
              "hold": "front",
              "unit": "ULDs",
              "done": 12,
              "total": 20,
              "trip": 3,
              "trips": 5,
              "estimatedDoneAt": "2026-01-01T12:46:36.000Z"
            },
            {
              "hold": "rear",
              "unit": "ULDs",
              "done": 16,
              "total": 16,
              "trip": 4,
              "trips": 4,
              "estimatedDoneAt": null
            }
          ],
          "estimatedCompletionAt": "2026-01-01T12:49:51.692Z"
        }
      ]
      """

  Scenario: As a cabin crew on the Transponder my GSX boarding progress reaches the flight page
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
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/ground-handling" with body:
      """json
      {
        "service": "boarding",
        "state": "performing",
        "passengers": { "done": 1, "total": 180 },
        "bagsPercent": 0,
        "holds": [
          {
            "hold": "front",
            "unit": "ULDs",
            "done": 1,
            "total": 40,
            "trip": 1,
            "trips": 5
          }
        ]
      }
      """
    Then the response status should be 204
    And I should receive 1 ground handling message within 2000ms
    And the last received ground handling should be:
      """json
      {
        "flightId": "b3899775-278e-4496-add1-21385a13d93e",
        "service": "boarding",
        "state": "performing",
        "startedAt": "@date('within 1 minute from now')",
        "lastSeenAt": "@date('within 1 minute from now')",
        "completedAt": null,
        "passengers": { "done": 1, "total": 180, "estimatedDoneAt": null },
        "bagsPercent": 0,
        "holds": [
          {
            "hold": "front",
            "unit": "ULDs",
            "done": 1,
            "total": 40,
            "trip": 1,
            "trips": 5,
            "estimatedDoneAt": null
          }
        ],
        "estimatedCompletionAt": null
      }
      """
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/ground-handling" with body:
      """json
      {
        "service": "boarding",
        "state": "performing",
        "passengers": { "done": 2, "total": 180 },
        "bagsPercent": 10,
        "holds": [
          {
            "hold": "front",
            "unit": "ULDs",
            "done": 2,
            "total": 40,
            "trip": 1,
            "trips": 5
          }
        ]
      }
      """
    Then the response status should be 204
    And I should receive 2 ground handling messages within 2000ms
    And the last received ground handling should be:
      """json
      {
        "flightId": "b3899775-278e-4496-add1-21385a13d93e",
        "service": "boarding",
        "state": "performing",
        "startedAt": "@date('within 1 minute from now')",
        "lastSeenAt": "@date('within 1 minute from now')",
        "completedAt": null,
        "passengers": {
          "done": 2,
          "total": 180,
          "estimatedDoneAt": "@date('in the future')"
        },
        "bagsPercent": 10,
        "holds": [
          {
            "hold": "front",
            "unit": "ULDs",
            "done": 2,
            "total": 40,
            "trip": 1,
            "trips": 5,
            "estimatedDoneAt": "@date('in the future')"
          }
        ],
        "estimatedCompletionAt": "@date('in the future')"
      }
      """
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/ground-handling" with body:
      """json
      {
        "service": "boarding",
        "state": "completed"
      }
      """
    Then the response status should be 204
    And I should receive 3 ground handling messages within 2000ms
    And the last received ground handling should be:
      """json
      {
        "flightId": "b3899775-278e-4496-add1-21385a13d93e",
        "service": "boarding",
        "state": "completed",
        "startedAt": "@date('within 1 minute from now')",
        "lastSeenAt": "@date('within 1 minute from now')",
        "completedAt": "@date('within 1 minute from now')",
        "passengers": { "done": 2, "total": 180, "estimatedDoneAt": null },
        "bagsPercent": 10,
        "holds": [
          {
            "hold": "front",
            "unit": "ULDs",
            "done": 2,
            "total": 40,
            "trip": 1,
            "trips": 5,
            "estimatedDoneAt": null
          }
        ],
        "estimatedCompletionAt": null
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew in the browser I can't report ground handling progress
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/ground-handling" with body:
      """json
      {
        "service": "boarding",
        "state": "requested"
      }
      """
    Then the response status should be 403
    And I set database to initial state

  Scenario: As a cabin crew with the GSX integration off my Transponder can't report ground handling progress
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/ground-handling" with body:
      """json
      {
        "service": "boarding",
        "state": "requested"
      }
      """
    Then the response status should be 422

  Scenario: As a cabin crew I can't report ground handling progress for a flight I'm not the captain of
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/11087d20-ead0-4b7e-97ee-f1ef0ea29e4f/ground-handling" with body:
      """json
      {
        "service": "boarding",
        "state": "requested"
      }
      """
    Then the response status should be 403
    And I set database to initial state

  Scenario Outline: As a cabin crew I can't report <service> progress for a flight that is <status>
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/<flight>/ground-handling" with body:
      """json
      {
        "service": "<service>",
        "state": "requested"
      }
      """
    Then the response status should be 422
    And I set database to initial state

    Examples:
      | service    | status              | flight                               |
      | boarding   | offboarding started | 5aada8ba-60c1-4e93-bcee-b59a7c555fdd |
      | deboarding | checked in          | b3899775-278e-4496-add1-21385a13d93e |

  Scenario Outline: As a cabin crew on the Transponder my report must carry only GSX's counts
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/ground-handling" with body:
      """json
      <body>
      """
    Then the response status should be 400

    Examples:
      | body                                                                                                                                   |
      | { "service": "catering", "state": "performing" }                                                                                       |
      | { "service": "boarding", "state": "available" }                                                                                        |
      | { "service": "boarding", "state": "performing", "bagsPercent": 101 }                                                                   |
      | { "service": "boarding", "state": "performing", "passengers": { "done": -1, "total": 180 } }                                           |
      | { "service": "boarding", "state": "performing", "holds": [{ "hold": "", "unit": "ULDs", "done": 1, "total": 20 }] }                    |
      | { "service": "boarding", "state": "performing", "holds": [{ "hold": "front", "unit": "ULDs", "done": 1, "total": 20, "train": "x" }] } |
