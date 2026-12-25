Feature: Create an airport from its IATA code

  Scenario: As operations I create an airport from its IATA code and OpenStreetMap's data follows in the background
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/import" with body:
      """json
      {
        "iataCode": "gwt"
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "icaoCode": "EDXW",
        "iataCode": "GWT",
        "city": {
          "id": "@uuid",
          "name": "Westerland"
        },
        "name": "Sylt",
        "country": {
          "code": "DE",
          "name": "Germany"
        },
        "timezone": "Europe/Berlin",
        "location": "@any",
        "continent": "europe",
        "dataQuality": "low",
        "aerodromeType": null,
        "annualPassengers": null,
        "shape": "@any",
        "awaitsOsmUpdate": "@any",
        "osmUpdateFailure": null,
        "lastDataUpdate": "@date('within 1 minute from now')"
      }
      """
    And I remember the response body property "id" as "airportId"
    When I send a "GET" request to "/api/v1/airport/{{airportId}}" until the response body property "awaitsOsmUpdate" is no longer "true"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "{{airportId}}",
        "icaoCode": "EDXW",
        "iataCode": "GWT",
        "city": {
          "id": "@uuid",
          "name": "Westerland"
        },
        "name": "Sylt",
        "country": {
          "code": "DE",
          "name": "Germany"
        },
        "timezone": "Europe/Berlin",
        "location": {
          "latitude": 54.91274817590359,
          "longitude": 8.33796754879518
        },
        "continent": "europe",
        "dataQuality": "low",
        "aerodromeType": null,
        "annualPassengers": null,
        "shape": "@coordinates",
        "awaitsOsmUpdate": false,
        "osmUpdateFailure": null,
        "lastDataUpdate": "@date('within 1 minute from now')"
      }
      """
    When I send a "GET" request to "/api/v1/airport/{{airportId}}/weather?source=say_intentions" until the response body property "0.arrivalRunways.0" is no longer "undefined"
    Then the response status should be 200
    And the response body property "0.informationType" should contain:
      """json
      "atis"
      """
    When I send a "GET" request to "/api/v1/airport/{{airportId}}/notam"
    Then the response status should be 200
    And the response body list "" should have 0 entries
    When I send a "POST" request to "/api/v1/airport/{{airportId}}/notam/load"
    Then the response status should be 200
    And the response body list "" should have 1 entries
    And the response body property "0.notamId" should contain:
      """json
      "C5201/26"
      """
    And the response body property "0.source" should contain:
      """json
      "faa"
      """
    When I send a "GET" request to "/api/v1/airport/{{airportId}}/runway"
    Then the response status should be 200
    And the response body property "0.designator" should contain:
      """json
      "06"
      """
    And the response body property "1" should contain:
      """json
      {
        "id": "@uuid",
        "airportId": "{{airportId}}",
        "designator": "14",
        "length": 2120,
        "width": null,
        "displace": null,
        "trueHeading": 145,
        "magneticHeading": 140,
        "elevation": null,
        "surfaceType": "asphalt",
        "lightingType": "unknown",
        "coordinates": "@coordinates"
      }
      """
    And the response body property "2.designator" should contain:
      """json
      "24"
      """
    And the response body property "3.designator" should contain:
      """json
      "32"
      """
    When I send a "GET" request to "/api/v1/airport/{{airportId}}/ground-detail/pull" until the response body property "stored" is no longer "null"
    Then the response status should be 200
    And the response body property "stored.counts" should contain:
      """json
      {
        "taxiways": 58,
        "holdingPoints": 15,
        "standLines": 0,
        "aprons": 3,
        "buildings": 10,
        "jetBridges": 0,
        "controlTowers": 1,
        "approachLights": 0,
        "papis": 8,
        "windsocks": 1,
        "stopways": 2,
        "navaids": 0,
        "construction": 0
      }
      """
    And I set database to initial state

  Scenario: As operations I see the airport keep waiting when OpenStreetMap cannot be reached
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/import" with body:
      """json
      {
        "iataCode": "LHR"
      }
      """
    Then the response status should be 201
    And I remember the response body property "id" as "airportId"
    When I send a "GET" request to "/api/v1/airport/{{airportId}}" until the response body property "osmUpdateFailure" is no longer "null"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "{{airportId}}",
        "icaoCode": "EGLL",
        "iataCode": "LHR",
        "city": {
          "id": "@uuid",
          "name": "London"
        },
        "name": "London Heathrow",
        "country": {
          "code": "GB",
          "name": "United Kingdom"
        },
        "timezone": "Europe/London",
        "location": {
          "latitude": 51.47060013,
          "longitude": -0.461941
        },
        "continent": "europe",
        "dataQuality": "low",
        "aerodromeType": null,
        "annualPassengers": null,
        "shape": null,
        "awaitsOsmUpdate": true,
        "osmUpdateFailure": {
          "reason": "unavailable",
          "failedAt": "@date('within 1 minute from now')"
        },
        "lastDataUpdate": "@date('within 1 minute from now')"
      }
      """
    And I set database to initial state

  Scenario: As operations I cannot create an airport whose IATA code is already held
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/import" with body:
      """json
      {
        "iataCode": "FRA"
      }
      """
    Then the response status should be 409
    And the response body should contain:
      """json
      {
        "statusCode": 409,
        "error": "Conflict",
        "message": "Airport EDDF (FRA) already exists."
      }
      """

  Scenario: As operations I cannot create an airport SkyLink does not know
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/import" with body:
      """json
      {
        "iataCode": "XXX"
      }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "No airport found for IATA code: XXX"
      }
      """

  Scenario: As operations I cannot create an airport from something other than an IATA code
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/import" with body:
      """json
      {
        "iataCode": "EDDF"
      }
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "Request validation failed.",
        "violations": {
          "iataCode": ["iataCode must be three letters"]
        }
      }
      """

  Scenario: As a cabin crew I cannot create an airport from its IATA code
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/import" with body:
      """json
      {
        "iataCode": "GWT"
      }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As an unauthorized user I cannot create an airport from its IATA code
    When I send a "POST" request to "/api/v1/airport/import" with body:
      """json
      {
        "iataCode": "GWT"
      }
      """
    Then the response status should be 401
