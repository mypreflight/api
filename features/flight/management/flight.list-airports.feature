Feature: Airports flights use

  Scenario: As operations I can list the airports finished flights departed from
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight/airport?phase=finished&type=departure"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
          "icaoCode": "KBOS",
          "iataCode": "BOS",
          "name": "Boston Logan Intl",
          "city": { "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98", "name": "Boston" }
        },
        {
          "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
          "icaoCode": "EDDF",
          "iataCode": "FRA",
          "name": "Frankfurt Rhein/Main",
          "city": { "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597", "name": "Frankfurt" }
        }
      ]
      """

  Scenario: As an admin I can list the airports finished flights were planned to
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v2/flight/airport?phase=finished&type=destination"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "icaoCode": "KJFK",
          "iataCode": "JFK",
          "name": "New York JFK",
          "city": { "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd", "name": "New York" }
        },
        {
          "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
          "icaoCode": "KPHL",
          "iataCode": "PHL",
          "name": "Philadelphia Intl",
          "city": { "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a", "name": "Philadelphia" }
        }
      ]
      """

  Scenario: As operations I cannot list airports in an unknown role
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v2/flight/airport?type=bogus"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "Request validation failed.",
        "violations": {
          "type": [
            "type must be one of the following values: departure, destination, destination_alternate, etops_entry, etops_exit, etops_suitable, enroute_alternate"
          ]
        }
      }
      """

  Scenario: As cabin crew I cannot list the airports flights use
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v2/flight/airport"
    Then the response status should be 403
    And the response body should contain:
      """json
      { "statusCode": 403, "error": "Forbidden", "message": "Forbidden resource" }
      """

  Scenario: As an unauthorized user I cannot list the airports flights use
    When I send a "GET" request to "/api/v2/flight/airport"
    Then the response status should be 401
    And the response body should contain:
      """json
      { "statusCode": 401, "message": "Unauthorized" }
      """
