Feature: Pull airport data from OpenStreetMap in the background

  Scenario: As an operations user I start a pull and review it once it has been read
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich/pull"
    Then the response status should be 202
    And the response body should contain:
      """json
      {
        "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
        "status": "@any",
        "held": "@any",
        "elapsedSeconds": "@any",
        "attempt": "@any",
        "failure": null
      }
      """
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich/pull" until the response body property "status" is no longer "pulling"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
        "status": "idle",
        "held": true,
        "elapsedSeconds": null,
        "attempt": null,
        "failure": null
      }
      """
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
        "icaoCode": "EDDW",
        "source": "OpenStreetMap via Overpass",
        "providerName": "Bremen Airport",
        "pulledAt": "@date('within 1 minute from now')",
        "fromCache": true,
        "summary": { "added": 5, "removed": 1, "updated": 3, "notChanged": 3 },
        "changes": "@any"
      }
      """

  Scenario: As an operations user I pull again while a pull is held, and OpenStreetMap is read afresh
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich/pull"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich/pull" until the response body property "status" is no longer "pulling"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich"
    And I remember the response body property "pulledAt" as "firstRead"
    And I send a "POST" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich/pull"
    Then the response status should be 202
    And the response body should contain:
      """json
      {
        "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
        "status": "@any",
        "held": true,
        "elapsedSeconds": "@any",
        "attempt": "@any",
        "failure": null
      }
      """
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich/pull" until the response body property "status" is no longer "pulling"
    And I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich"
    Then the response status should be 200
    And the response body property "pulledAt" should differ from what I remembered as "firstRead"

  Scenario: OpenStreetMap being unreachable fails the pull after three reads
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/enrich/pull"
    Then the response status should be 202
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/enrich/pull" until the response body property "status" is no longer "pulling"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "status": "failed",
        "held": false,
        "elapsedSeconds": null,
        "attempt": 3,
        "failure": {
          "reason": "unavailable",
          "message": "OpenStreetMap airport data is unavailable."
        }
      }
      """

  Scenario: An airport OpenStreetMap has no aerodrome for is read only once
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/6cf1fcd8-d072-46b5-8132-bd885b43dd97/enrich/pull"
    Then the response status should be 202
    When I send a "GET" request to "/api/v1/airport/6cf1fcd8-d072-46b5-8132-bd885b43dd97/enrich/pull" until the response body property "status" is no longer "pulling"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
        "status": "failed",
        "held": false,
        "elapsedSeconds": null,
        "attempt": 1,
        "failure": {
          "reason": "aerodrome_not_found",
          "message": "OpenStreetMap holds no aerodrome for ICAO code CYYT."
        }
      }
      """

  Scenario: An airport nobody has pulled is idle with nothing held
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/enrich/pull"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "airportId": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
        "status": "idle",
        "held": false,
        "elapsedSeconds": null,
        "attempt": null,
        "failure": null
      }
      """

  Scenario Outline: A pull of an airport that does not exist
    Given I am signed in as "operations"
    When I send a "<method>" request to "/api/v1/airport/1b7c1eb5-5b1e-4a4f-9d3f-0c2f0a8f9c11/enrich/pull"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Airport with given id does not exist."
      }
      """

    Examples:
      | method |
      | POST   |
      | GET    |

  Scenario Outline: Only operations can pull airport data
    Given I am signed in as "<user>"
    When I send a "<method>" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich/pull"
    Then the response status should be 403

    Examples:
      | user       | method |
      | cabin crew | POST   |
      | cabin crew | GET    |
      | admin      | POST   |
      | admin      | GET    |

  Scenario Outline: As an unauthorized user I cannot pull airport data
    When I send a "<method>" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/enrich/pull"
    Then the response status should be 401

    Examples:
      | method |
      | POST   |
      | GET    |
