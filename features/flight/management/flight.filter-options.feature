Feature: What the flight list can be filtered by

  Scenario: As operations I can get the airports and captains of the finished flights
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/filter-options?phase=finished"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "departureAirports": [
          {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "icaoCode": "KBOS",
            "iataCode": "BOS",
            "name": "Boston Logan Intl",
            "city": {
              "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
              "name": "Boston"
            }
          },
          {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "name": "Frankfurt Rhein/Main",
            "city": {
              "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
              "name": "Frankfurt"
            }
          }
        ],
        "destinationAirports": [
          {
            "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
            "icaoCode": "KJFK",
            "iataCode": "JFK",
            "name": "New York JFK",
            "city": {
              "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
              "name": "New York"
            }
          },
          {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "icaoCode": "KPHL",
            "iataCode": "PHL",
            "name": "Philadelphia Intl",
            "city": {
              "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
              "name": "Philadelphia"
            }
          }
        ],
        "captains": [
          {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe",
            "pilotLicenseId": "UK-31270"
          },
          {
            "id": "3b56438e-b8c9-4c82-b23e-5897aab2b662",
            "name": "Vera Doe",
            "pilotLicenseId": "UK-40418"
          }
        ],
        "hasFlightsWithoutCaptain": false
      }
      """

  Scenario: As an admin I can get the airports and captains of the finished flights
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/flight/filter-options?phase=finished"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "departureAirports": [
          {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "icaoCode": "KBOS",
            "iataCode": "BOS",
            "name": "Boston Logan Intl",
            "city": {
              "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
              "name": "Boston"
            }
          },
          {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "name": "Frankfurt Rhein/Main",
            "city": {
              "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
              "name": "Frankfurt"
            }
          }
        ],
        "destinationAirports": [
          {
            "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
            "icaoCode": "KJFK",
            "iataCode": "JFK",
            "name": "New York JFK",
            "city": {
              "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
              "name": "New York"
            }
          },
          {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "icaoCode": "KPHL",
            "iataCode": "PHL",
            "name": "Philadelphia Intl",
            "city": {
              "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
              "name": "Philadelphia"
            }
          }
        ],
        "captains": [
          {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe",
            "pilotLicenseId": "UK-31270"
          },
          {
            "id": "3b56438e-b8c9-4c82-b23e-5897aab2b662",
            "name": "Vera Doe",
            "pilotLicenseId": "UK-40418"
          }
        ],
        "hasFlightsWithoutCaptain": false
      }
      """

  Scenario: As operations I learn that some upcoming flights have no captain
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/filter-options?phase=upcoming"
    Then the response status should be 200
    And the response body list "captains" should have 3 entries
    And the response body property "hasFlightsWithoutCaptain" should contain:
      """json
      true
      """

  Scenario: As cabin crew I cannot get what the flight list can be filtered by
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/filter-options"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "statusCode": 403,
        "error": "Forbidden",
        "message": "Forbidden resource"
      }
      """

  Scenario: As an unauthorized user I cannot get what the flight list can be filtered by
    When I send a "GET" request to "/api/v1/flight/filter-options"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "statusCode": 401,
        "message": "Unauthorized"
      }
      """
