Feature: Captains of flights

  Scenario: As operations I can list the captains of finished flights
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight/captain?phase=finished"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        { "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d", "name": "Rick Doe", "pilotLicenseId": "UK-31270" },
        { "id": "3b56438e-b8c9-4c82-b23e-5897aab2b662", "name": "Vera Doe", "pilotLicenseId": "UK-40418" }
      ]
      """

  Scenario: As an admin I can list the captains of ongoing flights
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v2/flight/captain?phase=ongoing"
    Then the response status should be 200
    And the response body should contain:
      """json
      [{ "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d", "name": "Rick Doe", "pilotLicenseId": "UK-31270" }]
      """

  Scenario: As operations I cannot list the captains of an unknown phase
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight/captain?phase=bogus"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "Request validation failed.",
        "violations": {
          "phase": ["phase must be one of the following values: upcoming, ongoing, finished, closed, emergency"]
        }
      }
      """

  Scenario: As cabin crew I cannot list the captains of flights
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v2/flight/captain"
    Then the response status should be 403
    And the response body should contain:
      """json
      { "statusCode": 403, "error": "Forbidden", "message": "Forbidden resource" }
      """

  Scenario: As an unauthorized user I cannot list the captains of flights
    When I send a "GET" request to "/api/v2/flight/captain"
    Then the response status should be 401
    And the response body should contain:
      """json
      { "statusCode": 401, "message": "Unauthorized" }
      """
