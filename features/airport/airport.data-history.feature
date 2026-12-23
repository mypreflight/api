Feature: See the history of an airport's data

  Scenario: As an operations user I see what changed, latest first
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/data-change"
    Then the response status should be 200
    And the response body list "" should have 8 entries
    And the response body property "0" should contain:
      """json
      {
        "id": "@uuid",
        "kind": "edited",
        "changedAt": "2026-12-23T12:50:00.000Z",
        "changedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" },
        "readerVersion": null,
        "failure": null,
        "records": [
          { "resource": "groundDetail", "section": "windsocks", "label": null, "outcome": "updated", "fields": [] }
        ]
      }
      """
    And the response body property "2" should contain:
      """json
      {
        "id": "@uuid",
        "kind": "osm_review",
        "changedAt": "2026-12-20T10:00:00.000Z",
        "changedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" },
        "readerVersion": "2.1.0",
        "failure": null,
        "records": []
      }
      """

  Scenario: As an operations user I see the imports that failed, and that they moved no date
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29/data-change"
    Then the response status should be 200
    And the response body list "" should have 4 entries
    And the response body property "0" should contain:
      """json
      {
        "id": "@uuid",
        "kind": "osm_import",
        "changedAt": "2026-01-03T18:53:00.000Z",
        "changedBy": null,
        "readerVersion": null,
        "failure": "unavailable",
        "records": []
      }
      """
    When I send a "GET" request to "/api/v1/airport/c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29"
    Then the response body property "lastDataUpdate" should contain:
      """json
      "2026-01-03T18:41:00.000Z"
      """

  Scenario: A reviewed import is recorded with who applied it and the importer that read it
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/data-change"
    Then the response status should be 200
    And the response body list "" should have 0 entries
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich?refresh=true"
    And I send a "POST" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich" with body:
      """json
      { "items": ["runway:27", "terminal:NT"] }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/data-change"
    Then the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "kind": "osm_review",
          "changedAt": "@date('within 1 minute from now')",
          "changedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" },
          "readerVersion": "2.2.0",
          "failure": null,
          "records": [
            { "resource": "terminal", "section": null, "label": "NT", "outcome": "added", "fields": [] },
            {
              "resource": "runway",
              "section": null,
              "label": "27",
              "outcome": "updated",
              "fields": [{ "field": "length", "before": 2037, "after": 2100 }]
            },
            {
              "resource": "airport",
              "section": null,
              "label": null,
              "outcome": "updated",
              "fields": [{ "field": "dataQuality", "before": "low", "after": "flagship" }]
            }
          ]
        }
      ]
      """
    And I set database to initial state

  Scenario: An edit is recorded once, with what it changed, and saving the same values again is not
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/runway/0aaaf26f-29df-45d3-8330-f85f9838de2f" with body:
      """json
      { "designator": "11", "length": 2900, "width": 50, "coordinates": { "latitude": 52.157, "longitude": 21.006 } }
      """
    Then the response status should be 200
    When I send a "PATCH" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/runway/0aaaf26f-29df-45d3-8330-f85f9838de2f" with body:
      """json
      { "designator": "11", "length": 2900, "width": 50, "coordinates": { "longitude": 21.006, "latitude": 52.157 } }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/data-change"
    Then the response body list "" should have 9 entries
    And the response body property "0" should contain:
      """json
      {
        "id": "@uuid",
        "kind": "edited",
        "changedAt": "@date('within 1 minute from now')",
        "changedBy": { "id": "721ab705-8608-4386-86b4-2f391a3655a7", "name": "Alice Doe" },
        "readerVersion": null,
        "failure": null,
        "records": [
          {
            "resource": "runway",
            "section": null,
            "label": "11",
            "outcome": "updated",
            "fields": [
              { "field": "length", "before": 2800, "after": 2900 },
              { "field": "coordinates", "before": null, "after": null }
            ]
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046"
    Then the response body property "lastDataUpdate" should contain:
      """json
      "@date('within 1 minute from now')"
      """
    And I set database to initial state

  Scenario: A removed runway stays in the history under its designator
    Given I am signed in as "operations"
    When I send a "DELETE" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/runway/0aaaf26f-29df-45d3-8330-f85f9838de2f"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/data-change"
    Then the response body property "0.records" should contain:
      """json
      [{ "resource": "runway", "section": null, "label": "11", "outcome": "removed", "fields": [] }]
      """
    And I set database to initial state

  Scenario: An accepted proposal is one change, credited to the crew and to who accepted it
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/18b07434-9994-451c-aa41-bb45b8386c65/accept"
    Then the response status should be 200
    And I remember the response body property "target.airport.id" as "airportId"
    When I send a "GET" request to "/api/v1/airport/{{airportId}}/data-change"
    Then the response body property "0.kind" should contain:
      """json
      "crew_proposal"
      """
    And the response body property "0.changedBy.name" should contain:
      """json
      "Alice Doe"
      """
    And the response body list "0.records" should have 1 entries
    And the response body list "0.records.0.fields" should have 2 entries
    And I set database to initial state

  Scenario: A proposal from GSX is told apart from the crew's
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/b6f3506f-f99c-4060-ac25-690d9c330e3e/accept"
    Then the response status should be 200
    And I remember the response body property "target.airport.id" as "airportId"
    When I send a "GET" request to "/api/v1/airport/{{airportId}}/data-change"
    Then the response body property "0.kind" should contain:
      """json
      "gsx_proposal"
      """
    And I set database to initial state

  Scenario Outline: Only operations see the history
    Given I am signed in as "<role>"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/data-change"
    Then the response status should be 403

    Examples:
      | role       |
      | cabin crew |
      | admin      |

  Scenario: As an unauthorized user I cannot see the history
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/data-change"
    Then the response status should be 401

  Scenario: An airport that does not exist has no history
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/0d3c1a52-6b0e-4a35-9a0e-5a1f7c2d9e99/data-change"
    Then the response status should be 404
