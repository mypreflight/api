Feature: List the airports nearest to a point

  Scenario: As a pilot I see the airports nearest to where I am, nearest first
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/nearest?latitude=40.6413&longitude=-73.7781"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "icaoCode": "KJFK",
          "iataCode": "JFK",
          "city": {
            "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
            "name": "New York"
          },
          "name": "New York JFK",
          "country": {
            "code": "US",
            "name": "United States of America"
          },
          "timezone": "America/New_York",
          "location": {
            "latitude": 40.6413,
            "longitude": -73.7781
          },
          "continent": "north_america",
          "dataQuality": "flagship",
          "aerodromeType": "international_hub",
          "annualPassengers": {
            "count": 61585612,
            "year": 2025,
            "source": "FAA"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null,
          "shape": "@coordinates",
          "distanceNm": 0,
          "runways": "@any"
        },
        {
          "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
          "icaoCode": "KPHL",
          "iataCode": "PHL",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 82,
          "runways": "@any"
        },
        {
          "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
          "icaoCode": "KBOS",
          "iataCode": "BOS",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 162,
          "runways": "@any"
        },
        {
          "id": "fa8ee2e9-fb94-4416-9ed0-4811efd488ae",
          "icaoCode": "CYYR",
          "iataCode": "YYR",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 934,
          "runways": "@any"
        },
        {
          "id": "8b47e2d1-3f96-4c58-b0a7-6d2e9f1c4a83",
          "icaoCode": "CYQX",
          "iataCode": "YQX",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 954,
          "runways": "@any"
        },
        {
          "id": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
          "icaoCode": "CYYT",
          "iataCode": "YYT",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 994,
          "runways": "@any"
        },
        {
          "id": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "icaoCode": "BIKF",
          "iataCode": "KEF",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 2248,
          "runways": "@any"
        },
        {
          "id": "c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29",
          "icaoCode": "EIKN",
          "iataCode": "NOC",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 2661,
          "runways": []
        },
        {
          "id": "2f1c5a84-6d3b-4e77-9a12-8c5b3e9d4f60",
          "icaoCode": "EINN",
          "iataCode": "SNN",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 2671,
          "runways": "@any"
        },
        {
          "id": "93a9db1c-5047-489c-a018-178c3abd8a02",
          "icaoCode": "LFPO",
          "iataCode": "ORY",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 3149,
          "runways": "@any"
        }
      ]
      """

  Scenario: As a pilot I see no more airports than I ask for
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/nearest?latitude=40.6413&longitude=-73.7781&limit=3"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "icaoCode": "KJFK",
          "iataCode": "JFK",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 0,
          "runways": "@any"
        },
        {
          "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
          "icaoCode": "KPHL",
          "iataCode": "PHL",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 82,
          "runways": "@any"
        },
        {
          "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
          "icaoCode": "KBOS",
          "iataCode": "BOS",
          "city": "@any",
          "name": "@any",
          "country": "@any",
          "timezone": "@any",
          "location": "@any",
          "continent": "@any",
          "dataQuality": "@any",
          "aerodromeType": "@any",
          "annualPassengers": "@any",
          "awaitsOsmUpdate": "@any",
          "osmUpdateFailure": "@any",
          "lastDataUpdate": "@any",
          "shape": "@any",
          "distanceNm": 162,
          "runways": "@any"
        }
      ]
      """

  Scenario: As a pilot I see each nearby airport's runways, ordered by designator
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/nearest?latitude=40.6413&longitude=-73.7781&limit=1"
    Then the response status should be 200
    And the response body property "0.runways" should contain:
      """json
      [
        {
          "id": "6bbf43a4-9242-4f04-b195-6a7bcd1f14c4",
          "airportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "designator": "04L",
          "length": 3682,
          "width": 61,
          "displace": null,
          "trueHeading": 31,
          "magneticHeading": 40,
          "elevation": 4,
          "surfaceType": "concrete",
          "lightingType": "unknown",
          "coordinates": {
            "latitude": 40.6220346,
            "longitude": -73.7855848
          }
        },
        {
          "id": "8324e63e-24ab-44d6-9e57-68be895f8afe",
          "airportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "designator": "04R",
          "length": 2560,
          "width": 61,
          "displace": null,
          "trueHeading": 31,
          "magneticHeading": 40,
          "elevation": 4,
          "surfaceType": "asphalt",
          "lightingType": "unknown",
          "coordinates": {
            "latitude": 40.6254357,
            "longitude": -73.7703494
          }
        },
        {
          "id": "638de008-7d77-4ad7-ab4e-2f05c4f7b710",
          "airportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "designator": "13L",
          "length": 3048,
          "width": 61,
          "displace": null,
          "trueHeading": 121,
          "magneticHeading": 130,
          "elevation": 4,
          "surfaceType": "asphalt",
          "lightingType": "unknown",
          "coordinates": {
            "latitude": 40.6577735,
            "longitude": -73.7902373
          }
        },
        {
          "id": "d3bded3e-febe-4f1e-9a37-75bf0bf11aee",
          "airportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "designator": "13R",
          "length": 4423,
          "width": 61,
          "displace": null,
          "trueHeading": 121,
          "magneticHeading": 130,
          "elevation": 4,
          "surfaceType": "concrete",
          "lightingType": "unknown",
          "coordinates": {
            "latitude": 40.6483674,
            "longitude": -73.816711
          }
        },
        {
          "id": "eb89ade5-d0d1-42cc-a437-9a81a554dc0d",
          "airportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "designator": "22L",
          "length": 2560,
          "width": 61,
          "displace": null,
          "trueHeading": 211,
          "magneticHeading": 220,
          "elevation": 4,
          "surfaceType": "asphalt",
          "lightingType": "unknown",
          "coordinates": {
            "latitude": 40.6452432,
            "longitude": -73.7548683
          }
        },
        {
          "id": "2d43a458-02ca-4089-9bdd-b0eaa96d6433",
          "airportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "designator": "22R",
          "length": 3682,
          "width": 61,
          "displace": null,
          "trueHeading": 211,
          "magneticHeading": 220,
          "elevation": 4,
          "surfaceType": "concrete",
          "lightingType": "unknown",
          "coordinates": {
            "latitude": 40.6505148,
            "longitude": -73.7633228
          }
        },
        {
          "id": "12881dbb-929e-466c-86a7-3639d8472269",
          "airportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "designator": "31L",
          "length": 4423,
          "width": 61,
          "displace": null,
          "trueHeading": 301,
          "magneticHeading": 310,
          "elevation": 4,
          "surfaceType": "concrete",
          "lightingType": "unknown",
          "coordinates": {
            "latitude": 40.6280016,
            "longitude": -73.7717843
          }
        },
        {
          "id": "5caaed05-d5ec-4129-bfd2-3b2a2cf9f39f",
          "airportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "designator": "31R",
          "length": 3048,
          "width": 61,
          "displace": 314,
          "trueHeading": 301,
          "magneticHeading": 310,
          "elevation": 4,
          "surfaceType": "asphalt",
          "lightingType": "unknown",
          "coordinates": {
            "latitude": 40.6437308,
            "longitude": -73.7592669
          }
        }
      ]
      """

  Scenario Outline: As a pilot I cannot ask for the nearest airports with <case>
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/nearest?<query>"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "message": "Request validation failed.",
        "error": "Bad Request",
        "violations": {
          "<property>": <violations>
        }
      }
      """

    Examples:
      | case                | query                                       | property  | violations                                                                                                                                               |
      | a latitude above 90 | latitude=91&longitude=-73.7781              | latitude  | ["latitude must not be greater than 90"]                                                                                                                 |
      | a blank latitude    | latitude=&longitude=-73.7781                | latitude  | ["latitude must not be greater than 90", "latitude must not be less than -90", "latitude must be a number conforming to the specified constraints"]      |
      | no longitude        | latitude=40.6413                            | longitude | ["longitude must not be greater than 180", "longitude must not be less than -180", "longitude must be a number conforming to the specified constraints"] |
      | a limit of 0        | latitude=40.6413&longitude=-73.7781&limit=0 | limit     | ["limit must not be less than 1"]                                                                                                                        |

  Scenario: As an unauthorized user I cannot list the nearest airports
    When I send a "GET" request to "/api/v1/airport/nearest?latitude=40.6413&longitude=-73.7781"
    Then the response status should be 401
