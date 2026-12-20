Feature: List every aircraft the current user has flown, once each

  Scenario: Cabin crew get each aircraft once, the latest check-in first, with where it is now
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/aircraft-history"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      23
      """
    And the response body list "" should have distinct "id" values
    And the response body property "0.registration" should contain:
      """json
      "LX-VCA"
      """
    And the response body property "22.registration" should contain:
      """json
      "D-AIML"
      """
    And the only entry of the response body list "" with "registration" set to "N728AN" should contain:
      """json
      {
        "id": "30a0d850-5440-436d-95a2-fa8fdc79f715",
        "registration": "N728AN",
        "airframe": {
          "type": "B77W",
          "iataType": "77W",
          "name": "Boeing 777-300ER",
          "cruiseSpeed": {
            "value": 0.84,
            "unit": "mach"
          },
          "serviceCeiling": 43000,
          "performanceCode": "D",
          "weightCategory": "heavy",
          "serviceType": "passenger"
        },
        "livery": "Stand Up To Cancer (2023)",
        "isConfirmed": true,
        "lastAirport": {
          "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "icaoCode": "KJFK",
          "iataCode": "JFK",
          "name": "New York JFK",
          "location": {
            "latitude": 40.6413,
            "longitude": -73.7781
          },
          "city": {
            "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
            "name": "New York"
          }
        },
        "lastAirportUpdatedAt": "2026-01-02T09:00:00.000Z",
        "operator": {
          "id": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "icaoCode": "AAL",
          "iataCode": "AA",
          "shortName": "American Airlines",
          "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
        },
        "flights": [
          {
            "id": "d085c107-308d-48e6-9c93-beca6552a8a3",
            "flightNumber": "AA4917",
            "departureAirport": {
              "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
              "icaoCode": "KBOS",
              "iataCode": "BOS",
              "name": "Boston Logan Intl",
              "location": {
                "latitude": 42.36454,
                "longitude": -71.01663
              },
              "city": {
                "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
                "name": "Boston"
              }
            },
            "destinationAirport": {
              "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
              "icaoCode": "KPHL",
              "iataCode": "PHL",
              "name": "Philadelphia Intl",
              "location": {
                "latitude": 39.87113,
                "longitude": -75.24349
              },
              "city": {
                "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
                "name": "Philadelphia"
              }
            },
            "landingAirport": {
              "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
              "icaoCode": "KPHL",
              "iataCode": "PHL",
              "name": "Philadelphia Intl",
              "location": {
                "latitude": 39.87113,
                "longitude": -75.24349
              },
              "city": {
                "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
                "name": "Philadelphia"
              }
            },
            "actualOffBlockTime": "2026-01-01T13:10:00.000Z",
            "actualOnBlockTime": "2026-01-01T14:41:00.000Z"
          }
        ]
      }
      """

  Scenario: An aircraft flown on several flights lists each, the latest check-in first, none landed yet
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/aircraft-history"
    Then the response status should be 200
    And the only entry of the response body list "" with "registration" set to "D-AIDA" should contain:
      """json
      {
        "id": "7d27a031-5abb-415f-bde5-1aa563ad394e",
        "registration": "D-AIDA",
        "airframe": {
          "type": "A321",
          "iataType": "321",
          "name": "Airbus A321-200",
          "cruiseSpeed": {
            "value": 0.78,
            "unit": "mach"
          },
          "serviceCeiling": 39000,
          "performanceCode": "C",
          "weightCategory": "medium",
          "serviceType": "passenger"
        },
        "livery": "Sunshine (2024)",
        "isConfirmed": true,
        "lastAirport": {
          "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "icaoCode": "KJFK",
          "iataCode": "JFK",
          "name": "New York JFK",
          "location": {
            "latitude": 40.6413,
            "longitude": -73.7781
          },
          "city": {
            "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
            "name": "New York"
          }
        },
        "lastAirportUpdatedAt": "2026-01-02T18:00:00.000Z",
        "operator": {
          "id": "5c649579-22eb-4c07-a96c-b74a77f53871",
          "icaoCode": "CFG",
          "iataCode": "DE",
          "shortName": "Condor",
          "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/condor.png"
        },
        "flights": [
          {
            "id": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
            "flightNumber": "DE1015",
            "departureAirport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main",
              "location": {
                "latitude": 50.04693,
                "longitude": 8.57397
              },
              "city": {
                "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
                "name": "Frankfurt"
              }
            },
            "destinationAirport": {
              "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
              "icaoCode": "KJFK",
              "iataCode": "JFK",
              "name": "New York JFK",
              "location": {
                "latitude": 40.6413,
                "longitude": -73.7781
              },
              "city": {
                "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
                "name": "New York"
              }
            },
            "landingAirport": null,
            "actualOffBlockTime": null,
            "actualOnBlockTime": null
          },
          {
            "id": "a7cd765c-8dcf-40b6-99a5-dae4a5c974b6",
            "flightNumber": "DE1014",
            "departureAirport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main",
              "location": {
                "latitude": 50.04693,
                "longitude": 8.57397
              },
              "city": {
                "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
                "name": "Frankfurt"
              }
            },
            "destinationAirport": {
              "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
              "icaoCode": "KJFK",
              "iataCode": "JFK",
              "name": "New York JFK",
              "location": {
                "latitude": 40.6413,
                "longitude": -73.7781
              },
              "city": {
                "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
                "name": "New York"
              }
            },
            "landingAirport": null,
            "actualOffBlockTime": null,
            "actualOnBlockTime": null
          }
        ]
      }
      """

  Scenario: A diverted flight lands at its diversion airport
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d5e8f1a2-3b4c-4d5e-9f6a-7b8c9d0e1f2a/report-on-block"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/user/me/aircraft-history"
    Then the response status should be 200
    And the only entry of the response body list "" with "registration" set to "D-AIMH" should contain:
      """json
      {
        "id": "5637d186-d9e4-45e4-9940-ae6f6552c9ae",
        "registration": "D-AIMH",
        "airframe": {
          "type": "A339",
          "iataType": "339",
          "name": "Airbus A330-900",
          "cruiseSpeed": {
            "value": 0.8,
            "unit": "mach"
          },
          "serviceCeiling": 41400,
          "performanceCode": "D",
          "weightCategory": "heavy",
          "serviceType": "passenger"
        },
        "livery": "Siegerflieger (2023)",
        "isConfirmed": true,
        "lastAirport": {
          "id": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "icaoCode": "EDDW",
          "iataCode": "BRE",
          "name": "Bremen",
          "location": "@coordinates",
          "city": "@any"
        },
        "lastAirportUpdatedAt": "@date('within 1 minute from now')",
        "operator": {
          "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "icaoCode": "DLH",
          "iataCode": "LH",
          "shortName": "Lufthansa",
          "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/lufthansa.png"
        },
        "flights": [
          {
            "id": "d5e8f1a2-3b4c-4d5e-9f6a-7b8c9d0e1f2a",
            "flightNumber": "LH103",
            "departureAirport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main",
              "location": {
                "latitude": 50.04693,
                "longitude": 8.57397
              },
              "city": {
                "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
                "name": "Frankfurt"
              }
            },
            "destinationAirport": {
              "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
              "icaoCode": "KJFK",
              "iataCode": "JFK",
              "name": "New York JFK",
              "location": {
                "latitude": 40.6413,
                "longitude": -73.7781
              },
              "city": {
                "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
                "name": "New York"
              }
            },
            "landingAirport": {
              "id": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
              "icaoCode": "EDDW",
              "iataCode": "BRE",
              "name": "Bremen",
              "location": "@coordinates",
              "city": "@any"
            },
            "actualOffBlockTime": "2026-01-01T13:10:00.000Z",
            "actualOnBlockTime": "@date('within 1 minute from now')"
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: Another cabin crew member sees only the aircraft they flew
    Given I am signed in as "Vera Doe"
    When I send a "GET" request to "/api/v1/user/me/aircraft-history"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      1
      """
    And the response body property "0.registration" should contain:
      """json
      "D-AIMD"
      """
    And the response body property "0.flights.length" should contain:
      """json
      1
      """
    And the response body property "0.flights.0.flightNumber" should contain:
      """json
      "LH404"
      """

  Scenario: A user who has flown nothing gets an empty list
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/user/me/aircraft-history"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: An unauthorized user cannot list the aircraft history
    When I send a "GET" request to "/api/v1/user/me/aircraft-history"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
