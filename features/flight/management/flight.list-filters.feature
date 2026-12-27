Feature: Filtering the flight list

  Scenario: As operations I can list the flights departing from any of several airports
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?departure=f35c094a-bec5-4803-be32-bd80a14b441a&departure=3c721cc6-c653-4fad-be43-dc9d6a149383"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "31"

  Scenario: As operations I can list the flights planned to an airport
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?arrival=616cbdd7-ccfc-4687-8cf6-1e7236435046"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "4"

  Scenario: As operations I can list an aircraft's flights
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?aircraft=9f5da1a4-f09e-4961-8299-82d688337d1f"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "2"

  Scenario: As operations I can list a pilot's flights
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?captain=3b56438e-b8c9-4c82-b23e-5897aab2b662"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "2"

  Scenario: As operations I can list the flights without a captain
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?captain=none"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "21"

  Scenario: As operations I can list a pilot's flights together with those without a captain
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?captain=none&captain=3b56438e-b8c9-4c82-b23e-5897aab2b662"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "23"

  Scenario: As an admin I can list a pilot's flights
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v2/flight?captain=3b56438e-b8c9-4c82-b23e-5897aab2b662"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "2"

  Scenario: As operations I can list the flights in a status or with a flag
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?status=in_cruise&status=emergency"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "4"

  Scenario: As operations I find no flight in a status outside the phase
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?phase=ongoing&status=closed"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "0"

  Scenario: As operations I can list the flights scheduled on one day
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?scheduledFrom=2026-01-03&scheduledTo=2026-01-03"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "2"

  Scenario: As operations I can find a flight by its number
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?search=lh404"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "1"
    And the response body property "0.flightNumber" should contain:
      """json
      "LH404"
      """

  Scenario: As operations I can find flights by their airline
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?search=lufthansa&phase=finished"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "2"

  Scenario: As operations I find nothing by a character that stands for any text in the database
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?search=_"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "0"

  Scenario: As operations I can combine filters with a phase
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?phase=upcoming&captain=none&departure=f35c094a-bec5-4803-be32-bd80a14b441a&arrival=616cbdd7-ccfc-4687-8cf6-1e7236435046"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "3"

  Scenario: As cabin crew I can filter flights by airport
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v2/flight?arrival=616cbdd7-ccfc-4687-8cf6-1e7236435046"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "4"

  Scenario: As an unauthorized user I can filter only among the public flights
    When I send a "GET" request to "/api/v2/flight?departure=f35c094a-bec5-4803-be32-bd80a14b441a"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "1"

  Scenario: As cabin crew I cannot list another pilot's flights
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v2/flight?captain=3b56438e-b8c9-4c82-b23e-5897aab2b662"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "statusCode": 403,
        "error": "Forbidden",
        "message": "Only Operations and admins can list flights by their captain."
      }
      """

  Scenario: As an unauthorized user I cannot list flights by their captain
    When I send a "GET" request to "/api/v2/flight?captain=3b56438e-b8c9-4c82-b23e-5897aab2b662"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "statusCode": 401,
        "error": "Unauthorized",
        "message": "Sign in to list flights by their captain."
      }
      """

  Scenario: As operations I cannot filter by days in the wrong order
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?scheduledFrom=2026-01-03&scheduledTo=2026-01-01"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "The first scheduled day must not be after the last one."
      }
      """

  Scenario: As operations I cannot filter by values the list does not know
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?aircraft=D-AIMC&departure=FRA&captain=someone&scheduledFrom=2026-02-30&search="
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "message": "Request validation failed.",
        "error": "Bad Request",
        "violations": {
          "aircraft": ["each value in aircraft must be a UUID"],
          "departure": ["each value in departure must be a UUID"],
          "captain": ["each value in captain must be a UUID, me or none"],
          "scheduledFrom": ["scheduledFrom must be a valid ISO 8601 date string"],
          "search": ["search should not be empty"]
        }
      }
      """

  Scenario: As operations I see the flight scheduled last first
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?phase=finished"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "5"
    And the response body property "0.flightNumber" should contain:
      """json
      "LH404"
      """

  Scenario: As operations I cannot use the filters in the first version of the list
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight?status=ready"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "Request validation failed.",
        "violations": {
          "status": ["property status should not exist"]
        }
      }
      """

  Scenario: As a pilot I list my own finished flights
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v2/flight?phase=finished&captain=me"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "4"

  Scenario: As an unauthorized user I cannot list my own flights
    When I send a "GET" request to "/api/v2/flight?captain=me"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "statusCode": 401,
        "error": "Unauthorized",
        "message": "Sign in to list your own flights."
      }
      """

  Scenario: As operations I see who captains each flight in the list
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?captain=3b56438e-b8c9-4c82-b23e-5897aab2b662&phase=upcoming"
    Then the response status should be 200
    And the response header "X-Total-Count" should be "1"
    And the response body property "0.pilot" should contain:
      """json
      {
        "id": "3b56438e-b8c9-4c82-b23e-5897aab2b662",
        "name": "Vera Doe",
        "pilotLicenseId": "UK-40418",
        "totalFlightTime": "@any"
      }
      """

  Scenario: As operations I see that a flight has no captain in the list
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight?captain=none&limit=1"
    Then the response status should be 200
    And the response body property "0.pilot" should contain:
      """json
      null
      """
