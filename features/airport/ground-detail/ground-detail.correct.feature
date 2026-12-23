Feature: Correct the ground detail of an airport by hand

  Scenario: As an operations user I see what was corrected and what OpenStreetMap says of it now
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail"
    Then the response status should be 200
    And the response body property "pulledAt" should contain:
      """json
      "2026-12-23T12:32:00.000Z"
      """
    And the response body property "imported.windsocks" should contain:
      """json
      [{ "id": "node/6213410524", "position": [20.952918, 52.170908] }]
      """
    And the response body property "corrections" should contain:
      """json
      [
        {
          "id": "0b6ff0a5-8c39-4b1f-9d0c-6f0f2f3c7b51",
          "section": "windsocks",
          "elementId": "node/6213410524",
          "lines": [[[20.953105, 52.170842]]],
          "status": "current",
          "correctedAt": "2026-12-23T12:50:00.000Z",
          "correctedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" }
        },
        {
          "id": "1d2f7a90-54a7-4b7e-8a52-3f7f0a3f9c14",
          "section": "holdingPoints",
          "elementId": "node/31723891",
          "lines": "@any",
          "status": "changed",
          "correctedAt": "2026-12-23T12:45:00.000Z",
          "correctedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" }
        },
        {
          "id": "2e4c8b13-7f0d-4c61-b9d5-8a6e1b2c4d77",
          "section": "papis",
          "elementId": "node/6213410500",
          "lines": "@any",
          "status": "gone",
          "correctedAt": "2026-12-23T12:40:00.000Z",
          "correctedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" }
        }
      ]
      """

  Scenario: As an operations user I move a taxiway, move it again and put it back
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction" with body:
      """json
      {
        "section": "taxiways",
        "elementId": "way/4887042",
        "lines": [
          [
            [20.98, 52.15],
            [20.981, 52.151]
          ]
        ]
      }
      """
    Then the response status should be 204
    When I send a "PUT" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction" with body:
      """json
      {
        "section": "taxiways",
        "elementId": "way/4887042",
        "lines": [
          [
            [20.9812345678, 52.15],
            [20.982, 52.151]
          ]
        ]
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail"
    Then the response status should be 200
    And the response body property "corrections.0" should contain:
      """json
      {
        "id": "@uuid",
        "section": "taxiways",
        "elementId": "way/4887042",
        "lines": [
          [
            [20.981235, 52.15],
            [20.982, 52.151]
          ]
        ],
        "status": "current",
        "correctedAt": "@date('within 1 minute from now')",
        "correctedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" }
      }
      """
    And the response body property "corrections.length" should contain:
      """json
      4
      """
    And the response body property "imported.taxiways.0.path.0" should contain:
      """json
      [20.980773, 52.150106]
      """
    And I remember the response body property "corrections.0.id" as "correctionId"
    When I send a "DELETE" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction/{{correctionId}}"
    Then the response status should be 204
    When I send a "DELETE" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction/{{correctionId}}"
    Then the response status should be 404
    And I set database to initial state

  Scenario: A correction outlives the next read of OpenStreetMap
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull" until the response body property "stored" is no longer "null"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull" until the response body property "status" is no longer "pulling"
    And I remember the response body property "stored.pulledAt" as "firstRead"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail"
    And I send a "PUT" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/correction" with body:
      """json
      { "section": "windsocks", "elementId": "node/3655795698", "lines": [[[8.79, 53.05]]] }
      """
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull" until the response body property "stored.pulledAt" is no longer "{{firstRead}}"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail"
    Then the response status should be 200
    And the response body property "corrections.0.lines" should contain:
      """json
      [[[8.79, 53.05]]]
      """
    And the response body property "corrections.0.status" should contain:
      """json
      "current"
      """
    And I set database to initial state

  Scenario: An airport nothing was imported for has no ground detail to correct
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail"
    Then the response status should be 404
    When I send a "PUT" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/correction" with body:
      """json
      { "section": "windsocks", "elementId": "node/1", "lines": [[[8.79, 53.05]]] }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "No ground detail has been imported for this airport."
      }
      """

  Scenario Outline: As an operations user I cannot correct an element into something it is not
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction" with body:
      """json
      { "section": "<section>", "elementId": "<element>", "lines": <lines> }
      """
    Then the response status should be <status>

    Examples:
      | section   | element     | lines                        | status |
      | taxiways  | way/4887042 | [[[20.98, 52.15]]]           | 422    |
      | windsocks | way/4887042 | [[[20.98, 52.15]]]           | 404    |
      | taxiways  | way/1       | [[[20.98, 52.15], [21, 52]]] | 404    |
      | taxiways  | 4887042     | [[[20.98, 52.15], [21, 52]]] | 400    |
      | taxiways  | way/4887042 | [[[20.98, 92.15], [21, 52]]] | 400    |
      | taxiways  | way/4887042 | [[]]                         | 400    |
      | terminals | way/4887042 | [[[20.98, 52.15], [21, 52]]] | 400    |

  Scenario Outline: Only operations correct the ground detail
    Given I am signed in as "<user>"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail"
    Then the response status should be 403
    When I send a "PUT" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction" with body:
      """json
      {
        "section": "taxiways",
        "elementId": "way/4887042",
        "lines": [
          [
            [20.98, 52.15],
            [21, 52]
          ]
        ]
      }
      """
    Then the response status should be 403
    When I send a "DELETE" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction/0b6ff0a5-8c39-4b1f-9d0c-6f0f2f3c7b51"
    Then the response status should be 403

    Examples:
      | user       |
      | cabin crew |
      | admin      |

  Scenario: As an unauthorized user I cannot see or correct the ground detail
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail"
    Then the response status should be 401
    When I send a "DELETE" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction/0b6ff0a5-8c39-4b1f-9d0c-6f0f2f3c7b51"
    Then the response status should be 401
