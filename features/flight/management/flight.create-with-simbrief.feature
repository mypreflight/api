Feature: Create a flight with Simbrief

  Scenario: As an admin I cannot create a flight with Simbrief
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As operations user with SimBrief connected I can create a flight with Simbrief
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "flightNumber": "LH80",
        "callsign": "DLH80",
        "atcCallsign": "DLH5PJ",
        "isEtops": true,
        "status": "created",
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-05T09:00:00.000Z",
            "takeoffTime": "2026-01-05T09:20:00.000Z",
            "arrivalTime": "2026-01-05T17:10:00.000Z",
            "onBlockTime": "2026-01-05T17:25:00.000Z"
          }
        },
        "aircraft": {
          "id": "9f5da1a4-f09e-4961-8299-82d688337d1f",
          "airframe": {
            "type": "A339",
            "iataType": "339",
            "name": "Airbus A330-900",
            "cruiseSpeed": { "value": 0.8, "unit": "mach" },
            "serviceCeiling": 41400,
            "performanceCode": "D",
            "weightCategory": "heavy",
            "serviceType": "passenger"
          },
          "registration": "D-AIMC",
          "selcal": "LR-CK",
          "livery": "Fanhansa (2024)",
          "operator": {
            "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
            "icaoCode": "DLH",
            "iataCode": "LH",
            "shortName": "Lufthansa",
            "fullName": "Deutsche Lufthansa AG",
            "callsign": "LUFTHANSA"
          },
          "cabinLayout": null
        },
        "operator": {
          "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "icaoCode": "DLH",
          "iataCode": "LH",
          "shortName": "Lufthansa",
          "fullName": "Deutsche Lufthansa AG",
          "callsign": "LUFTHANSA"
        },
        "airports": [
          {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "city": {
              "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
              "name": "Frankfurt"
            },
            "name": "Frankfurt Rhein/Main",
            "country": {
              "code": "DE",
              "name": "Germany"
            },
            "timezone": "Europe/Berlin",
            "continent": "europe",
            "dataQuality": "flagship",
            "location": {
              "latitude": 50.04693,
              "longitude": 8.57397
            },
            "type": "departure",
            "shape": "@coordinates"
          },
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
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 40.6413,
              "longitude": -73.7781
            },
            "type": "destination",
            "shape": "@coordinates"
          },
          {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "icaoCode": "KBOS",
            "iataCode": "BOS",
            "city": {
              "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
              "name": "Boston"
            },
            "name": "Boston Logan Intl",
            "country": {
              "code": "US",
              "name": "United States of America"
            },
            "timezone": "America/New_York",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 42.36454,
              "longitude": -71.01663
            },
            "type": "destination_alternate",
            "shape": "@coordinates"
          },
          {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "icaoCode": "KPHL",
            "iataCode": "PHL",
            "city": {
              "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
              "name": "Philadelphia"
            },
            "name": "Philadelphia Intl",
            "country": {
              "code": "US",
              "name": "United States of America"
            },
            "timezone": "America/New_York",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 39.87113,
              "longitude": -75.24349
            },
            "type": "destination_alternate",
            "shape": "@coordinates"
          },
          {
            "id": "fa8ee2e9-fb94-4416-9ed0-4811efd488ae",
            "icaoCode": "CYYR",
            "iataCode": "YYR",
            "city": {
              "id": "4670768b-9029-4de4-a078-19284031b8c5",
              "name": "Goose Bay"
            },
            "name": "Goose Bay Intl",
            "country": {
              "code": "CA",
              "name": "Canada"
            },
            "timezone": "America/Goose_Bay",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 53.319168,
              "longitude": -60.409444
            },
            "type": "enroute_alternate",
            "shape": "@coordinates"
          },
          {
            "id": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
            "icaoCode": "BIKF",
            "iataCode": "KEF",
            "city": {
              "id": "bb33c063-d0c3-4468-98ce-a048a78f409a",
              "name": "Reykjavik"
            },
            "name": "Reykjavik Keflavik",
            "country": {
              "code": "IS",
              "name": "Iceland"
            },
            "timezone": "Atlantic/Reykjavik",
            "continent": "europe",
            "dataQuality": "flagship",
            "location": {
              "latitude": 63.985,
              "longitude": -22.6056
            },
            "type": "etops_entry",
            "shape": "@coordinates"
          },
          {
            "id": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
            "icaoCode": "CYYT",
            "iataCode": "YYT",
            "city": {
              "id": "e5c4da3c-30af-4a50-be48-832cdb854cd7",
              "name": "St. Johns"
            },
            "name": "St. Johns Intl",
            "country": {
              "code": "CA",
              "name": "Canada"
            },
            "timezone": "America/St_Johns",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 47.61861,
              "longitude": -52.751945
            },
            "type": "etops_exit",
            "shape": "@coordinates"
          },
          {
            "id": "@uuid",
            "icaoCode": "CYQX",
            "iataCode": "YQX",
            "city": {
              "id": "@uuid",
              "name": "Gander"
            },
            "name": "Gander Intl",
            "country": {
              "code": "CA",
              "name": "Canada"
            },
            "timezone": "America/St_Johns",
            "continent": "north_america",
            "dataQuality": "low",
            "location": {
              "latitude": 48.936901,
              "longitude": -54.5681
            },
            "type": "etops_suitable",
            "shape": "@coordinates"
          }
        ],
        "departureParkingPositionId": null,
        "departureRunwayId": "32121288-2550-4b81-a558-9a7193ef6c97",
        "arrivalParkingPositionId": null,
        "arrivalRunwayId": "6bbf43a4-9242-4f04-b195-6a7bcd1f14c4",
        "isFlightDiverted": false,
        "isEmergencyDeclared": false,
        "hasFlightPath": false,
        "hasNotoc": true,
        "isOffBlockDelayed": false,
        "isPlannedByOperations": true,
        "actualFuelBurned": null,
        "source": "simbrief",
        "tracking": "private",
        "serviceType": "passenger",
        "createdAt": "@date('within 1 minute from now')",
        "pilot": null
      }
      """
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/crew"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "name": "Alberto Holcomb",
          "email": "alberto.holcomb@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fo",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "name": "Katrina Livingston",
          "email": "katrina.livingston@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "pu",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "name": "Clara Reeves",
          "email": "clara.reeves@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "name": "Gregg Simon",
          "email": "gregg.simon@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "name": "Lela Vaughn",
          "email": "lela.vaughn@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "name": "Virgil Rivers",
          "email": "virgil.rivers@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state

  Scenario: Importing a plan stores its ETOPS point fuel, cruise figures, alternate legs and fuel impacts
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/etops-briefing"
    Then the response status should be 200
    And the response body property "etops.points.0.fuel" should contain:
      """json
      {
        "estimatedOnBoard": 37577,
        "minimumOnBoard": 31841,
        "critical": 12310,
        "diversionBurn": 10180,
        "diversionSeconds": 5040,
        "diversionAltitude": 10000
      }
      """
    And the response body property "etops.points.1.fuel" should contain:
      """json
      {
        "estimatedOnBoard": 29976,
        "minimumOnBoard": 24240,
        "critical": 23180,
        "diversionBurn": 20240,
        "diversionSeconds": 9900,
        "diversionAltitude": 10000
      }
      """
    And the response body property "etops.points.2.fuel" should contain:
      """json
      {
        "estimatedOnBoard": 20096,
        "minimumOnBoard": 14360,
        "critical": 11870,
        "diversionBurn": 9790,
        "diversionSeconds": 4860,
        "diversionAltitude": 10000
      }
      """
    And the response body property "fuelPlan" should contain:
      """json
      {
        "costIndex": 30,
        "initialAltitude": 35000,
        "stepClimbs": [
          { "ident": "EDDF", "altitude": 35000 },
          { "ident": "LAMSO", "altitude": 36000 },
          { "ident": "DIGBY", "altitude": 37000 },
          { "ident": "5730N", "altitude": 38000 },
          { "ident": "5650N", "altitude": 39000 }
        ],
        "averageWindComponent": -38,
        "routeDistanceNm": 3837,
        "airDistanceNm": 4176,
        "alternates": [
          {
            "airportId": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "ordinal": 1,
            "distanceNm": 187,
            "airDistanceNm": 178,
            "cruiseAltitude": 30000,
            "timeSeconds": 2880,
            "burnKg": 4200,
            "averageWindComponent": 18
          },
          {
            "airportId": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "ordinal": 2,
            "distanceNm": 101,
            "airDistanceNm": 108,
            "cruiseAltitude": 16000,
            "timeSeconds": 1860,
            "burnKg": 2690,
            "averageWindComponent": -14
          }
        ],
        "impacts": [
          {
            "kind": "level_minus_6000",
            "timeSeconds": 19734,
            "timeDifferenceSeconds": -66,
            "tripBurnKg": 59392,
            "burnDifferenceKg": 1392,
            "rampFuelKg": 73070,
            "initialAltitude": 29000,
            "costIndex": 30
          },
          {
            "kind": "level_minus_4000",
            "timeSeconds": 19756,
            "timeDifferenceSeconds": -44,
            "tripBurnKg": 58812,
            "burnDifferenceKg": 812,
            "rampFuelKg": 72472,
            "initialAltitude": 31000,
            "costIndex": 30
          },
          {
            "kind": "level_minus_2000",
            "timeSeconds": 19778,
            "timeDifferenceSeconds": -22,
            "tripBurnKg": 58348,
            "burnDifferenceKg": 348,
            "rampFuelKg": 71994,
            "initialAltitude": 33000,
            "costIndex": 30
          },
          {
            "kind": "cost_index_higher",
            "timeSeconds": 19642,
            "timeDifferenceSeconds": -158,
            "tripBurnKg": 58696,
            "burnDifferenceKg": 696,
            "rampFuelKg": 72353,
            "initialAltitude": 35000,
            "costIndex": 100
          },
          {
            "kind": "cost_index_lower",
            "timeSeconds": 20097,
            "timeDifferenceSeconds": 297,
            "tripBurnKg": 56840,
            "burnDifferenceKg": -1160,
            "rampFuelKg": 70441,
            "initialAltitude": 35000,
            "costIndex": 0
          },
          {
            "kind": "zero_fuel_weight_plus_1000",
            "timeSeconds": 19808,
            "timeDifferenceSeconds": 8,
            "tripBurnKg": 58192,
            "burnDifferenceKg": 192,
            "rampFuelKg": 71834,
            "initialAltitude": 35000,
            "costIndex": 30
          },
          {
            "kind": "zero_fuel_weight_minus_1000",
            "timeSeconds": 19793,
            "timeDifferenceSeconds": -7,
            "tripBurnKg": 57818,
            "burnDifferenceKg": -182,
            "rampFuelKg": 71449,
            "initialAltitude": 35000,
            "costIndex": 30
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: Importing a plan that carries no fuel figures stores no fuel plan
    Given I am signed in as "operations with Simbrief ID but empty etops"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/etops-briefing"
    Then the response status should be 200
    And the response body property "fuelPlan" should contain:
      """json
      null
      """
    And I set database to initial state

  Scenario: As operations user with a SimBrief plan whose ETOPS section is empty I can create a flight
    Given I am signed in as "operations with Simbrief ID but empty etops"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "flightNumber": "LH80",
        "callsign": "DLH80",
        "atcCallsign": "DLH80",
        "isEtops": true,
        "status": "created",
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-05T09:00:00.000Z",
            "takeoffTime": "2026-01-05T09:20:00.000Z",
            "arrivalTime": "2026-01-05T17:10:00.000Z",
            "onBlockTime": "2026-01-05T17:25:00.000Z"
          }
        },
        "aircraft": {
          "id": "9f5da1a4-f09e-4961-8299-82d688337d1f",
          "airframe": {
            "type": "A339",
            "iataType": "339",
            "name": "Airbus A330-900",
            "cruiseSpeed": { "value": 0.8, "unit": "mach" },
            "serviceCeiling": 41400,
            "performanceCode": "D",
            "weightCategory": "heavy",
            "serviceType": "passenger"
          },
          "registration": "D-AIMC",
          "selcal": "LR-CK",
          "livery": "Fanhansa (2024)",
          "operator": {
            "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
            "icaoCode": "DLH",
            "iataCode": "LH",
            "shortName": "Lufthansa",
            "fullName": "Deutsche Lufthansa AG",
            "callsign": "LUFTHANSA"
          },
          "cabinLayout": null
        },
        "operator": {
          "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "icaoCode": "DLH",
          "iataCode": "LH",
          "shortName": "Lufthansa",
          "fullName": "Deutsche Lufthansa AG",
          "callsign": "LUFTHANSA"
        },
        "airports": [
          {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "city": {
              "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
              "name": "Frankfurt"
            },
            "name": "Frankfurt Rhein/Main",
            "country": {
              "code": "DE",
              "name": "Germany"
            },
            "timezone": "Europe/Berlin",
            "continent": "europe",
            "dataQuality": "flagship",
            "location": {
              "latitude": 50.04693,
              "longitude": 8.57397
            },
            "type": "departure",
            "shape": "@coordinates"
          },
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
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 40.6413,
              "longitude": -73.7781
            },
            "type": "destination",
            "shape": "@coordinates"
          },
          {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "icaoCode": "KBOS",
            "iataCode": "BOS",
            "city": {
              "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
              "name": "Boston"
            },
            "name": "Boston Logan Intl",
            "country": {
              "code": "US",
              "name": "United States of America"
            },
            "timezone": "America/New_York",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 42.36454,
              "longitude": -71.01663
            },
            "type": "destination_alternate",
            "shape": "@coordinates"
          },
          {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "icaoCode": "KPHL",
            "iataCode": "PHL",
            "city": {
              "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
              "name": "Philadelphia"
            },
            "name": "Philadelphia Intl",
            "country": {
              "code": "US",
              "name": "United States of America"
            },
            "timezone": "America/New_York",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 39.87113,
              "longitude": -75.24349
            },
            "type": "destination_alternate",
            "shape": "@coordinates"
          },
          {
            "id": "fa8ee2e9-fb94-4416-9ed0-4811efd488ae",
            "icaoCode": "CYYR",
            "iataCode": "YYR",
            "city": {
              "id": "4670768b-9029-4de4-a078-19284031b8c5",
              "name": "Goose Bay"
            },
            "name": "Goose Bay Intl",
            "country": {
              "code": "CA",
              "name": "Canada"
            },
            "timezone": "America/Goose_Bay",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 53.319168,
              "longitude": -60.409444
            },
            "type": "enroute_alternate",
            "shape": "@coordinates"
          }
        ],
        "departureParkingPositionId": null,
        "departureRunwayId": "32121288-2550-4b81-a558-9a7193ef6c97",
        "arrivalParkingPositionId": null,
        "arrivalRunwayId": "6bbf43a4-9242-4f04-b195-6a7bcd1f14c4",
        "isFlightDiverted": false,
        "isEmergencyDeclared": false,
        "hasFlightPath": false,
        "hasNotoc": true,
        "isOffBlockDelayed": false,
        "isPlannedByOperations": true,
        "actualFuelBurned": null,
        "source": "simbrief",
        "tracking": "private",
        "serviceType": "passenger",
        "createdAt": "@date('within 1 minute from now')",
        "pilot": null
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew without SimBrief connected I cannot import a flight
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "User has not connected SimBrief ID."
      }
      """

  Scenario: As a cabin crew with SimBrief connected I import my flight and I am checked in with the estimated times of the plan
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
        "simbriefUserId": "123456"
      }
      """
    Then the response status should be 201
    Given I am signed in with a new session as "new cabin crew"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And the response body property "status" should contain:
      """json
      "checked_in"
      """
    And the response body property "timesheet" should contain:
      """json
      {
        "scheduled": {
          "offBlockTime": "2026-01-05T09:00:00.000Z",
          "takeoffTime": "2026-01-05T09:20:00.000Z",
          "arrivalTime": "2026-01-05T17:10:00.000Z",
          "onBlockTime": "2026-01-05T17:25:00.000Z"
        },
        "estimated": {
          "offBlockTime": "2026-01-05T09:05:00.000Z",
          "takeoffTime": "2026-01-05T09:23:00.000Z",
          "arrivalTime": "2026-01-05T17:14:00.000Z",
          "onBlockTime": "2026-01-05T17:26:00.000Z"
        }
      }
      """
    And the response body property "pilot" should contain:
      """json
      {
        "id": "@uuid",
        "name": "Nina Doe",
        "pilotLicenseId": "UK-54321",
        "totalFlightTime": 0
      }
      """
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/events"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.preliminary-loadsheet-updated",
          "payload": {},
          "actor": {
            "id": "@uuid",
            "name": "Nina Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.released",
          "payload": { "captainId": "@uuid" },
          "actor": {
            "id": "@uuid",
            "name": "Nina Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.pilot-checked-in",
          "payload": {},
          "actor": {
            "id": "@uuid",
            "name": "Nina Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    When I send a "PATCH" request to "/api/v1/flight/{{flightId}}/departure-parking-position" with body:
      """json
      { "departureParkingPositionId": "ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9" }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/user/me"
    Then the response status should be 200
    And the response body property "currentFlightId" should contain:
      """json
      "@uuid"
      """
    And I set database to initial state

  Scenario: As a cabin crew with a flight in progress I cannot import another flight
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      {
        "simbriefUserId": "123456"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 409
    And the response body should contain:
      """json
      {
        "statusCode": 409,
        "error": "Conflict",
        "message": "A flight is already in progress. Close it before importing another plan."
      }
      """
    And I set database to initial state

  Scenario: As operations user importing a plan for an aircraft not in the fleet I create it unconfirmed
    Given I am signed in as "operations with Simbrief ID but non existing aircraft"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And the response body property "aircraft" should contain:
      """json
      {
        "id": "@uuid",
        "airframe": {
          "type": "A339",
          "iataType": "339",
          "name": "Airbus A330-900",
          "cruiseSpeed": { "value": 0.8, "unit": "mach" },
          "serviceCeiling": 41400,
          "performanceCode": "D",
          "weightCategory": "heavy",
          "serviceType": "passenger"
        },
        "registration": "D-TEST",
        "selcal": null,
        "livery": "@defaultLivery('Lufthansa')",
        "operator": {
          "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "icaoCode": "DLH",
          "iataCode": "LH",
          "shortName": "Lufthansa",
          "fullName": "Deutsche Lufthansa AG",
          "callsign": "LUFTHANSA"
        },
        "cabinLayout": null
      }
      """
    And I remember the response body property "aircraft.id" as "aircraftId"
    When I send a "GET" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/{{aircraftId}}"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "airframe": {
          "type": "A339",
          "iataType": "339",
          "name": "Airbus A330-900",
          "cruiseSpeed": { "value": 0.8, "unit": "mach" },
          "serviceCeiling": 41400,
          "performanceCode": "D",
          "weightCategory": "heavy",
          "serviceType": "passenger"
        },
        "registration": "D-TEST",
        "selcal": null,
        "livery": "@defaultLivery('Lufthansa')",
        "currentState": "planned",
        "etopsThresholdMinutes": null,
        "isConfirmed": false,
        "cabinLayout": null,
        "holdVariant": null,
        "baseAirport": null,
        "lastAirport": null,
        "lastAirportUpdatedAt": null,
        "lastParkingPosition": null
      }
      """
    And I set database to initial state

  Scenario: As operations user I cannot import a plan that flies a fleet aircraft as a different type
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "PATCH" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f" with body:
      """json
      {
        "type": "A359"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 409
    And the response body should contain:
      """json
      {
        "statusCode": 409,
        "error": "Conflict",
        "message": "Aircraft D-AIMC is registered as A359, but the flight plan uses A339."
      }
      """
    And I set database to initial state

  Scenario: As operations user with a SimBrief plan referencing an airport missing from database I import it from SkyLink and create a flight
    Given I am signed in as "operations with Simbrief ID and alternate airport missing from database"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "flightNumber": "LH80",
        "callsign": "DLH80",
        "atcCallsign": "DLH80",
        "isEtops": true,
        "status": "created",
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-05T09:00:00.000Z",
            "takeoffTime": "2026-01-05T09:20:00.000Z",
            "arrivalTime": "2026-01-05T17:10:00.000Z",
            "onBlockTime": "2026-01-05T17:25:00.000Z"
          }
        },
        "aircraft": {
          "id": "9f5da1a4-f09e-4961-8299-82d688337d1f",
          "airframe": {
            "type": "A339",
            "iataType": "339",
            "name": "Airbus A330-900",
            "cruiseSpeed": { "value": 0.8, "unit": "mach" },
            "serviceCeiling": 41400,
            "performanceCode": "D",
            "weightCategory": "heavy",
            "serviceType": "passenger"
          },
          "registration": "D-AIMC",
          "selcal": "LR-CK",
          "livery": "Fanhansa (2024)",
          "operator": {
            "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
            "icaoCode": "DLH",
            "iataCode": "LH",
            "shortName": "Lufthansa",
            "fullName": "Deutsche Lufthansa AG",
            "callsign": "LUFTHANSA"
          },
          "cabinLayout": null
        },
        "operator": {
          "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "icaoCode": "DLH",
          "iataCode": "LH",
          "shortName": "Lufthansa",
          "fullName": "Deutsche Lufthansa AG",
          "callsign": "LUFTHANSA"
        },
        "airports": [
          {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "city": {
              "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
              "name": "Frankfurt"
            },
            "name": "Frankfurt Rhein/Main",
            "country": {
              "code": "DE",
              "name": "Germany"
            },
            "timezone": "Europe/Berlin",
            "continent": "europe",
            "dataQuality": "flagship",
            "location": {
              "latitude": 50.04693,
              "longitude": 8.57397
            },
            "type": "departure",
            "shape": "@coordinates"
          },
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
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 40.6413,
              "longitude": -73.7781
            },
            "type": "destination",
            "shape": "@coordinates"
          },
          {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "icaoCode": "KBOS",
            "iataCode": "BOS",
            "city": {
              "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
              "name": "Boston"
            },
            "name": "Boston Logan Intl",
            "country": {
              "code": "US",
              "name": "United States of America"
            },
            "timezone": "America/New_York",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "latitude": 42.36454,
              "longitude": -71.01663
            },
            "type": "destination_alternate",
            "shape": "@coordinates"
          },
          {
            "id": "@uuid",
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
            "continent": "europe",
            "dataQuality": "low",
            "location": {
              "latitude": 51.47060013,
              "longitude": -0.461941
            },
            "type": "enroute_alternate",
            "shape": null
          }
        ],
        "departureParkingPositionId": null,
        "departureRunwayId": "32121288-2550-4b81-a558-9a7193ef6c97",
        "arrivalParkingPositionId": null,
        "arrivalRunwayId": "6bbf43a4-9242-4f04-b195-6a7bcd1f14c4",
        "isFlightDiverted": false,
        "isEmergencyDeclared": false,
        "hasFlightPath": false,
        "hasNotoc": true,
        "isOffBlockDelayed": false,
        "isPlannedByOperations": true,
        "actualFuelBurned": null,
        "source": "simbrief",
        "tracking": "private",
        "serviceType": "passenger",
        "createdAt": "@date('within 1 minute from now')",
        "pilot": null
      }
      """
    When I send a "GET" request to "/api/v1/airport"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
          "icaoCode": "EDDF",
          "iataCode": "FRA",
          "city": {
            "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
            "name": "Frankfurt"
          },
          "name": "Frankfurt Rhein/Main",
          "country": {
            "code": "DE",
            "name": "Germany"
          },
          "timezone": "Europe/Berlin",
          "location": {
            "latitude": 50.04693,
            "longitude": 8.57397
          },
          "continent": "europe",
          "dataQuality": "flagship",
          "aerodromeType": "international_hub",
          "annualPassengers": {
            "count": 63100559,
            "year": 2025,
            "source": "Eurostat"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
          "icaoCode": "EPWA",
          "iataCode": "WAW",
          "city": {
            "id": "ec2d2121-804b-4f8f-a9d7-991ebd8465e8",
            "name": "Warsaw"
          },
          "name": "Warsaw Chopin",
          "country": {
            "code": "PL",
            "name": "Poland"
          },
          "timezone": "Europe/Warsaw",
          "location": {
            "latitude": 52.16575,
            "longitude": 20.967123
          },
          "continent": "europe",
          "dataQuality": "flagship",
          "aerodromeType": "international_hub",
          "annualPassengers": {
            "count": 24079757,
            "year": 2025,
            "source": "Eurostat"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": "2026-12-23T12:50:00.000Z"
        },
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
          "lastDataUpdate": null
        },
        {
          "id": "79b8f884-f67d-4585-b540-36b0be7f551e",
          "icaoCode": "LFPG",
          "iataCode": "CDG",
          "city": {
            "id": "17c8f21f-b5a3-41f5-a1e3-16f4100c2342",
            "name": "Paris"
          },
          "name": "Paris Charles de Gaulle",
          "country": {
            "code": "FR",
            "name": "France"
          },
          "timezone": "Europe/Paris",
          "location": {
            "latitude": 49.00896,
            "longitude": 2.55412
          },
          "continent": "europe",
          "dataQuality": "flagship",
          "aerodromeType": "international_hub",
          "annualPassengers": {
            "count": 72002540,
            "year": 2025,
            "source": "Eurostat"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "fa8ee2e9-fb94-4416-9ed0-4811efd488ae",
          "icaoCode": "CYYR",
          "iataCode": "YYR",
          "city": {
            "id": "4670768b-9029-4de4-a078-19284031b8c5",
            "name": "Goose Bay"
          },
          "name": "Goose Bay Intl",
          "country": {
            "code": "CA",
            "name": "Canada"
          },
          "timezone": "America/Goose_Bay",
          "location": {
            "latitude": 53.319168,
            "longitude": -60.409444
          },
          "continent": "north_america",
          "dataQuality": "flagship",
          "aerodromeType": "local",
          "annualPassengers": {
            "count": 182158,
            "year": 2019,
            "source": "Wikidata"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "icaoCode": "BIKF",
          "iataCode": "KEF",
          "city": {
            "id": "bb33c063-d0c3-4468-98ce-a048a78f409a",
            "name": "Reykjavik"
          },
          "name": "Reykjavik Keflavik",
          "country": {
            "code": "IS",
            "name": "Iceland"
          },
          "timezone": "Atlantic/Reykjavik",
          "location": {
            "latitude": 63.985,
            "longitude": -22.6056
          },
          "continent": "europe",
          "dataQuality": "flagship",
          "aerodromeType": "commercial",
          "annualPassengers": {
            "count": 8129930,
            "year": 2025,
            "source": "Eurostat"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
          "icaoCode": "CYYT",
          "iataCode": "YYT",
          "city": {
            "id": "e5c4da3c-30af-4a50-be48-832cdb854cd7",
            "name": "St. Johns"
          },
          "name": "St. Johns Intl",
          "country": {
            "code": "CA",
            "name": "Canada"
          },
          "timezone": "America/St_Johns",
          "location": {
            "latitude": 47.61861,
            "longitude": -52.751945
          },
          "continent": "north_america",
          "dataQuality": "flagship",
          "aerodromeType": "commercial",
          "annualPassengers": {
            "count": 1260000,
            "year": 2023,
            "source": "Wikidata"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
          "icaoCode": "KPHL",
          "iataCode": "PHL",
          "city": {
            "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
            "name": "Philadelphia"
          },
          "name": "Philadelphia Intl",
          "country": {
            "code": "US",
            "name": "United States of America"
          },
          "timezone": "America/New_York",
          "location": {
            "latitude": 39.87113,
            "longitude": -75.24349
          },
          "continent": "north_america",
          "dataQuality": "flagship",
          "aerodromeType": "commercial",
          "annualPassengers": {
            "count": 29559698,
            "year": 2025,
            "source": "FAA"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
          "icaoCode": "KBOS",
          "iataCode": "BOS",
          "city": {
            "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
            "name": "Boston"
          },
          "name": "Boston Logan Intl",
          "country": {
            "code": "US",
            "name": "United States of America"
          },
          "timezone": "America/New_York",
          "location": {
            "latitude": 42.36454,
            "longitude": -71.01663
          },
          "continent": "north_america",
          "dataQuality": "flagship",
          "aerodromeType": "international_hub",
          "annualPassengers": {
            "count": 42042306,
            "year": 2025,
            "source": "FAA"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "icaoCode": "EDDW",
          "iataCode": "BRE",
          "city": {
            "id": "11fe7e0d-ef97-4a1d-9a87-8ad9da64fd91",
            "name": "Bremen"
          },
          "name": "Bremen",
          "country": {
            "code": "DE",
            "name": "Germany"
          },
          "timezone": "Europe/Berlin",
          "location": {
            "latitude": 53.0475,
            "longitude": 8.786667
          },
          "continent": "europe",
          "dataQuality": "low",
          "aerodromeType": "commercial",
          "annualPassengers": {
            "count": 1991086,
            "year": 2025,
            "source": "Eurostat"
          },
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "93a9db1c-5047-489c-a018-178c3abd8a02",
          "icaoCode": "LFPO",
          "iataCode": "ORY",
          "city": {
            "id": "17c8f21f-b5a3-41f5-a1e3-16f4100c2342",
            "name": "Paris"
          },
          "name": "Paris Orly",
          "country": {
            "code": "FR",
            "name": "France"
          },
          "timezone": "Europe/Paris",
          "location": {
            "latitude": 48.7233,
            "longitude": 2.35944
          },
          "continent": "europe",
          "dataQuality": "low",
          "aerodromeType": "international_hub",
          "annualPassengers": {
            "count": 34920768,
            "year": 2025,
            "source": "Eurostat"
          },
          "awaitsOsmUpdate": true,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "2f1c5a84-6d3b-4e77-9a12-8c5b3e9d4f60",
          "icaoCode": "EINN",
          "iataCode": "SNN",
          "city": {
            "id": "5a2e8c17-9b64-4d3f-8e71-2c6a9f4b1d83",
            "name": "Shannon"
          },
          "name": "Shannon Intl",
          "country": {
            "code": "IE",
            "name": "Ireland"
          },
          "timezone": "Europe/Dublin",
          "location": {
            "latitude": 52.701978,
            "longitude": -8.924817
          },
          "continent": "europe",
          "dataQuality": "low",
          "aerodromeType": "commercial",
          "annualPassengers": {
            "count": 2219842,
            "year": 2025,
            "source": "Eurostat"
          },
          "awaitsOsmUpdate": true,
          "osmUpdateFailure": {
            "reason": "unavailable",
            "failedAt": "2026-01-03T18:42:00.000Z"
          },
          "lastDataUpdate": "2026-01-03T18:41:00.000Z"
        },
        {
          "id": "8b47e2d1-3f96-4c58-b0a7-6d2e9f1c4a83",
          "icaoCode": "CYQX",
          "iataCode": "YQX",
          "city": {
            "id": "7d1b4f96-2a58-4c67-b3e9-8f5c1a7d2e64",
            "name": "Gander"
          },
          "name": "Gander Intl",
          "country": {
            "code": "CA",
            "name": "Canada"
          },
          "timezone": "America/St_Johns",
          "location": {
            "latitude": 48.936901,
            "longitude": -54.5681
          },
          "continent": "north_america",
          "dataQuality": "low",
          "aerodromeType": "local",
          "annualPassengers": null,
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": null,
          "lastDataUpdate": null
        },
        {
          "id": "c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29",
          "icaoCode": "EIKN",
          "iataCode": "NOC",
          "city": {
            "id": "b6e3a827-4d19-4f52-9c7a-3e8b5d1f6a94",
            "name": "Knock"
          },
          "name": "Ireland West Knock",
          "country": {
            "code": "IE",
            "name": "Ireland"
          },
          "timezone": "Europe/Dublin",
          "location": {
            "latitude": 53.910278,
            "longitude": -8.818611
          },
          "continent": "europe",
          "dataQuality": "low",
          "aerodromeType": null,
          "annualPassengers": null,
          "awaitsOsmUpdate": false,
          "osmUpdateFailure": {
            "reason": "unavailable",
            "failedAt": "2026-01-03T18:52:00.000Z"
          },
          "lastDataUpdate": "2026-01-03T18:41:00.000Z"
        },
        {
          "id": "@uuid",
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
          "awaitsOsmUpdate": true,
          "osmUpdateFailure": null,
          "lastDataUpdate": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state

  Scenario: As operations without Simbrief ID I cannot create a flight with SimBrief
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "User has not connected SimBrief ID."
      }
      """

  Scenario: As an unauthorized user I cannot create a flight with SimBrief
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

  Scenario: NOTAMs of the plan origin and destination are stored on import
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/notam"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "notamId": "A1001/26",
          "dateCreated": "2026-08-01T05:40:00.000Z",
          "dateEffective": "2026-08-01T06:00:00.000Z",
          "dateExpire": "2099-12-31T23:59:00.000Z",
          "dateModified": "2026-08-01T05:40:00.000Z",
          "dateImported": "@date('within 1 minute from now')",
          "html": "<b>TWY N16</b> <b>CLOSED</b> BTN <b>TWY N15</b> AND <b>TWY N17</b>.",
          "text": "TWY N16 CLOSED BTN TWY N15 AND TWY N17.",
          "raw": "A1001/26 NOTAMN\n Q) EDGG/QMXLC/IV/BO /A /000/999/5002N00834E005\n A) EDDF B) 2608010600 C) 9912312359\n E) TWY N16 CLOSED BTN TWY N15 AND TWY N17.",
          "nrc": "NOTAMN",
          "qcode": "QMXLC",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Taxiway",
          "qcodeStatus": "Closed",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "taxiway",
              "name": "N16",
              "extent": "between",
              "from": "N15",
              "to": "N17",
              "isLimited": false,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        },
        {
          "notamId": "A1002/26",
          "dateCreated": "2026-07-20T07:45:00.000Z",
          "dateEffective": "2026-07-20T08:00:00.000Z",
          "dateExpire": null,
          "dateModified": "2026-07-20T07:45:00.000Z",
          "dateImported": "@date('within 1 minute from now')",
          "html": "CRANE ERECTED 850M SW OF <b>ARP</b>, ELEV 512FT, MARKED AND LGTD.",
          "text": "CRANE ERECTED 850M SW OF ARP, ELEV 512FT, MARKED AND LGTD.",
          "raw": "A1002/26 NOTAMN\n Q) EDGG/QOBCE/IV/M  /AE/000/002/5002N00834E001\n A) EDDF B) 2607200800 C) PERM\n E) CRANE ERECTED 850M SW OF ARP, ELEV 512FT, MARKED AND LGTD.",
          "nrc": "NOTAMN",
          "qcode": "QOBCE",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Obstacle",
          "qcodeStatus": "Erected",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [],
          "isUnderstood": true
        }
      ]
      """
    When I send a "GET" request to "/api/v1/airport/3c721cc6-c653-4fad-be43-dc9d6a149383/notam"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "notamId": "A2001/26",
          "dateCreated": "2026-08-02T03:30:00.000Z",
          "dateEffective": "2026-08-02T04:00:00.000Z",
          "dateExpire": "2099-12-31T23:59:00.000Z",
          "dateModified": "2026-08-02T03:30:00.000Z",
          "dateImported": "@date('within 1 minute from now')",
          "html": "<b>RWY 04L/22R</b> <b>CLSD</b>.",
          "text": "RWY 04L/22R CLSD.",
          "raw": "A2001/26 NOTAMN\n Q) KZNY/QMRLC/IV/NBO/A /000/999/4038N07346W005\n A) KJFK B) 2608020400 C) 9912312359\n E) RWY 04L/22R CLSD.",
          "nrc": "NOTAMN",
          "qcode": "QMRLC",
          "qcodeCategory": "Runway",
          "qcodeSubject": "Runway",
          "qcodeStatus": "Closed",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "runway",
              "name": "04L",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "runway",
              "name": "22R",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        }
      ]
      """
    And I set database to initial state

  Scenario: NOTAMs of the plan alternates and ETOPS airports are stored on import
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/airport/fa8ee2e9-fb94-4416-9ed0-4811efd488ae/notam"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "notamId": "A4001/26",
          "dateCreated": "2026-08-04T06:30:00.000Z",
          "dateEffective": "2026-08-04T07:00:00.000Z",
          "dateExpire": "2099-12-31T23:59:00.000Z",
          "dateModified": "2026-08-04T06:30:00.000Z",
          "dateImported": "@date('within 1 minute from now')",
          "html": "<b>APRON</b> I NORTH SIDE <b>CLSD</b>.",
          "text": "APRON I NORTH SIDE CLSD.",
          "raw": "A4001/26 NOTAMN\n Q) CZQX/QMNLC/IV/BO /A /000/999/5319N06018W005\n A) CYYR B) 2608040700 C) 9912312359\n E) APRON I NORTH SIDE CLSD.",
          "nrc": "NOTAMN",
          "qcode": "QMNLC",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Apron",
          "qcodeStatus": "Closed",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "apron",
              "name": "I NORTH SIDE",
              "extent": "part",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        }
      ]
      """
    And I set database to initial state

  Scenario: NOTAMs of the plan are left out at an airport followed at the FAA
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/notam"
    Then the response status should be 200
    And the response body list "" should have 7 entries
    And every "source" of the response body list "" should be one of "faa"
    And I set database to initial state

  Scenario: Importing a plan twice does not duplicate the airport NOTAMs
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/notam"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "notamId": "A1001/26",
          "dateCreated": "2026-08-01T05:40:00.000Z",
          "dateEffective": "2026-08-01T06:00:00.000Z",
          "dateExpire": "2099-12-31T23:59:00.000Z",
          "dateModified": "2026-08-01T05:40:00.000Z",
          "dateImported": "@date('within 1 minute from now')",
          "html": "<b>TWY N16</b> <b>CLOSED</b> BTN <b>TWY N15</b> AND <b>TWY N17</b>.",
          "text": "TWY N16 CLOSED BTN TWY N15 AND TWY N17.",
          "raw": "A1001/26 NOTAMN\n Q) EDGG/QMXLC/IV/BO /A /000/999/5002N00834E005\n A) EDDF B) 2608010600 C) 9912312359\n E) TWY N16 CLOSED BTN TWY N15 AND TWY N17.",
          "nrc": "NOTAMN",
          "qcode": "QMXLC",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Taxiway",
          "qcodeStatus": "Closed",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "taxiway",
              "name": "N16",
              "extent": "between",
              "from": "N15",
              "to": "N17",
              "isLimited": false,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        },
        {
          "notamId": "A1002/26",
          "dateCreated": "2026-07-20T07:45:00.000Z",
          "dateEffective": "2026-07-20T08:00:00.000Z",
          "dateExpire": null,
          "dateModified": "2026-07-20T07:45:00.000Z",
          "dateImported": "@date('within 1 minute from now')",
          "html": "CRANE ERECTED 850M SW OF <b>ARP</b>, ELEV 512FT, MARKED AND LGTD.",
          "text": "CRANE ERECTED 850M SW OF ARP, ELEV 512FT, MARKED AND LGTD.",
          "raw": "A1002/26 NOTAMN\n Q) EDGG/QOBCE/IV/M  /AE/000/002/5002N00834E001\n A) EDDF B) 2607200800 C) PERM\n E) CRANE ERECTED 850M SW OF ARP, ELEV 512FT, MARKED AND LGTD.",
          "nrc": "NOTAMN",
          "qcode": "QOBCE",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Obstacle",
          "qcodeStatus": "Erected",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [],
          "isUnderstood": true
        }
      ]
      """
    And I set database to initial state

  Scenario: An airport the imported plan reports no NOTAMs for is cleared
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "GET" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/notam"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "notamId": "A0231/26",
          "dateCreated": "2026-07-11T15:00:00.000Z",
          "dateEffective": "2026-07-11T16:00:00.000Z",
          "dateExpire": "2099-10-31T23:59:00.000Z",
          "dateModified": "2026-07-11T15:00:00.000Z",
          "dateImported": "2026-08-01T06:00:00.000Z",
          "html": "<b>TWY E</b> <b>CLSD</b> BTN <b>TWY K</b> AND <b>TWY L</b>.",
          "text": "TWY E CLSD BTN TWY K AND TWY L.",
          "raw": "A0231/26 NOTAMN\n Q) KZNY/QMXLC/IV/BO /A /000/999/3952N07514W005\n A) KPHL B) 2607111600 C) 9910312359\n E) TWY E CLSD BTN TWY K AND TWY L.",
          "nrc": "NOTAMN",
          "qcode": "QMXLC",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Taxiway",
          "qcodeStatus": "Closed",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "taxiway",
              "name": "E",
              "extent": "between",
              "from": "K",
              "to": "L",
              "isLimited": false,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        }
      ]
      """
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/notam"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """
    And I set database to initial state

  Scenario: An airport absent from the imported plan keeps its NOTAMs
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/notam"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "notamId": "A4501/99",
          "dateCreated": "2026-07-20T12:00:00.000Z",
          "dateEffective": "2099-01-01T00:00:00.000Z",
          "dateExpire": "2099-06-30T23:59:00.000Z",
          "dateModified": "2026-07-20T12:00:00.000Z",
          "dateImported": "2026-08-01T06:00:00.000Z",
          "html": "<b>APRON</b> 3 <b>WORK IN PROGRESS</b>, STANDS 301 THRU 309 NOT AVBL.",
          "text": "APRON 3 WORK IN PROGRESS, STANDS 301 THRU 309 NOT AVBL.",
          "raw": "A4501/99 NOTAMN\n Q) EPWW/QMNLW/IV/BO /A /000/999/5210N02058E005\n A) EPWA B) 9901010000 C) 9906302359\n E) APRON 3 WORK IN PROGRESS, STANDS 301 THRU 309 NOT AVBL.",
          "nrc": "NOTAMN",
          "qcode": "QMNLW",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Apron",
          "qcodeStatus": "Work in progress",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "stand",
              "name": "301",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "302",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "303",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "304",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "305",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "306",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "307",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "308",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "309",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        },
        {
          "notamId": "A3912/26",
          "dateCreated": "2026-07-01T13:53:00.000Z",
          "dateEffective": "2026-07-01T14:00:00.000Z",
          "dateExpire": "2099-12-31T22:00:00.000Z",
          "dateModified": "2026-07-01T13:53:00.000Z",
          "dateImported": "2026-08-01T06:00:00.000Z",
          "html": "<b>TWY V</b> <b>CLOSED</b> FOR ACFT CATEGORY F BTN <b>TWY S2</b> AND <b>TWY Y</b>.",
          "text": "TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.",
          "raw": "A3912/26 NOTAMN\n Q) EPWW/QMXLC/IV/BO /A /000/999/5210N02058E005\n A) EPWA B) 2607011400 C) 9912312200\n E) TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.",
          "nrc": "NOTAMN",
          "qcode": "QMXLC",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Taxiway",
          "qcodeStatus": "Closed",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "taxiway",
              "name": "V",
              "extent": "between",
              "from": "S2",
              "to": "Y",
              "isLimited": true,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        },
        {
          "notamId": "A2204/26",
          "dateCreated": "2026-06-15T08:10:00.000Z",
          "dateEffective": "2026-06-15T09:00:00.000Z",
          "dateExpire": null,
          "dateModified": "2026-06-16T11:20:00.000Z",
          "dateImported": "2026-08-01T06:00:00.000Z",
          "html": "BIRD ACTIVITY IN THE VICINITY OF <b>AD</b>.",
          "text": "BIRD ACTIVITY IN THE VICINITY OF AD.",
          "raw": "A2204/26 NOTAMN\n Q) EPWW/QFAXX/IV/NBO/A /000/999/5210N02058E005\n A) EPWA B) 2606150900 C) PERM\n E) BIRD ACTIVITY IN THE VICINITY OF AD.",
          "nrc": "NOTAMN",
          "qcode": "QFAXX",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Airport",
          "qcodeStatus": "Concentration of birds",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "wildlife"
            }
          ],
          "isUnderstood": true
        }
      ]
      """
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/notam"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "notamId": "A4501/99",
          "dateCreated": "2026-07-20T12:00:00.000Z",
          "dateEffective": "2099-01-01T00:00:00.000Z",
          "dateExpire": "2099-06-30T23:59:00.000Z",
          "dateModified": "2026-07-20T12:00:00.000Z",
          "dateImported": "2026-08-01T06:00:00.000Z",
          "html": "<b>APRON</b> 3 <b>WORK IN PROGRESS</b>, STANDS 301 THRU 309 NOT AVBL.",
          "text": "APRON 3 WORK IN PROGRESS, STANDS 301 THRU 309 NOT AVBL.",
          "raw": "A4501/99 NOTAMN\n Q) EPWW/QMNLW/IV/BO /A /000/999/5210N02058E005\n A) EPWA B) 9901010000 C) 9906302359\n E) APRON 3 WORK IN PROGRESS, STANDS 301 THRU 309 NOT AVBL.",
          "nrc": "NOTAMN",
          "qcode": "QMNLW",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Apron",
          "qcodeStatus": "Work in progress",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "stand",
              "name": "301",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "302",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "303",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "304",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "305",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "306",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "307",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "308",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            },
            {
              "kind": "closure",
              "facility": "stand",
              "name": "309",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        },
        {
          "notamId": "A3912/26",
          "dateCreated": "2026-07-01T13:53:00.000Z",
          "dateEffective": "2026-07-01T14:00:00.000Z",
          "dateExpire": "2099-12-31T22:00:00.000Z",
          "dateModified": "2026-07-01T13:53:00.000Z",
          "dateImported": "2026-08-01T06:00:00.000Z",
          "html": "<b>TWY V</b> <b>CLOSED</b> FOR ACFT CATEGORY F BTN <b>TWY S2</b> AND <b>TWY Y</b>.",
          "text": "TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.",
          "raw": "A3912/26 NOTAMN\n Q) EPWW/QMXLC/IV/BO /A /000/999/5210N02058E005\n A) EPWA B) 2607011400 C) 9912312200\n E) TWY V CLOSED FOR ACFT CATEGORY F BTN TWY S2 AND TWY Y.",
          "nrc": "NOTAMN",
          "qcode": "QMXLC",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Taxiway",
          "qcodeStatus": "Closed",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "closure",
              "facility": "taxiway",
              "name": "V",
              "extent": "between",
              "from": "S2",
              "to": "Y",
              "isLimited": true,
              "maxWingspan": null
            }
          ],
          "isUnderstood": true
        },
        {
          "notamId": "A2204/26",
          "dateCreated": "2026-06-15T08:10:00.000Z",
          "dateEffective": "2026-06-15T09:00:00.000Z",
          "dateExpire": null,
          "dateModified": "2026-06-16T11:20:00.000Z",
          "dateImported": "2026-08-01T06:00:00.000Z",
          "html": "BIRD ACTIVITY IN THE VICINITY OF <b>AD</b>.",
          "text": "BIRD ACTIVITY IN THE VICINITY OF AD.",
          "raw": "A2204/26 NOTAMN\n Q) EPWW/QFAXX/IV/NBO/A /000/999/5210N02058E005\n A) EPWA B) 2606150900 C) PERM\n E) BIRD ACTIVITY IN THE VICINITY OF AD.",
          "nrc": "NOTAMN",
          "qcode": "QFAXX",
          "qcodeCategory": "Airport",
          "qcodeSubject": "Airport",
          "qcodeStatus": "Concentration of birds",
          "source": "simbrief",
          "classification": null,
          "schedule": null,
          "isEndEstimated": false,
          "facts": [
            {
              "kind": "wildlife"
            }
          ],
          "isUnderstood": true
        }
      ]
      """
    And I set database to initial state

  Scenario: Importing a plan for an aircraft without a cabin layout still builds the load and the notification to captain
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/manifest"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Aircraft flying this flight has no cabin layout assigned, so the flight has no manifest."
      }
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/cargo-manifest"
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/notoc"
    Then the response status should be 200
    And I set database to initial state

  Scenario: Importing a plan for an aircraft whose seat map AeroLOPA cannot serve imports the flight without a passenger manifest
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "aa-77w-2"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/manifest"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Flight has no manifest yet. It is generated from the preliminary loadsheet."
      }
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/cargo-manifest"
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/notoc"
    Then the response status should be 200
    And I set database to initial state

  Scenario: Importing a plan for an aircraft with a cabin layout seats its passengers straight away
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "lh-74h"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/manifest"
    Then the response status should be 200
    And the response body property "passengerCount" should contain:
      """json
      348
      """
    And the response body property "passengersByCabin" should contain:
      """json
      { "first": 7, "business": 76, "premium_economy": 30, "economy": 235 }
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body property "0.passengersByCabin" should contain:
      """json
      { "first": 7, "business": 76, "premium_economy": 30, "economy": 235 }
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/cargo-manifest"
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/notoc"
    Then the response status should be 200
    And I set database to initial state

  Scenario: Importing a plan with more passengers than the cabin has seats waits until it is accepted, and then keeps the weights as planned
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "de-321"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 409
    And the response body should contain:
      """json
      {
        "statusCode": 409,
        "error": "Conflict",
        "message": "The SimBrief plan carries 348 passengers, but the cabin of its aircraft seats 220. Accept the plan to import it with 220 passengers on the passenger list and its weights as planned."
      }
      """
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief" with body:
      """json
      {
        "acceptAboveSeatCapacity": true
      }
      """
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body property "0.passengers" should contain:
      """json
      220
      """
    And the response body property "0.payload" should contain:
      """json
      37.932
      """
    And the response body property "0.zeroFuelWeight" should contain:
      """json
      206.523
      """
    And the response body property "0.cargo" should contain:
      """json
      8.004
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/manifest"
    Then the response status should be 200
    And the response body property "passengerCount" should contain:
      """json
      220
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/cargo-manifest"
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/notoc"
    Then the response status should be 200
    And I set database to initial state

  Scenario: Importing a plan that fits the cabin needs no acceptance, and accepting it changes nothing
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "lh-74h"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief" with body:
      """json
      {
        "acceptAboveSeatCapacity": true
      }
      """
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body property "0.passengers" should contain:
      """json
      348
      """
    And I set database to initial state

  Scenario: Accepting a plan with more passengers than seats takes a yes or no
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief" with body:
      """json
      {
        "acceptAboveSeatCapacity": "yes"
      }
      """
    Then the response status should be 400
    And the response body property "violations" should contain:
      """json
      {
        "acceptAboveSeatCapacity": ["acceptAboveSeatCapacity must be a boolean value"]
      }
      """

  Scenario: As a cabin crew I accept a plan with more passengers than seats and I am checked in
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "de-321"
      }
      """
    Then the response status should be 200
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
        "simbriefUserId": "123456"
      }
      """
    Then the response status should be 201
    Given I am signed in with a new session as "new cabin crew"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 409
    And the response body property "message" should contain:
      """json
      "The SimBrief plan carries 348 passengers, but the cabin of its aircraft seats 220. Accept the plan to import it with 220 passengers on the passenger list and its weights as planned."
      """
    When I send a "GET" request to "/api/v1/user/me"
    Then the response status should be 200
    And the response body property "currentFlightId" should contain:
      """json
      null
      """
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief" with body:
      """json
      {
        "acceptAboveSeatCapacity": true
      }
      """
    Then the response status should be 201
    And the response body property "status" should contain:
      """json
      "checked_in"
      """
    And I set database to initial state

  Scenario: As a cabin crew who refuses plans with more passengers than seats I cannot import one, even accepting it
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "de-321"
      }
      """
    Then the response status should be 200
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
        "simbriefUserId": "123456"
      }
      """
    Then the response status should be 201
    Given I am signed in with a new session as "new cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/simbrief-settings" with body:
      """json
      {
        "refusePlansAboveSeatCapacity": true
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief" with body:
      """json
      {
        "acceptAboveSeatCapacity": true
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "The SimBrief plan carries 348 passengers, but the cabin of its aircraft seats 220. Your settings refuse a plan with more passengers than seats."
      }
      """
    When I send a "GET" request to "/api/v1/user/me"
    Then the response status should be 200
    And the response body property "currentFlightId" should contain:
      """json
      null
      """
    When I send a "PATCH" request to "/api/v1/user/me/simbrief-settings" with body:
      """json
      {
        "refusePlansAboveSeatCapacity": false
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief" with body:
      """json
      {
        "acceptAboveSeatCapacity": true
      }
      """
    Then the response status should be 201
    And I set database to initial state
