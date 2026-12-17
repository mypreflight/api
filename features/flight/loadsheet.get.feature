Feature: Read the loadsheets of a flight

  Scenario: As anyone I can read the whole loadsheet history of a flight
    When I send a "GET" request to "/api/v1/flight/e91e13a9-09d8-48bf-8453-283cef467b88/loadsheet"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "revision": 1,
          "isFinal": false,
          "issuedById": null,
          "issuedAt": "2026-01-01T00:00:00.000Z",
          "finalisedAt": null,
          "flightPlanRelease": null,
          "flightCrew": {
            "pilots": 2,
            "reliefPilots": 0,
            "cabinCrew": 4
          },
          "passengers": 296,
          "passengersByCabin": null,
          "passengerMass": null,
          "cargo": 8.5,
          "payload": 40.3,
          "zeroFuelWeight": 208.9,
          "blockFuel": 12.7,
          "fuel": {
            "block": 12.7,
            "taxi": 0.3,
            "trip": 5.34,
            "alternate": 1.3,
            "reserve": 0.6,
            "contingencyType": "5%",
            "contingencyAmount": 0.267,
            "mel": 0,
            "atc": 0,
            "wxx": 0,
            "extra": 0,
            "tankering": 4.893,
            "averageFuelFlow": 5.52
          }
        },
        {
          "id": "@uuid",
          "revision": 2,
          "isFinal": true,
          "issuedById": null,
          "issuedAt": "2026-01-01T00:00:00.000Z",
          "finalisedAt": "2026-01-01T00:00:00.000Z",
          "flightPlanRelease": null,
          "flightCrew": {
            "pilots": 2,
            "reliefPilots": 0,
            "cabinCrew": 4
          },
          "passengers": 294,
          "passengersByCabin": null,
          "passengerMass": null,
          "cargo": 8.2,
          "payload": 39.1,
          "zeroFuelWeight": 207.7,
          "blockFuel": 12.5,
          "fuel": null
        }
      ]
      """

  Scenario: As anyone I can read only the revisions of a flight that are not final
    When I send a "GET" request to "/api/v1/flight/6d1a7c4b-95e2-4f38-b7a0-c3e8f1d24a56/loadsheet?final=false"
    Then the response status should be 200
    And the response body property "0" should contain:
      """json
      {
        "id": "@uuid",
        "revision": 1,
        "isFinal": false,
        "issuedById": null,
        "issuedAt": "2026-01-01T00:00:00.000Z",
        "finalisedAt": null,
        "flightPlanRelease": null,
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 1,
          "cabinCrew": 12
        },
        "passengers": 330,
        "passengersByCabin": null,
        "passengerMass": 80,
        "cargo": 6.5,
        "payload": 32.9,
        "zeroFuelWeight": 201.491,
        "blockFuel": 51.655,
        "fuel": {
          "block": 51.655,
          "taxi": 0.8,
          "trip": 42.77,
          "alternate": 3.546,
          "reserve": 2.4,
          "contingencyType": "5%",
          "contingencyAmount": 2.139,
          "mel": 0,
          "atc": 0,
          "wxx": 0,
          "extra": 0,
          "tankering": 0,
          "averageFuelFlow": 5.19
        }
      }
      """
    And the response body property "1" should contain:
      """json
      {
        "id": "@uuid",
        "revision": 2,
        "isFinal": false,
        "issuedById": null,
        "issuedAt": "2026-01-01T00:00:00.000Z",
        "finalisedAt": null,
        "flightPlanRelease": null,
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 1,
          "cabinCrew": 12
        },
        "passengers": 348,
        "passengersByCabin": {
          "first": 7,
          "business": 76,
          "premium_economy": 30,
          "economy": 235
        },
        "passengerMass": 80,
        "cargo": 8.004,
        "payload": 35.844,
        "zeroFuelWeight": 204.435,
        "blockFuel": 51.655,
        "fuel": {
          "block": 51.655,
          "taxi": 0.8,
          "trip": 42.77,
          "alternate": 3.546,
          "reserve": 2.4,
          "contingencyType": "5%",
          "contingencyAmount": 2.139,
          "mel": 0,
          "atc": 0,
          "wxx": 0,
          "extra": 0,
          "tankering": 0,
          "averageFuelFlow": 5.19
        }
      }
      """

  Scenario: As anyone the final loadsheet the pilot edited is reported as a list of one
    When I send a "GET" request to "/api/v1/flight/e91e13a9-09d8-48bf-8453-283cef467b88/loadsheet?final=true"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "revision": 2,
          "isFinal": true,
          "issuedById": null,
          "issuedAt": "2026-01-01T00:00:00.000Z",
          "finalisedAt": "2026-01-01T00:00:00.000Z",
          "flightPlanRelease": null,
          "flightCrew": {
            "pilots": 2,
            "reliefPilots": 0,
            "cabinCrew": 4
          },
          "passengers": 294,
          "passengersByCabin": null,
          "passengerMass": null,
          "cargo": 8.2,
          "payload": 39.1,
          "zeroFuelWeight": 207.7,
          "blockFuel": 12.5,
          "fuel": null
        }
      ]
      """

  Scenario: As anyone I read a revision the pilot accepted as the final one, with no copy
    When I send a "GET" request to "/api/v1/flight/1e9f4176-188f-41a5-a9d1-25a96579f46d/loadsheet"
    Then the response status should be 200
    And the response body property "0" should contain:
      """json
      {
        "id": "@uuid",
        "revision": 1,
        "isFinal": true,
        "issuedById": "721ab705-8608-4386-86b4-2f391a3655a7",
        "issuedAt": "2026-01-01T00:00:00.000Z",
        "finalisedAt": "2026-01-01T13:00:00.000Z",
        "flightPlanRelease": null,
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 2,
          "cabinCrew": 16
        },
        "passengers": 335,
        "passengersByCabin": {
          "first": 7,
          "business": 73,
          "premium_economy": 29,
          "economy": 226
        },
        "passengerMass": null,
        "cargo": 8.4,
        "payload": 41.565,
        "zeroFuelWeight": 168.965,
        "blockFuel": 47.9,
        "fuel": {
          "block": 47.9,
          "taxi": 0.8,
          "trip": 39.8,
          "alternate": 2.9,
          "reserve": 2.4,
          "contingencyType": "5%",
          "contingencyAmount": 2,
          "mel": 0,
          "atc": 0,
          "wxx": 0,
          "extra": 0,
          "tankering": 0,
          "averageFuelFlow": 5.49
        }
      }
      """

  Scenario: As anyone a flight whose only revision was accepted reports no revision that is not final
    When I send a "GET" request to "/api/v1/flight/1e9f4176-188f-41a5-a9d1-25a96579f46d/loadsheet?final=false"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: As anyone I read the cabin split each loadsheet seated its passengers to
    When I send a "GET" request to "/api/v1/flight/5f2c6e3d-9b4a-4d18-8e72-1a3c9f5b8d04/loadsheet"
    Then the response status should be 200
    And the response body property "0.isFinal" should contain:
      """json
      false
      """
    And the response body property "0.passengersByCabin" should contain:
      """json
      { "first": 7, "business": 49, "premium_economy": 26, "economy": 205 }
      """
    And the response body property "1.isFinal" should contain:
      """json
      true
      """
    And the response body property "1.passengersByCabin" should contain:
      """json
      { "first": 7, "business": 48, "premium_economy": 26, "economy": 202 }
      """

  Scenario: As anyone a flight planned with no loadsheet reports an empty list
    When I send a "GET" request to "/api/v1/flight/3c8ba7a7-1085-423c-8cc3-d51f5ab0cd05/loadsheet"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: As anyone a flight that never carried a final loadsheet reports an empty list
    When I send a "GET" request to "/api/v1/flight/6d1a7c4b-95e2-4f38-b7a0-c3e8f1d24a56/loadsheet?final=true"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: As operations I read the same loadsheets as anyone else
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/e91e13a9-09d8-48bf-8453-283cef467b88/loadsheet?final=true"
    Then the response status should be 200
    And the response body property "0" should contain:
      """json
      {
        "id": "@uuid",
        "revision": 2,
        "isFinal": true,
        "issuedById": null,
        "issuedAt": "2026-01-01T00:00:00.000Z",
        "finalisedAt": "2026-01-01T00:00:00.000Z",
        "flightPlanRelease": null,
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 4
        },
        "passengers": 294,
        "passengersByCabin": null,
        "passengerMass": null,
        "cargo": 8.2,
        "payload": 39.1,
        "zeroFuelWeight": 207.7,
        "blockFuel": 12.5,
        "fuel": null
      }
      """

  Scenario: As anyone I cannot filter the loadsheets by anything but whether they are final
    When I send a "GET" request to "/api/v1/flight/e91e13a9-09d8-48bf-8453-283cef467b88/loadsheet?final=nonsense"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "message": "Request validation failed.",
        "error": "Bad Request",
        "violations": {
          "final": ["final must be a boolean value"]
        }
      }
      """

  Scenario: As anyone I cannot read the loadsheets of a flight that does not exist
    When I send a "GET" request to "/api/v1/flight/11111111-1111-4111-8111-111111111111/loadsheet"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Flight with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As anyone I cannot read the loadsheets of a malformed flight identifier
    When I send a "GET" request to "/api/v1/flight/not-a-flight/loadsheet"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "message": "Validation failed (uuid v 4 is expected)",
        "error": "Bad Request",
        "statusCode": 400
      }
      """
