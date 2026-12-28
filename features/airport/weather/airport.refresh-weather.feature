Feature: Refresh the weather of an airport opened in the app or on MyPreflight Maps

  Scenario: The weather of an airport no flight is using is brought up to date, once in a while
    Given I am signed in to MyPreflight Maps as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/weather/refresh"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/weather?source=aviation_weather_gov"
    Then the response status should be 200
    And the response body property "0.informationType" should contain:
      """json
      "metar"
      """
    And the response body property "0.lastFetched" should contain:
      """json
      "@date('within 1 minute from now')"
      """
    And I remember the response body property "0.lastFetched" as "lastFetched"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/weather/refresh"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/weather?source=aviation_weather_gov"
    Then the response body property "0.lastFetched" should contain:
      """json
      "{{lastFetched}}"
      """
    And the weather at "EDDF" should not be monitored
    And I set database to initial state

  Scenario: An airport monitored for a flight is left to its own refresh
    Given I am signed in to MyPreflight Maps as "operations"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/weather/refresh"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/weather?source=aviation_weather_gov"
    Then the response body property "0.lastFetched" should contain:
      """json
      "2026-07-08T12:00:00.000Z"
      """
    And I set database to initial state

  Scenario: The app brings the weather of an airport up to date too
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/weather/refresh"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/weather?source=aviation_weather_gov"
    Then the response status should be 200
    And the response body property "0.lastFetched" should contain:
      """json
      "@date('within 1 minute from now')"
      """
    And the weather at "EDDF" should not be monitored
    And I set database to initial state

  Scenario: The Transponder cannot ask for the weather of an airport
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/weather/refresh"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "This action is not available to the Transponder.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As an unauthorized user I cannot ask for the weather of an airport
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/weather/refresh"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

  Scenario: The weather of a non existing airport cannot be asked for
    Given I am signed in to MyPreflight Maps as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/11111111-1111-4111-8111-111111111111/weather/refresh"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Airport with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """
    And I set database to initial state

  Scenario: The airport id is not a valid uuid
    Given I am signed in to MyPreflight Maps as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/incorrect-uuid/weather/refresh"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "message": "Validation failed (uuid v 4 is expected)",
        "error": "Bad Request",
        "statusCode": 400
      }
      """
    And I set database to initial state
