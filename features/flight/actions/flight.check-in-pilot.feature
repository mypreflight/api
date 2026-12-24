Feature: Check in pilot for flight

  Scenario: As an admin I cannot check in pilot for flight
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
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

  Scenario: As operations I cannot check in pilot for flight
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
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

  Scenario: As a cabin crew I can check in pilot for flight
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "23952e79-6b38-49ed-a1db-bd4d9b3cedab"
    Then I should receive flight event history within 2000ms
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "23952e79-6b38-49ed-a1db-bd4d9b3cedab",
        "flightNumber": "AA4906",
        "callsign": "AAL4906",
        "atcCallsign": "AAL06J",
        "isEtops": false,
        "status": "checked_in",
        "timesheet": {
          "scheduled": {
            "arrivalTime": "2026-01-01T14:13:00.000Z",
            "onBlockTime": "2026-01-01T14:31:00.000Z",
            "takeoffTime": "2026-01-01T13:15:00.000Z",
            "offBlockTime": "2026-01-01T13:00:00.000Z"
          },
          "estimated": {
            "arrivalTime": "2026-01-01T14:03:00.000Z",
            "onBlockTime": "2026-01-01T14:21:00.000Z",
            "takeoffTime": "2026-01-01T13:15:00.000Z",
            "offBlockTime": "2026-01-01T13:00:00.000Z"
          }
        },
        "aircraft": {
          "id": "a10c21e3-3ac1-4265-9d12-da9baefa2d98",
          "airframe": {
            "type": "B77W",
            "iataType": "77W",
            "name": "Boeing 777-300ER",
            "cruiseSpeed": { "value": 0.84, "unit": "mach" },
            "serviceCeiling": 43000,
            "performanceCode": "D",
            "weightCategory": "heavy",
            "serviceType": "passenger"
          },
          "registration": "N78881",
          "selcal": "KY-JO",
          "livery": "Team USA (2023)",
          "operator": {
            "id": "1f630d38-ad24-47cc-950b-3783e71bbd10",
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "fullName": "American Airlines, Inc.",
            "callsign": "AMERICAN"
          },
          "cabinLayout": {
            "id": "aa-77w",
            "airlineIata": "AA",
            "aircraftIata": "77W",
            "variant": null,
            "revision": 1,
            "retired": false,
            "mismatched": false
          }
        },
        "operator": {
          "id": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "icaoCode": "AAL",
          "iataCode": "AA",
          "shortName": "American Airlines",
          "fullName": "American Airlines, Inc.",
          "callsign": "AMERICAN"
        },
        "airports": [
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
              "longitude": -71.01663,
              "latitude": 42.36454
            },
            "type": "departure",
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
            "type": "destination",
            "continent": "north_america",
            "dataQuality": "flagship",
            "location": {
              "longitude": -75.24349,
              "latitude": 39.87113
            },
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
              "longitude": -73.7781,
              "latitude": 40.6413
            },
            "type": "destination_alternate",
            "shape": "@coordinates"
          }
        ],
        "departureParkingPositionId": null,
        "departureRunwayId": "08a1d5f0-fbfb-4272-9cc4-6821506fe308",
        "arrivalParkingPositionId": null,
        "arrivalRunwayId": null,
        "isFlightDiverted": false,
        "isEmergencyDeclared": false,
        "hasFlightPath": false,
        "hasNotoc": true,
        "isOffBlockDelayed": false,
        "isPlannedByOperations": true,
        "actualFuelBurned": null,
        "source": "simbrief",
        "tracking": "public",
        "serviceType": "passenger",
        "createdAt": "2026-01-01T00:00:00.000Z",
        "pilot": {
          "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "name": "Rick Doe",
          "pilotLicenseId": "UK-31270",
          "totalFlightTime": 1642
        }
      }
      """
    When I send a "GET" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/events"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "784319d9-a6be-41c4-ad5c-9c0f691faffb",
          "scope": "operations",
          "type": "flight.created",
          "payload": {},
          "actor": {
            "id": "721ab705-8608-4386-86b4-2f391a3655a7",
            "name": "Alice Doe"
          },
          "createdAt": "2026-01-01T11:00:00.000Z"
        },
        {
          "id": "f434d000-963a-4603-9e4d-92aed0195a89",
          "scope": "operations",
          "type": "flight.preliminary-loadsheet-updated",
          "payload": {},
          "actor": {
            "id": "721ab705-8608-4386-86b4-2f391a3655a7",
            "name": "Alice Doe"
          },
          "createdAt": "2026-01-01T11:05:00.000Z"
        },
        {
          "id": "85530a54-1d5a-4943-a9fb-9b5ef39f6fc5",
          "scope": "operations",
          "type": "flight.released",
          "payload": {},
          "actor": {
            "id": "721ab705-8608-4386-86b4-2f391a3655a7",
            "name": "Alice Doe"
          },
          "createdAt": "2026-01-01T11:10:00.000Z"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.pilot-checked-in",
          "payload": {},
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/user/fcf6f4bc-290d-43a9-843c-409cd47e143d"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
        "name": "Rick Doe",
        "email": "cabin-crew@example.com",
        "role": "CabinCrew",
        "pilotLicenseId": "UK-31270",
        "currentFlightId": "23952e79-6b38-49ed-a1db-bd4d9b3cedab",
        "homeAirportId": "3c721cc6-c653-4fad-be43-dc9d6a149383",
        "lastAirportId": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
        "lastAirportUpdatedAt": "@date('within 1 minute from now')"
      }
      """
    When I send a "GET" request to "/api/v1/user/fcf6f4bc-290d-43a9-843c-409cd47e143d/travel"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "userId": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "type": "performing_flight",
          "status": "pending",
          "departureAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "name": "Boston Logan Intl",
            "iataCode": "BOS"
          },
          "destinationAirport": {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "name": "Philadelphia Intl",
            "iataCode": "PHL"
          },
          "distance": 230,
          "flightId": "23952e79-6b38-49ed-a1db-bd4d9b3cedab",
          "createdAt": "@date('within 1 minute from now')",
          "updatedAt": null
        },
        {
          "id": "@uuid",
          "userId": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "type": "dead_head_automatic",
          "status": "finished",
          "departureAirport": {
            "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
            "name": "New York JFK",
            "iataCode": "JFK"
          },
          "destinationAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "name": "Boston Logan Intl",
            "iataCode": "BOS"
          },
          "distance": 162,
          "flightId": "23952e79-6b38-49ed-a1db-bd4d9b3cedab",
          "createdAt": "@date('within 1 minute from now')",
          "updatedAt": null
        },
        {
          "id": "b92a34c1-3d77-4a6b-9d11-80c95ccc01db",
          "userId": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "type": "performing_flight",
          "status": "pending",
          "departureAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "name": "Boston Logan Intl",
            "iataCode": "BOS"
          },
          "destinationAirport": {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "name": "Philadelphia Intl",
            "iataCode": "PHL"
          },
          "distance": 243,
          "flightId": "04be266c-df78-4bec-9f50-281cc02ce7f2",
          "createdAt": "2026-01-01T09:00:00.000Z",
          "updatedAt": null
        }
      ]
      """
    When I send a "GET" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/aircraft/a10c21e3-3ac1-4265-9d12-da9baefa2d98/reposition"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "aircraftId": "a10c21e3-3ac1-4265-9d12-da9baefa2d98",
          "type": "performing_flight",
          "status": "pending",
          "departureAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "name": "Boston Logan Intl",
            "iataCode": "BOS"
          },
          "destinationAirport": {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "name": "Philadelphia Intl",
            "iataCode": "PHL"
          },
          "distance": 230,
          "flightId": "23952e79-6b38-49ed-a1db-bd4d9b3cedab",
          "createdAt": "@date('within 1 minute from now')",
          "updatedAt": null
        },
        {
          "id": "@uuid",
          "aircraftId": "a10c21e3-3ac1-4265-9d12-da9baefa2d98",
          "type": "dead_head_automatic",
          "status": "finished",
          "departureAirport": {
            "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
            "name": "New York JFK",
            "iataCode": "JFK"
          },
          "destinationAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "name": "Boston Logan Intl",
            "iataCode": "BOS"
          },
          "distance": 162,
          "flightId": "23952e79-6b38-49ed-a1db-bd4d9b3cedab",
          "createdAt": "@date('within 1 minute from now')",
          "updatedAt": null
        },
        {
          "id": "4072bdb0-5a63-4d02-abc5-40d5d18a7abc",
          "aircraftId": "a10c21e3-3ac1-4265-9d12-da9baefa2d98",
          "type": "performing_flight",
          "status": "pending",
          "departureAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "name": "Boston Logan Intl",
            "iataCode": "BOS"
          },
          "destinationAirport": {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "name": "Philadelphia Intl",
            "iataCode": "PHL"
          },
          "distance": 243,
          "flightId": "04be266c-df78-4bec-9f50-281cc02ce7f2",
          "createdAt": "2026-01-01T09:00:00.000Z",
          "updatedAt": null
        }
      ]
      """
    When I send a "GET" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/aircraft/a10c21e3-3ac1-4265-9d12-da9baefa2d98"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "a10c21e3-3ac1-4265-9d12-da9baefa2d98",
        "airframe": {
          "type": "B77W",
          "iataType": "77W",
          "name": "Boeing 777-300ER",
          "cruiseSpeed": { "value": 0.84, "unit": "mach" },
          "serviceCeiling": 43000,
          "performanceCode": "D",
          "weightCategory": "heavy",
          "serviceType": "passenger"
        },
        "livery": "Team USA (2023)",
        "registration": "N78881",
        "selcal": "KY-JO",
        "currentState": "checked_in",
        "etopsThresholdMinutes": 180,
        "isConfirmed": true,
        "cabinLayout": {
          "id": "aa-77w",
          "airlineIata": "AA",
          "aircraftIata": "77W",
          "variant": null,
          "revision": 1,
          "retired": false,
          "mismatched": false
        },
        "baseAirport": {
          "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
          "iataCode": "JFK",
          "name": "New York JFK",
          "city": {
            "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
            "name": "New York"
          },
          "country": {
            "code": "US",
            "name": "United States of America"
          },
          "location": "@coordinates"
        },
        "lastAirport": {
          "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
          "iataCode": "BOS",
          "name": "Boston Logan Intl",
          "city": {
            "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
            "name": "Boston"
          },
          "country": {
            "code": "US",
            "name": "United States of America"
          },
          "location": "@coordinates"
        },
        "lastAirportUpdatedAt": "@date('within 1 minute from now')",
        "holdVariant": null,
        "lastParkingPosition": null
      }
      """
    And I should receive a live flight event of type "flight.pilot-checked-in" within 2000ms
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/aircraft"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      26
      """
    And the response body property "0" should contain:
      """json
      {
        "id": "a10c21e3-3ac1-4265-9d12-da9baefa2d98",
        "registration": "N78881",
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
        "livery": "Team USA (2023)",
        "operator": {
          "id": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "icaoCode": "AAL",
          "iataCode": "AA",
          "shortName": "American Airlines",
          "fullName": "American Airlines, Inc.",
          "callsign": "AMERICAN"
        },
        "flight": {
          "id": "23952e79-6b38-49ed-a1db-bd4d9b3cedab",
          "flightNumber": "AA4906",
          "departureAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "iataCode": "BOS"
          },
          "arrivalAirport": {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "iataCode": "PHL"
          }
        }
      }
      """
    When I send a "GET" request to "/api/v1/user/me/aircraft-history"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      23
      """
    And the response body property "0.registration" should contain:
      """json
      "N78881"
      """
    And the response body property "0.flights" should contain:
      """json
      [
        {
          "id": "23952e79-6b38-49ed-a1db-bd4d9b3cedab",
          "flightNumber": "AA4906",
          "departureAirport": "@any",
          "destinationAirport": "@any",
          "landingAirport": null,
          "actualOffBlockTime": null,
          "actualOnBlockTime": null
        },
        {
          "id": "d2601432-e8cb-4018-8cee-f24aaaa29ca5",
          "flightNumber": "AA2018",
          "departureAirport": "@any",
          "destinationAirport": "@any",
          "landingAirport": null,
          "actualOffBlockTime": null,
          "actualOnBlockTime": null
        },
        {
          "id": "04be266c-df78-4bec-9f50-281cc02ce7f2",
          "flightNumber": "AA4913",
          "departureAirport": "@any",
          "destinationAirport": "@any",
          "landingAirport": null,
          "actualOffBlockTime": "@any",
          "actualOnBlockTime": null
        }
      ]
      """
    And I set database to initial state

  Scenario: Checking in a pilot sends a briefing to their linked Discord account
    Given I clear Discord messages directory
    And I am signed in as "operations"
    And I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "629be07f-5e65-429a-9d69-d34b99185f50" }
      """
    And the response status should be 200
    And I am signed in as "Michael Doe"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing ":clipboard: **Flight AA 4906 briefing**"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "Route: **Boston (BOS)** to **Philadelphia (PHL)**"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "Aircraft: **N78881** (Boeing 777-300ER)"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "out: 13:00z"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "off: 13:15z"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "on:  14:03z"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "in:  14:21z"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "block: 1h 21m"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "ATIS for BOS:"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "Logan airport, information Delta."
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "KBOS 081154Z 21009KT 10SM FEW040 24/16 A3000"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "KBOS 081120Z 0812/0918 21010KT P6SM FEW040"
    And I see Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab" containing "[**MyPreflight app**](http://localhost:5173/track/23952e79-6b38-49ed-a1db-bd4d9b3cedab/briefing)."
    And I set database to initial state
    And I clear Discord messages directory

  Scenario: The briefing carries no special load section for a flight with nothing in the hold
    Given I clear Discord messages directory
    And I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d7b3e5a2-4c81-4f69-b0d5-8e2a1c4f7b93/check-in" with body:
      """json
      {
        "offBlockTime": "2026-06-02T09:05:00.000Z",
        "takeoffTime": "2026-06-02T09:25:00.000Z",
        "arrivalTime": "2026-06-02T17:35:00.000Z",
        "onBlockTime": "2026-06-02T17:45:00.000Z"
      }
      """
    Then the response status should be 204
    And I see Discord "briefing" message for flight "d7b3e5a2-4c81-4f69-b0d5-8e2a1c4f7b93" containing ":clipboard: **Flight CV 2022 briefing**"
    And I see Discord "briefing" message for flight "d7b3e5a2-4c81-4f69-b0d5-8e2a1c4f7b93" not containing "Special load"
    And I set database to initial state
    And I clear Discord messages directory

  Scenario: The briefing tells the pilot what notifiable load the flight carries
    Given I clear Discord messages directory
    And I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380/check-in" with body:
      """json
      {
        "offBlockTime": "2026-06-02T09:05:00.000Z",
        "takeoffTime": "2026-06-02T09:25:00.000Z",
        "arrivalTime": "2026-06-02T17:35:00.000Z",
        "onBlockTime": "2026-06-02T17:45:00.000Z"
      }
      """
    Then the response status should be 204
    And I see Discord "briefing" message for flight "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380" containing ":warning: **Special load**"
    And I see Discord "briefing" message for flight "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380" containing "Dangerous goods: **3** (cargo aircraft only: **1**)"
    And I see Discord "briefing" message for flight "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380" containing "Other special loads: **4**"
    And I see Discord "briefing" message for flight "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380" containing "Highest cold chain risk: **low**"
    And I see Discord "briefing" message for flight "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380" containing "See the notification to captain on the flight page."
    And I see Discord "briefing" message for flight "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380" not containing "172-62001133"
    And I see Discord "briefing" message for flight "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380" not containing "Lithium ion batteries"
    And I see Discord "briefing" message for flight "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380" not containing "Live horses in air stalls"
    And I set database to initial state
    And I clear Discord messages directory

  Scenario: The briefing says so when the flight carries nothing notifiable
    Given I clear Discord messages directory
    And I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/b4bad5cf-c049-488b-b979-8ef8fc85cdb4/check-in" with body:
      """json
      {
        "offBlockTime": "2026-06-02T09:05:00.000Z",
        "takeoffTime": "2026-06-02T09:25:00.000Z",
        "arrivalTime": "2026-06-02T17:35:00.000Z",
        "onBlockTime": "2026-06-02T17:45:00.000Z"
      }
      """
    Then the response status should be 204
    And I see Discord "briefing" message for flight "b4bad5cf-c049-488b-b979-8ef8fc85cdb4" containing ":warning: **Special load**"
    And I see Discord "briefing" message for flight "b4bad5cf-c049-488b-b979-8ef8fc85cdb4" containing "No dangerous goods loaded."
    And I see Discord "briefing" message for flight "b4bad5cf-c049-488b-b979-8ef8fc85cdb4" not containing "Other special loads"
    And I set database to initial state
    And I clear Discord messages directory

  Scenario: Checking in a pilot sends the operational flight plan with the briefing
    Given I clear Discord messages directory
    And I am signed in as "Michael Doe"
    When I send a "POST" request to "/api/v1/flight/11087d20-ead0-4b7e-97ee-f1ef0ea29e4f/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-05T17:10:00.000Z",
        "onBlockTime": "2026-01-05T17:25:00.000Z",
        "takeoffTime": "2026-01-05T09:20:00.000Z",
        "offBlockTime": "2026-01-05T09:00:00.000Z"
      }
      """
    Then the response status should be 204
    And I see Discord "briefing" message for flight "11087d20-ead0-4b7e-97ee-f1ef0ea29e4f" containing ":clipboard: **Flight LH 81 briefing**"
    And I see Discord "briefing" message for flight "11087d20-ead0-4b7e-97ee-f1ef0ea29e4f" containing "Route: **Frankfurt (FRA)** to **New York (JFK)**"
    And I see Discord "briefing" message for flight "11087d20-ead0-4b7e-97ee-f1ef0ea29e4f" containing "Aircraft: **D-AIMK** (Airbus A330-900)"
    And I see Discord "briefing" message for flight "11087d20-ead0-4b7e-97ee-f1ef0ea29e4f" containing "out: 09:00z"
    And I see Discord "briefing" message for flight "11087d20-ead0-4b7e-97ee-f1ef0ea29e4f" containing "in:  17:25z"
    And I see Discord "briefing" message for flight "11087d20-ead0-4b7e-97ee-f1ef0ea29e4f" containing "block: 8h 25m"
    And I see Discord "briefing" message for flight "11087d20-ead0-4b7e-97ee-f1ef0ea29e4f" containing "https://www.simbrief.com/ofp/flightplans/EDDFKJFK_PDF_1769431274.pdf"
    And I set database to initial state
    And I clear Discord messages directory

  Scenario: Checking in a pilot without a linked Discord account sends no briefing
    Given I clear Discord messages directory
    And I am signed in as "operations"
    And I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "725f5df2-0c78-4fe8-89a2-52566c89cf7f" }
      """
    And the response status should be 200
    And I am signed in as "Alan Doe"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    And I see no Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab"
    And I set database to initial state

  Scenario: Checking in a pilot who turned briefings off sends no briefing
    Given I clear Discord messages directory
    And I am signed in as "operations"
    And I send a "PUT" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/captain" with body:
      """json
      { "captainId": "629be07f-5e65-429a-9d69-d34b99185f50" }
      """
    And the response status should be 200
    And I am signed in as "Michael Doe"
    When I send a "PATCH" request to "/api/v1/user/me/discord-settings" with body:
      """json
      {
        "briefingsEnabled": false
      }
      """
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "briefingsEnabled": false,
        "preliminaryLoadsheetEnabled": true,
        "finalLoadsheetEnabled": true,
        "delayUpdatesEnabled": true,
        "richPresenceEnabled": false
      }
      """
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    And I see no Discord "briefing" message for flight "23952e79-6b38-49ed-a1db-bd4d9b3cedab"
    And I set database to initial state

  Scenario: As a cabin crew I cannot check in pilot for flight twice
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot check in for flight, because flight is not ready.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """
    And I set database to initial state

  Scenario: A pilot cannot check in to a flight released to another pilot
    Given I am signed in as "Alan Doe"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Cannot check in for flight, because it is assigned to another captain.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """
    When I send a "GET" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab"
    Then the response status should be 200
    And the response body property "status" should contain:
      """json
      "ready"
      """
    And the response body property "pilot" should contain:
      """json
      {
        "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
        "name": "Rick Doe",
        "pilotLicenseId": "UK-31270",
        "totalFlightTime": 1642
      }
      """

  Scenario: No pilot can check in to a flight that awaits a captain
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot check in for flight, because Operations have not assigned it a captain yet.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As a cabin crew I cannot check in pilot when flight is not ready
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/3c8ba7a7-1085-423c-8cc3-d51f5ab0cd05/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T15:50:00.000Z",
        "onBlockTime": "2026-01-01T16:08:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot check in for flight, because flight is not ready.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: Checking in acknowledges the notification to captain, leaving the document itself alone
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380/check-in" with body:
      """json
      {
        "offBlockTime": "2026-06-02T09:05:00.000Z",
        "takeoffTime": "2026-06-02T09:25:00.000Z",
        "arrivalTime": "2026-06-02T17:35:00.000Z",
        "onBlockTime": "2026-06-02T17:45:00.000Z"
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380/notoc"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "2fbd8bb1-6d47-4e35-9f0a-5c2e17a4d380",
        "stage": "preliminary",
        "issuedAt": "2026-06-02T07:40:00.000Z",
        "acknowledgedById": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
        "acknowledgedAt": "@date('within 1 minute from now')",
        "document": {
          "summary": {
            "cargoKg": 14900,
            "baggageKg": 0,
            "deadloadKg": 14900,
            "beyondCount": 0,
            "palletCount": 3,
            "compartments": [
              {
                "deck": "lower",
                "dryIceKg": 900,
                "weightKg": 3946,
                "compartment": 1
              },
              {
                "deck": "lower",
                "dryIceKg": 0,
                "weightKg": 782,
                "compartment": 3
              },
              {
                "deck": "main",
                "dryIceKg": 0,
                "weightKg": 10172,
                "compartment": 6
              }
            ],
            "looseLotCount": 0,
            "containerCount": 4,
            "tightestConnectionMinutes": null
          },
          "coldChain": [
            {
              "awb": "172-62001166",
              "risk": "low",
              "regime": "COL",
              "description": "Vaccine doses, 2-8C",
              "marginHours": 88.5,
              "reason": {
                "kind": "within_margin"
              },
              "solution": "active",
              "enduranceHours": 100,
              "exposureHours": 11.5
            }
          ],
          "specialLoads": [
            {
              "awb": "172-62001100",
              "shc": ["AVI", "HEA"],
              "uldId": "AMA62011CV",
              "pieces": 7,
              "grossKg": 4000,
              "loadingPosition": { "deck": "main", "compartment": 6, "row": 1, "side": "L" },
              "compartment": 6,
              "description": "Live horses in air stalls",
              "heaviestPiece": {
                "kg": 572,
                "widthCm": 110,
                "heightCm": 230,
                "lengthCm": 300
              },
              "unloadingAirport": "JFK",
              "handlingRemark": "horses_with_groom",
              "temperature": null,
              "holdCondition": "heated_and_ventilated"
            },
            {
              "awb": "172-62001111",
              "shc": ["HEA", "BIG"],
              "uldId": "AMA62012CV",
              "pieces": 4,
              "grossKg": 4200,
              "loadingPosition": { "deck": "main", "compartment": 6, "row": 2, "side": "L" },
              "compartment": 6,
              "description": "Main landing gear leg, AOG",
              "heaviestPiece": {
                "kg": 1050,
                "widthCm": 130,
                "heightCm": 150,
                "lengthCm": 300
              },
              "unloadingAirport": "JFK",
              "handlingRemark": null,
              "temperature": null,
              "holdCondition": null
            },
            {
              "awb": "172-62001122",
              "shc": ["HUM", "HEA"],
              "uldId": "AMA62013CV",
              "pieces": 6,
              "grossKg": 1072,
              "loadingPosition": { "deck": "main", "compartment": 6, "row": 3, "side": "L" },
              "compartment": 6,
              "description": "Human remains in coffin",
              "heaviestPiece": {
                "kg": 179,
                "widthCm": 70,
                "heightCm": 60,
                "lengthCm": 220
              },
              "unloadingAirport": "JFK",
              "handlingRemark": "coffin_apart_from_foodstuffs",
              "temperature": null,
              "holdCondition": null
            },
            {
              "awb": "172-62001166",
              "shc": ["PIL", "COL", "ACT"],
              "uldId": "AKE62017CV",
              "pieces": 50,
              "grossKg": 700,
              "loadingPosition": { "deck": "lower", "compartment": 3, "row": 1, "side": "L" },
              "compartment": 3,
              "description": "Vaccine doses, 2-8C",
              "heaviestPiece": null,
              "unloadingAirport": "JFK",
              "handlingRemark": null,
              "temperature": {
                "maxC": 8,
                "minC": 2
              },
              "holdCondition": null
            }
          ],
          "dangerousGoods": [
            {
              "awb": "172-62001133",
              "drill": {
                "responseCode": { "drillNumber": 3, "drillLetters": ["L"] },
                "inherentRisk": "Flammable liquid or solid; vapours may form an explosive mixture.",
                "additionalRisks": ["No significant risk beyond the drill itself."],
                "spillAndFireProcedure": "Contain the spill and keep every ignition source away. Fight the fire with water spray, foam, dry chemical or carbon dioxide.",
                "riskToAircraftAndOccupants": "Rapid fire spread and dense smoke; heat may weaken structure and burn anyone in reach."
              },
              "uldId": "AKE62014CV",
              "impCode": "RFL",
              "packages": 78,
              "loadingPosition": { "deck": "lower", "compartment": 1, "row": 1, "side": "L" },
              "unNumber": "1263",
              "compartment": 1,
              "hazardClass": "3",
              "radioactive": null,
              "packingGroup": "II",
              "subsidiaryRisk": null,
              "classOrDivision": "3",
              "unloadingAirport": "JFK",
              "cargoAircraftOnly": false,
              "properShippingName": "Paint",
              "netQuantity": {
                "amount": 5,
                "unit": "L"
              }
            },
            {
              "awb": "172-62001144",
              "drill": {
                "responseCode": { "drillNumber": 9, "drillLetters": ["F"] },
                "inherentRisk": "A hazard that no other class covers, such as heat, an anaesthetic vapour, a magnetic field or harm to the environment.",
                "additionalRisks": ["Flammable."],
                "spillAndFireProcedure": "Ventilate and keep clear of the spill. Fight the fire with the agent suited to the surrounding material.",
                "riskToAircraftAndOccupants": "Depends on the substance; may affect instruments, air quality or the health of anyone exposed."
              },
              "uldId": "AKE62015CV",
              "impCode": "RLI",
              "packages": 140,
              "loadingPosition": { "deck": "lower", "compartment": 1, "row": 1, "side": "R" },
              "unNumber": "3480",
              "compartment": 1,
              "hazardClass": "9",
              "radioactive": null,
              "packingGroup": "II",
              "subsidiaryRisk": null,
              "classOrDivision": "9",
              "unloadingAirport": "JFK",
              "cargoAircraftOnly": true,
              "properShippingName": "Lithium ion batteries",
              "netQuantity": {
                "amount": 10,
                "unit": "kg"
              }
            }
          ],
          "header": {
            "flightDate": "2026-06-02",
            "preparedBy": "Jana Brandt",
            "aircraftType": "B74F",
            "flightNumber": "CV2020",
            "operatorName": "Cargolux Airlines International S.A.",
            "stationOfLoading": "FRA",
            "loadingSupervisor": "Hennes Umlauft",
            "emergencyTelephone": "+44 20 7946 0588",
            "aircraftRegistration": "LX-VCA",
            "stationOfLoadingCity": "Frankfurt"
          },
          "specialPassengers": [],
          "dryIce": [
            {
              "kg": 900,
              "drill": {
                "responseCode": { "drillNumber": 9, "drillLetters": ["A"] },
                "inherentRisk": "A hazard that no other class covers, such as heat, an anaesthetic vapour, a magnetic field or harm to the environment.",
                "additionalRisks": ["Anaesthetic or narcotic vapour."],
                "spillAndFireProcedure": "Ventilate and keep clear of the spill. Fight the fire with the agent suited to the surrounding material.",
                "riskToAircraftAndOccupants": "Depends on the substance; may affect instruments, air quality or the health of anyone exposed."
              },
              "packages": 41,
              "compartment": 1,
              "unloadingAirport": "JFK"
            }
          ]
        },
        "changes": null
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot check in pilot for flight with incorrect schedule payload
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/3c8ba7a7-1085-423c-8cc3-d51f5ab0cd05/check-in" with body:
      """json
      {
        "arrivalTime": "2022-02-02T12:00:00.000Z",
        "offBlockTime": "some-non-existing-date",
        "testTime": "2022-02-02T15:35:00.000Z"
      }
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "message": "Request validation failed.",
        "error": "Bad Request",
        "statusCode": 400,
        "violations": {
          "onBlockTime": ["onBlockTime must be a Date instance", "onBlockTime should not be empty"],
          "takeoffTime": ["takeoffTime must be a Date instance", "takeoffTime should not be empty"],
          "offBlockTime": ["offBlockTime must be a Date instance"],
          "testTime": ["property testTime should not exist"]
        }
      }
      """

  Scenario: As a cabin crew I cannot check in pilot for flight that does not exist
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/141a2f56-708d-4cc9-b967-64dc0c2b20c4/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T15:50:00.000Z",
        "onBlockTime": "2026-01-01T16:08:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Flight with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As a cabin crew I cannot check in pilot for flight with incorrect uuid
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/incorrect-uuid/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T15:50:00.000Z",
        "onBlockTime": "2026-01-01T16:08:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "message": "Validation failed (uuid v 4 is expected)",
        "error": "Bad Request",
        "statusCode": 400
      }
      """

  Scenario: As an unauthorized user I cannot check in pilot for flight
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

  Scenario: Checking in a pilot fetches every source for each airport of the flight
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/weather?source=all"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "source": "aviation_weather_gov",
          "informationType": "metar",
          "content": "KBOS 081154Z 21009KT 10SM FEW040 24/16 A3000",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "aviation_weather_gov",
          "informationType": "taf",
          "content": "KBOS 081120Z 0812/0918 21010KT P6SM FEW040",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "say_intentions",
          "informationType": "atis",
          "content": "Logan airport, information Delta. 1054 Zulu. ILS runway 4 right approach in use. Departing runway 33 left. Wind 210 at 9. Visibility 10. Few 4000. Temperature 24, dewpoint 16. Altimeter 3000. Runway 4 left, 22 right is closed. Taxiway Tango is out of service. Taxiway Papa is out of service between Echo and runway 22 left. Taxiway Delta is out of service between runway 22 left and Charlie. Advise on initial contact you have information Delta.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": ["affab21d-be0d-4281-bb94-4944122e91e9"],
          "departureRunways": ["06467ecc-9a99-46d8-aa96-d9956601302f"],
          "closures": [
            {
              "facility": "runway",
              "name": "04L",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null,
              "text": "Runway 4 left, 22 right is closed"
            },
            {
              "facility": "runway",
              "name": "22R",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null,
              "text": "Runway 4 left, 22 right is closed"
            },
            {
              "facility": "taxiway",
              "name": "T",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null,
              "text": "Taxiway Tango is out of service"
            },
            {
              "facility": "taxiway",
              "name": "P",
              "extent": "between",
              "from": "E",
              "to": "22L",
              "isLimited": false,
              "maxWingspan": null,
              "text": "Taxiway Papa is out of service between Echo and runway 22 left"
            },
            {
              "facility": "taxiway",
              "name": "D",
              "extent": "between",
              "from": "22L",
              "to": "C",
              "isLimited": false,
              "maxWingspan": null,
              "text": "Taxiway Delta is out of service between runway 22 left and Charlie"
            }
          ],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "say_intentions",
          "informationType": "metar",
          "content": "KBOS 101054Z 21009KT 10SM FEW040 24/16 A3000",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "say_intentions",
          "informationType": "taf",
          "content": "KBOS 100820Z 1009/1109 21010KT P6SM FEW040",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "faa_datis",
          "informationType": "atis",
          "content": "BOS ATIS INFO C 1554Z. 32005KT 10SM FEW050 09/M01 A3031 (THREE ZERO THREE ONE). ILS RY 4R APCH IN USE. DEPG RY 33L. NOTAMS... RY 4L/22R CLSD, TWY T CLSD, TWY P CLSD BTN TWY E AND RY 22L, TWY D CLSD BTN RY 22L AND TWY C. READBACK ALL HOLD SHORT INSTRCNS AND ASSIGNED ALTITUDES. ...ADVS YOU HAVE INFO C.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": "2026-11-16T15:54:00.000Z",
          "arrivalRunways": ["affab21d-be0d-4281-bb94-4944122e91e9"],
          "departureRunways": ["06467ecc-9a99-46d8-aa96-d9956601302f"],
          "closures": [
            {
              "facility": "runway",
              "name": "04L",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null,
              "text": "RY 4L/22R CLSD"
            },
            {
              "facility": "runway",
              "name": "22R",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null,
              "text": "RY 4L/22R CLSD"
            },
            {
              "facility": "taxiway",
              "name": "T",
              "extent": "whole",
              "from": null,
              "to": null,
              "isLimited": false,
              "maxWingspan": null,
              "text": "TWY T CLSD"
            },
            {
              "facility": "taxiway",
              "name": "P",
              "extent": "between",
              "from": "E",
              "to": "22L",
              "isLimited": false,
              "maxWingspan": null,
              "text": "TWY P CLSD BTN TWY E AND RY 22L"
            },
            {
              "facility": "taxiway",
              "name": "D",
              "extent": "between",
              "from": "22L",
              "to": "C",
              "isLimited": false,
              "maxWingspan": null,
              "text": "TWY D CLSD BTN RY 22L AND TWY C"
            }
          ],
          "hasUnreadClosures": false
        }
      ]
      """
    When I send a "GET" request to "/api/v1/airport/3c721cc6-c653-4fad-be43-dc9d6a149383/weather?source=all"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "source": "aviation_weather_gov",
          "informationType": "metar",
          "content": "KJFK 081151Z 18010KT 10SM FEW050 27/18 A2998 RMK AO2",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "aviation_weather_gov",
          "informationType": "taf",
          "content": "KJFK 081120Z 0812/0918 18012KT P6SM FEW050 FM090000 21008KT P6SM SCT060",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "say_intentions",
          "informationType": "atis",
          "content": "Kennedy airport, information Bravo. 1051 Zulu. ILS runway 4 right approach in use. Departing runway 4 left. Wind 180 at 10. Visibility 10. Few 5000. Temperature 27, dewpoint 18. Altimeter 2998. Advise on initial contact you have information Bravo.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": ["8324e63e-24ab-44d6-9e57-68be895f8afe"],
          "departureRunways": ["6bbf43a4-9242-4f04-b195-6a7bcd1f14c4"],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "say_intentions",
          "informationType": "metar",
          "content": "KJFK 101051Z 18010KT 10SM FEW050 27/18 A2998 RMK AO2",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "say_intentions",
          "informationType": "taf",
          "content": "KJFK 100820Z 1009/1109 18012KT P6SM FEW050 FM110000 21008KT P6SM SCT060",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "faa_datis",
          "informationType": "atis",
          "content": "JFK ATIS INFO H 2351Z. 32009KT 10SM FEW038 11/01 A3039 (THREE ZERO THREE NINER). APPROACH IN USE ILS RY 31R, VISUAL APCH RY 31L. DEPG RY 31L. READBACK ALL RWY ASSIGNMENTS AND HOLD SHORT INSTRUCTIONS. ...ADVS YOU HAVE INFO H.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": "2026-11-16T23:51:00.000Z",
          "arrivalRunways": ["12881dbb-929e-466c-86a7-3639d8472269", "5caaed05-d5ec-4129-bfd2-3b2a2cf9f39f"],
          "departureRunways": ["12881dbb-929e-466c-86a7-3639d8472269"],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "vatsim",
          "informationType": "atis",
          "content": "KJFK ATIS INFO H 1551Z.\n32009KT 10SM FEW038 11/01 A3039.\nILS RWY 31R APPROACH IN USE. DEPARTING RWY 31L.\nADVISE ON INITIAL CONTACT YOU HAVE INFO H.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": "2026-11-16T16:17:12.000Z",
          "arrivalRunways": ["5caaed05-d5ec-4129-bfd2-3b2a2cf9f39f"],
          "departureRunways": ["12881dbb-929e-466c-86a7-3639d8472269"],
          "closures": [],
          "hasUnreadClosures": false
        }
      ]
      """
    And I set database to initial state

  Scenario: A source that does not publish every information type stores only what it returned
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/weather?source=say_intentions"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "source": "say_intentions",
          "informationType": "atis",
          "content": "Philadelphia airport, information Yankee. 1054 Zulu. ILS runway 27 right approach in use. Departing runway 27 left. Wind 200 at 8. Visibility 10. Scattered 4500. Temperature 26, dewpoint 17. Altimeter 2999. Advise on initial contact you have information Yankee.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": ["b6a0f863-d46a-4d44-8102-59f395e0a851"],
          "departureRunways": ["8b35ca2e-8b58-4021-b37c-b9d08c2ea4c3"],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "say_intentions",
          "informationType": "metar",
          "content": "KPHL 101054Z 20008KT 10SM SCT045 26/17 A2999",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": null,
          "arrivalRunways": [],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        }
      ]
      """
    And I set database to initial state

  Scenario: Checking in stores the arrival and departure ATIS apart, keeping only recent atis.guru ATIS
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/check-in" with body:
      """json
      {
        "arrivalTime": "2026-01-01T14:03:00.000Z",
        "onBlockTime": "2026-01-01T14:21:00.000Z",
        "takeoffTime": "2026-01-01T13:15:00.000Z",
        "offBlockTime": "2026-01-01T13:00:00.000Z"
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/weather?source=faa_datis"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "source": "faa_datis",
          "informationType": "atis_arrival",
          "content": "PHL ARR INFO H 1554Z. 36010KT 10SM FEW032 SCT250 11/02 A3043 (THREE ZERO FOUR THREE). ARRIVALS EXPECT RNAV APCH RWY 27R, VISUAL APPROACH RWY 35. ...ADVS YOU HAVE INFO H.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": "2026-11-16T15:54:00.000Z",
          "arrivalRunways": ["b6a0f863-d46a-4d44-8102-59f395e0a851", "98f8d86b-6d5c-439c-b1c2-e8d7c5a888fb"],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        },
        {
          "id": "@uuid",
          "source": "faa_datis",
          "informationType": "atis_departure",
          "content": "PHL DEP INFO U 1554Z. 36010KT 10SM FEW032 SCT250 11/02 A3043 (THREE ZERO FOUR THREE). DEPG 27L, RWY 35. ...ADVS YOU HAVE INFO U.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": "2026-11-16T15:54:00.000Z",
          "arrivalRunways": [],
          "departureRunways": ["8b35ca2e-8b58-4021-b37c-b9d08c2ea4c3", "98f8d86b-6d5c-439c-b1c2-e8d7c5a888fb"],
          "closures": [],
          "hasUnreadClosures": false
        }
      ]
      """
    When I send a "GET" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/weather?source=atis_guru"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "source": "atis_guru",
          "informationType": "atis_arrival",
          "content": "PHL ARR ATIS H\n1554Z\nPHL ARR INFO H 1554Z. 36010KT 10SM FEW032 SCT250 11/02 A3043.\nARRIVALS EXPECT RNAV APCH RWY 27R, VISUAL APPROACH RWY 35.\n...ADVS YOU HAVE INFO H.",
          "lastFetched": "@date('within 1 minute from now')",
          "publishedAt": "@date('in the past')",
          "arrivalRunways": ["b6a0f863-d46a-4d44-8102-59f395e0a851", "98f8d86b-6d5c-439c-b1c2-e8d7c5a888fb"],
          "departureRunways": [],
          "closures": [],
          "hasUnreadClosures": false
        }
      ]
      """
    When I send a "GET" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/weather?source=vatsim"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """
    And I set database to initial state
