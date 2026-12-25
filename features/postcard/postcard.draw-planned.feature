Feature: Draw a city's postcard once a flight is planned to it

  Scenario: As operations planning the first flight to a city has its postcard drawn
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/city?hasPostcard=false"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "cities": [
          {
            "id": "b6e3a827-4d19-4f52-9c7a-3e8b5d1f6a94",
            "name": "Knock",
            "country": {
              "code": "IE",
              "name": "Ireland"
            },
            "hasPostcard": false
          }
        ]
      }
      """
    When I send a "POST" request to "/api/v1/flight/" with body:
      """json
      {
        "flightNumber": "DLH990",
        "callsign": "DLH990",
        "isEtops": false,
        "aircraftId": "a10c21e3-3ac1-4265-9d12-da9baefa2d98",
        "departureAirportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "destinationAirportId": "c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29",
        "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-01 12:00",
            "takeoffTime": "2026-01-01 12:15",
            "arrivalTime": "2026-01-01 14:00",
            "onBlockTime": "2026-01-01 14:10"
          }
        },
        "loadsheet": null
      }
      """
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/city?hasPostcard=false"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "cities": []
      }
      """
    When I send a "GET" request to "/api/v1/postcard" until the response body property "postcards.5.status" is no longer "pending"
    Then the response status should be 200
    And I set database to initial state

  Scenario: As operations creating an airport in a new city has no postcard drawn
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/import" with body:
      """json
      {
        "iataCode": "GWT"
      }
      """
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/city?hasPostcard=false"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "cities": [
          {
            "id": "b6e3a827-4d19-4f52-9c7a-3e8b5d1f6a94",
            "name": "Knock",
            "country": {
              "code": "IE",
              "name": "Ireland"
            },
            "hasPostcard": false
          },
          {
            "id": "@uuid",
            "name": "Westerland",
            "country": {
              "code": "DE",
              "name": "Germany"
            },
            "hasPostcard": false
          }
        ]
      }
      """
    When I send a "POST" request to "/api/v1/postcard/draw-missing"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "queued": 1,
        "cities": [
          {
            "id": "ec2d2121-804b-4f8f-a9d7-991ebd8465e8",
            "name": "Warsaw"
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/postcard" until the response body property "postcards.11.status" is no longer "pending"
    Then the response status should be 200
    And I set database to initial state

  Scenario: As a pilot importing a flight plan has no postcard drawn for the departure and alternates it brings
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/user" with body:
      """json
      {
        "name": "Nina Doe",
        "email": "nina.doe@example.com",
        "password": "P@$$w0rd",
        "role": "CabinCrew",
        "pilotLicenseId": "UK-54321",
        "homeAirportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
        "simbriefUserId": "700001"
      }
      """
    Then the response status should be 201
    Given I am signed in with a new session as "new cabin crew"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/city?hasPostcard=false"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "cities": [
          {
            "id": "@uuid",
            "name": "Amsterdam",
            "country": {
              "code": "NL",
              "name": "Netherlands"
            },
            "hasPostcard": false
          },
          {
            "id": "@uuid",
            "name": "Baltimore",
            "country": {
              "code": "US",
              "name": "United States of America"
            },
            "hasPostcard": false
          },
          {
            "id": "b6e3a827-4d19-4f52-9c7a-3e8b5d1f6a94",
            "name": "Knock",
            "country": {
              "code": "IE",
              "name": "Ireland"
            },
            "hasPostcard": false
          }
        ]
      }
      """
    When I send a "POST" request to "/api/v1/postcard/draw-missing"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "queued": 1,
        "cities": [
          {
            "id": "ec2d2121-804b-4f8f-a9d7-991ebd8465e8",
            "name": "Warsaw"
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/postcard" until the response body property "postcards.11.status" is no longer "pending"
    Then the response status should be 200
    And I set database to initial state
