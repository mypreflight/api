Feature: Get why a flight was cancelled

  Scenario: As an admin I can see why a flight was cancelled
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/flight/dfe10590-be76-41a5-9869-dda730faa331/cancellation"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "reason": "change_of_plans",
        "note": "Swapped to the evening bank.",
        "statusAtCancellation": "checked_in",
        "cancelledBy": "pilot",
        "cancelledAt": "2026-01-01T08:20:00.000Z",
        "replacementFlightId": null
      }
      """

  Scenario: As operations I can see why a flight was cancelled
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/dfe10590-be76-41a5-9869-dda730faa331/cancellation"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "reason": "change_of_plans",
        "note": "Swapped to the evening bank.",
        "statusAtCancellation": "checked_in",
        "cancelledBy": "pilot",
        "cancelledAt": "2026-01-01T08:20:00.000Z",
        "replacementFlightId": null
      }
      """

  Scenario: As a cabin crew I can see why my flight was cancelled
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/dfe10590-be76-41a5-9869-dda730faa331/cancellation"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "reason": "change_of_plans",
        "note": "Swapped to the evening bank.",
        "statusAtCancellation": "checked_in",
        "cancelledBy": "pilot",
        "cancelledAt": "2026-01-01T08:20:00.000Z",
        "replacementFlightId": null
      }
      """

  Scenario: As a cabin crew I cannot see why another pilot's flight was cancelled
    Given I am signed in as "Alan Doe"
    When I send a "GET" request to "/api/v1/flight/dfe10590-be76-41a5-9869-dda730faa331/cancellation"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Only the captain or operations can see why this flight was cancelled.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As an unauthorized user I cannot see why a flight was cancelled
    When I send a "GET" request to "/api/v1/flight/dfe10590-be76-41a5-9869-dda730faa331/cancellation"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

  Scenario: As operations I get no cancellation for a flight that was not cancelled
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/cancellation"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "This flight was not cancelled.",
        "error": "Not Found",
        "statusCode": 404
      }
      """
