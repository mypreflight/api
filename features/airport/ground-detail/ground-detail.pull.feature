Feature: Import the ground detail of an airport from OpenStreetMap

  Scenario: As an operations user I see what is stored for an airport
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/pull"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "status": "idle",
        "elapsedSeconds": null,
        "attempt": null,
        "failure": null,
        "stored": {
          "pulledAt": "2026-12-23T12:32:00.000Z",
          "counts": {
            "taxiways": 136,
            "holdingPoints": 67,
            "standLines": 148,
            "aprons": 17,
            "buildings": 111,
            "jetBridges": 0,
            "controlTowers": 1,
            "approachLights": 53,
            "papis": 4,
            "windsocks": 1,
            "stopways": 1,
            "navaids": 5,
            "construction": 1
          }
        }
      }
      """

  Scenario: As an operations user I import the ground detail of an airport that has none
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
        "status": "idle",
        "elapsedSeconds": null,
        "attempt": null,
        "failure": null,
        "stored": null
      }
      """
    When I send a "POST" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull"
    Then the response status should be 202
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull" until the response body property "stored" is no longer "null"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull" until the response body property "status" is no longer "pulling"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
        "status": "idle",
        "elapsedSeconds": null,
        "attempt": null,
        "failure": null,
        "stored": {
          "pulledAt": "@date('within 1 minute from now')",
          "counts": {
            "taxiways": 41,
            "holdingPoints": 16,
            "standLines": 42,
            "aprons": 5,
            "buildings": 11,
            "jetBridges": 0,
            "controlTowers": 0,
            "approachLights": 452,
            "papis": 2,
            "windsocks": 3,
            "stopways": 0,
            "navaids": 5,
            "construction": 1
          }
        }
      }
      """
    And I set database to initial state

  Scenario: A read that fails leaves the ground detail stored before it
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/ground-detail/pull"
    Then the response status should be 202
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/ground-detail/pull" until the response body property "status" is no longer "pulling"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "status": "failed",
        "elapsedSeconds": null,
        "attempt": 3,
        "failure": {
          "reason": "unavailable",
          "message": "OpenStreetMap airport data is unavailable."
        },
        "stored": {
          "pulledAt": "2026-12-23T12:32:00.000Z",
          "counts": "@any"
        }
      }
      """

  Scenario: An airport OpenStreetMap has no aerodrome for is read only once, and keeps the ground detail it has
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/6cf1fcd8-d072-46b5-8132-bd885b43dd97/ground-detail/pull"
    Then the response status should be 202
    When I send a "GET" request to "/api/v1/airport/6cf1fcd8-d072-46b5-8132-bd885b43dd97/ground-detail/pull" until the response body property "status" is no longer "pulling"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
        "status": "failed",
        "elapsedSeconds": null,
        "attempt": 1,
        "failure": {
          "reason": "aerodrome_not_found",
          "message": "OpenStreetMap holds no aerodrome for ICAO code CYYT."
        },
        "stored": {
          "pulledAt": "2026-12-23T12:32:00.000Z",
          "counts": "@any"
        }
      }
      """

  Scenario Outline: As an operations user I cannot import the ground detail of an airport that does not exist
    Given I am signed in as "operations"
    When I send a "<method>" request to "/api/v1/airport/00000000-0000-4000-8000-000000000000/ground-detail/pull"
    Then the response status should be 404

    Examples:
      | method |
      | POST   |
      | GET    |

  Scenario Outline: As a user without the operations role I cannot import the ground detail
    Given I am signed in as "<user>"
    When I send a "<method>" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull"
    Then the response status should be 403

    Examples:
      | user       | method |
      | cabin crew | POST   |
      | cabin crew | GET    |
      | admin      | POST   |
      | admin      | GET    |

  Scenario Outline: As an unauthorized user I cannot import the ground detail
    When I send a "<method>" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-detail/pull"
    Then the response status should be 401

    Examples:
      | method |
      | POST   |
      | GET    |
