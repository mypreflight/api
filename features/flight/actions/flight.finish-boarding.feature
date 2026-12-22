Feature: Finish flight boarding

  Scenario: As an admin I can finish boarding in flight that is checked in
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As operations I can finish boarding in flight that is checked in
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As a cabin crew I can finish boarding in flight that is checked in
    Given I clear Discord messages directory
    And I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "05986dd3-ff01-4112-ad35-ecd85db05c77"
    Then I should receive flight event history within 2000ms
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 6
        },
        "passengers": 292,
        "payload": 37.808,
        "cargo": 8.9,
        "zeroFuelWeight": 212.408,
        "blockFuel": 11.9,
        "fuel": {
          "block": 11.9,
          "taxi": 0.3,
          "trip": 9.6,
          "alternate": 0.9,
          "reserve": 0.6,
          "contingencyType": "5% of trip",
          "contingencyAmount": 0.5,
          "mel": 0,
          "atc": 0,
          "wxx": 0,
          "extra": 0,
          "tankering": 0
        }
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "05986dd3-ff01-4112-ad35-ecd85db05c77",
        "flightNumber": "AA4909",
        "callsign": "AAL4909",
        "atcCallsign": "AAL09J",
        "isEtops": false,
        "status": "boarding_finished",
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
          "id": "a2f425e0-2db0-4d8f-8c4c-b3a95d51eb24",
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
          "registration": "N721AN",
          "selcal": "AB-CG",
          "livery": "Polished (2019)",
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
        "hasFlightPath": true,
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
    When I send a "GET" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/events"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "f8fe29e2-335e-488e-9fea-b5c4647578ed",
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
          "id": "08f2640d-a382-491a-9226-c6ed5cdbfd60",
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
          "id": "8297db05-76e4-416e-9f6f-fed2716296ea",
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
          "id": "9d2f1728-0882-4c65-b912-6d193f87a643",
          "scope": "user",
          "type": "flight.pilot-checked-in",
          "payload": {},
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:00:00.000Z"
        },
        {
          "id": "ff008362-7f9c-43ae-af90-fd461074cd93",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "jetway",
            "state": "requested",
            "operator": null
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:10:00.000Z"
        },
        {
          "id": "07fa001b-8188-4b61-8e3b-97432fba45e9",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "jetway",
            "state": "completed",
            "operator": null
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:12:00.000Z"
        },
        {
          "id": "1c6c85b7-f13f-477d-b224-f0385abf324b",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "refueling",
            "state": "requested",
            "operator": "World Fuel Services"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:15:00.000Z"
        },
        {
          "id": "3761f4c3-db19-4f59-bc46-a7cd9a56633b",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "catering",
            "state": "requested",
            "operator": "Gate Gourmet"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:16:00.000Z"
        },
        {
          "id": "ec377e96-07a6-4866-a2b6-3b591095168d",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "refueling",
            "state": "performing",
            "operator": "World Fuel Services"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:18:00.000Z"
        },
        {
          "id": "27c1af76-a8ca-4ee7-9479-929f911a3974",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "catering",
            "state": "performing",
            "operator": "Gate Gourmet"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:20:00.000Z"
        },
        {
          "id": "448d98f8-8674-40fa-9c04-c886c4f90475",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "catering",
            "state": "completed",
            "operator": "Gate Gourmet"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:34:00.000Z"
        },
        {
          "id": "c8e37582-afb0-4432-bb53-5c41d979c7b2",
          "scope": "user",
          "type": "flight.turnaround-service-changed",
          "payload": {
            "service": "refueling",
            "state": "completed",
            "operator": "World Fuel Services"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:36:00.000Z"
        },
        {
          "id": "9762e7f2-5cb6-48a1-bee2-077c6ed4452c",
          "scope": "user",
          "type": "flight.boarding-started",
          "payload": {},
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "2026-01-01T12:40:00.000Z"
        },
        {
          "id": "63268531-1365-4322-bf99-e7509f53db1d",
          "scope": "user",
          "type": "flight.live-position-received",
          "payload": {},
          "actor": null,
          "createdAt": "2026-01-01T12:55:00.000Z"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.boarding-finished",
          "payload": {},
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I see Discord "final-loadsheet" message for flight "05986dd3-ff01-4112-ad35-ecd85db05c77" containing ":clipboard: **Flight AA 4909 final loadsheet**"
    And I see Discord "final-loadsheet" message for flight "05986dd3-ff01-4112-ad35-ecd85db05c77" containing "FO  James Carter"
    And I see Discord "final-loadsheet" message for flight "05986dd3-ff01-4112-ad35-ecd85db05c77" containing "PU  Susan Brooks"
    And I see Discord "final-loadsheet" message for flight "05986dd3-ff01-4112-ad35-ecd85db05c77" containing "FA  Emily Ross"
    And I see Discord "final-loadsheet" message for flight "05986dd3-ff01-4112-ad35-ecd85db05c77" containing "passengers:  292"
    And I see Discord "final-loadsheet" message for flight "05986dd3-ff01-4112-ad35-ecd85db05c77" containing "block fuel:  11.9 t"
    And I should receive a live flight event of type "flight.boarding-finished" within 2000ms
    And I set database to initial state
    And I clear Discord messages directory

  Scenario: A lower final count records the surplus as no-shows
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 140,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=boarded"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 140,
        "passengersByCabin": { "business": 22, "economy": 118 },
        "passengers": "@any"
      }
      """
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=no_show"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 10,
        "passengersByCabin": { "business": 2, "economy": 8 },
        "passengers": "@any"
      }
      """
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 150,
        "passengersByCabin": { "business": 24, "economy": 126 },
        "passengers": "@any"
      }
      """
    And the response body list "passengers" should have distinct "designator" values
    And between 1 and 90 entries of the response body list "passengers" should have a "ssr"
    And every "ssr" of the response body list "passengers" should be one of "INFT,WCHR,WCHS,WCHC,WCBD,WCBW,WCLB,STCR,MEDA,UMNR,BLND,DEAF,MAAS,PETC,DEPA,DEPU,INAD"
    And I set database to initial state

  Scenario: A higher final count seats new passengers in free seats
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 170,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=boarded"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 170,
        "passengersByCabin": { "business": 27, "economy": 143 },
        "passengers": "@any"
      }
      """
    And the response body list "passengers" should have distinct "designator" values
    And every entry of the response body list "passengers" should have a "name"
    And every entry of the response body list "passengers" should have a "pnr"
    And between 1 and 90 entries of the response body list "passengers" should have a "ssr"
    And every "ssr" of the response body list "passengers" should be one of "INFT,WCHR,WCHS,WCHC,WCBD,WCBW,WCLB,STCR,MEDA,UMNR,BLND,DEAF,MAAS,PETC,DEPA,DEPU,INAD"
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=no_show"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 0,
        "passengersByCabin": {},
        "passengers": "@any"
      }
      """
    And I set database to initial state

  Scenario: An unchanged final count leaves the manifest alone
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 150,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=boarded"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 150,
        "passengersByCabin": { "business": 24, "economy": 126 },
        "passengers": "@any"
      }
      """
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=no_show"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 0,
        "passengersByCabin": {},
        "passengers": "@any"
      }
      """
    And I set database to initial state

  Scenario: A shift between cabins empties one and fills the other
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 150,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4,
        "passengersByCabin": { "business": 18, "economy": 132 }
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=boarded"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 150,
        "passengersByCabin": { "business": 18, "economy": 132 },
        "passengers": "@any"
      }
      """
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=no_show"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 6,
        "passengersByCabin": { "business": 6 },
        "passengers": "@any"
      }
      """
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 156,
        "passengersByCabin": { "business": 24, "economy": 132 },
        "passengers": "@any"
      }
      """
    And the response body list "passengers" should have distinct "designator" values
    And I set database to initial state

  Scenario: The final loadsheet reports the cabin split its passengers were seated to
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 140,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/loadsheet"
    Then the response status should be 200
    And the response body property "0.isFinal" should contain:
      """json
      false
      """
    And the response body property "0.passengersByCabin" should contain:
      """json
      { "business": 24, "economy": 126 }
      """
    And the response body property "1.isFinal" should contain:
      """json
      true
      """
    And the response body property "1.passengersByCabin" should contain:
      """json
      { "business": 22, "economy": 118 }
      """
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=boarded"
    Then the response status should be 200
    And the response body property "passengersByCabin" should contain:
      """json
      { "business": 22, "economy": 118 }
      """
    And I set database to initial state

  Scenario: The final loadsheet keeps the cabin split the crew stated
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 150,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4,
        "passengersByCabin": { "business": 18, "economy": 132 }
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/loadsheet?final=true"
    Then the response status should be 200
    And the response body property "0.passengersByCabin" should contain:
      """json
      { "business": 18, "economy": 132 }
      """
    And I set database to initial state

  Scenario: Finishing boarding without a loadsheet marks the current revision as the final one, with no copy
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/loadsheet"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "revision": 1,
          "isFinal": true,
          "issuedById": "721ab705-8608-4386-86b4-2f391a3655a7",
          "issuedAt": "2026-01-01T00:00:00.000Z",
          "finalisedAt": "@date('within 1 minute from now')",
          "flightPlanRelease": null,
          "flightCrew": {
            "pilots": 2,
            "reliefPilots": 0,
            "cabinCrew": 3
          },
          "passengers": 296,
          "passengersByCabin": {
            "first": 7,
            "business": 50,
            "premium_economy": 27,
            "economy": 212
          },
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
        }
      ]
      """
    And I set database to initial state

  Scenario: Finishing boarding with an empty body marks the current revision as the final one
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {}
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/loadsheet?final=true"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "revision": 1,
          "isFinal": true,
          "issuedById": "721ab705-8608-4386-86b4-2f391a3655a7",
          "issuedAt": "2026-01-01T00:00:00.000Z",
          "finalisedAt": "@date('within 1 minute from now')",
          "flightPlanRelease": null,
          "flightCrew": {
            "pilots": 2,
            "reliefPilots": 1,
            "cabinCrew": 12
          },
          "passengers": 150,
          "passengersByCabin": {
            "business": 24,
            "economy": 126
          },
          "passengerMass": null,
          "cargo": 4.2,
          "payload": 19.8,
          "zeroFuelWeight": 88.2,
          "blockFuel": 21.4,
          "fuel": null
        }
      ]
      """
    And I set database to initial state

  Scenario: Accepting Operations' latest revision marks that revision as the final one, issued by Operations
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/loadsheet/preliminary" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 1,
          "cabinCrew": 12
        },
        "passengers": 160,
        "passengersByCabin": {
          "business": 20,
          "economy": 140
        },
        "cargo": 4.5,
        "payload": 20.9,
        "zeroFuelWeight": 89.3,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/loadsheet?final=true"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "revision": 2,
          "isFinal": true,
          "issuedById": "721ab705-8608-4386-86b4-2f391a3655a7",
          "issuedAt": "@date('within 1 minute from now')",
          "finalisedAt": "@date('within 1 minute from now')",
          "flightPlanRelease": null,
          "flightCrew": {
            "pilots": 2,
            "reliefPilots": 1,
            "cabinCrew": 12
          },
          "passengers": 160,
          "passengersByCabin": {
            "business": 20,
            "economy": 140
          },
          "passengerMass": null,
          "cargo": 4.5,
          "payload": 20.9,
          "zeroFuelWeight": 89.3,
          "blockFuel": 21.4,
          "fuel": null
        }
      ]
      """
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/loadsheet?final=false"
    Then the response status should be 200
    And the response body property "0.revision" should contain:
      """json
      1
      """
    And the response body property "0.passengers" should contain:
      """json
      150
      """
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=boarded"
    Then the response status should be 200
    And the response body property "passengerCount" should contain:
      """json
      160
      """
    And I set database to initial state

  Scenario: A loadsheet with more passengers than the manifest seats cannot be accepted as the final one
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/aircraft/a2f425e0-2db0-4d8f-8c4c-b3a95d51eb24/cabin-layout" with body:
      """json
      {
        "cabinLayout": "de-321"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/loadsheet/preliminary/regenerate"
    Then the response status should be 204
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding"
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot accept the loadsheet as the final one. It plans 296 passengers and the cabin has 220 seats. Edit it to finish boarding."
      }
      """
    When I send a "GET" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/loadsheet?final=true"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 3
        },
        "passengers": 220,
        "cargo": 8.5,
        "payload": 40.3,
        "zeroFuelWeight": 208.9,
        "blockFuel": 12.7
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/loadsheet?final=true"
    Then the response status should be 200
    And the response body property "0.revision" should contain:
      """json
      2
      """
    And the response body property "0.issuedById" should contain:
      """json
      "fcf6f4bc-290d-43a9-843c-409cd47e143d"
      """
    And the response body property "0.passengers" should contain:
      """json
      220
      """
    And I set database to initial state

  Scenario: A final count above the cabin's capacity does not finish boarding
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 221,
        "payload": 23.206,
        "cargo": 4.2,
        "zeroFuelWeight": 91.606,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot seat 221 passengers in a cabin of 220 seats."
      }
      """
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 140,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/manifest?status=boarded"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "92abe9b3-0986-4dc2-9d93-50eadaa73e70",
        "cabinLayout": "de-321",
        "cabinLayoutRevision": 1,
        "regeneratedAt": null,
        "revision": 1,
        "passengerCount": 140,
        "passengersByCabin": { "business": 22, "economy": 118 },
        "passengers": "@any"
      }
      """
    And I set database to initial state

  Scenario: A final breakdown that does not sum to the total is refused
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 150,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4,
        "passengersByCabin": { "business": 18, "economy": 130 }
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Passenger breakdown must sum to the total passenger count."
      }
      """
    And I set database to initial state

  Scenario: A final breakdown naming a cabin the aircraft does not have is refused
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 150,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4,
        "passengersByCabin": { "first": 10, "business": 20, "economy": 120 }
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cabin \"first\" does not exist in the cabin of this flight."
      }
      """
    And I set database to initial state

  Scenario: A final breakdown above one cabin's capacity is refused
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/92abe9b3-0986-4dc2-9d93-50eadaa73e70/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 150,
        "payload": 19.8,
        "cargo": 4.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4,
        "passengersByCabin": { "business": 40, "economy": 110 }
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot seat 40 passengers in cabin \"business\", which has 36 seats."
      }
      """
    And I set database to initial state

  Scenario: A flight without a cabin layout finishes boarding without a manifest
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/e847e79d-5ce7-4f54-9270-74f8fa4a57ea/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 5
        },
        "passengers": 140,
        "payload": 16.76,
        "cargo": 2.2,
        "zeroFuelWeight": 68.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/e847e79d-5ce7-4f54-9270-74f8fa4a57ea/manifest"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Aircraft flying this flight has no cabin layout assigned, so the flight has no manifest."
      }
      """
    When I send a "GET" request to "/api/v1/flight/e847e79d-5ce7-4f54-9270-74f8fa4a57ea/loadsheet?final=true"
    Then the response status should be 200
    And the response body property "0.passengersByCabin" should contain:
      """json
      null
      """
    And I set database to initial state

  Scenario: A lower final cargo tonnage offloads the least sensitive freight
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 4,
        "cargo": 4,
        "zeroFuelWeight": 72.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/cargo-manifest"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "d2601432-e8cb-4018-8cee-f24aaaa29ca5",
        "holdVariant": "b77w-ld3",
        "cargoKg": 4000,
        "baggageKg": 0,
        "bagCount": 0,
        "baggageSource": null,
        "containerCount": 4,
        "bulkLotCount": 0,
        "shipmentCount": 4,
        "worstColdChainRisk": null,
        "dangerousGoodsCount": 0,
        "cargoAircraftOnlyCount": 0,
        "transferCount": 0,
        "tightestConnectionMinutes": null,
        "compartmentLoad": [
          {
            "compartment": 1,
            "deck": "lower",
            "weightKg": 4000,
            "dryIceKg": 0
          }
        ],
        "segregationAdvisories": [],
        "units": [
          {
            "kind": "uld",
            "uldCode": "AKE48201AA",
            "uldType": "AKE",
            "loadingPosition": null,
            "compartment": 1,
            "deck": "lower",
            "tareKg": 0,
            "grossKg": 0,
            "volumeM3": 0,
            "contentClass": "cargo",
            "beyondDestination": null,
            "sealed": false,
            "bagCount": null,
            "priority": false,
            "shipments": [
              {
                "awb": "001-48203713",
                "commodity": "printed-matter",
                "description": "Books, palletised",
                "pieces": 64,
                "grossKg": 1418,
                "volumeM3": 2.026,
                "shc": [],
                "shipper": "Bauer Verlag GmbH",
                "consignee": "Whitaker Distribution LLC",
                "origin": "FRA",
                "destination": "JFK",
                "transferRole": "local",
                "onwardCarrier": null,
                "onwardFlightNumber": null,
                "connectionMinutes": null,
                "connectionAtRisk": false,
                "dangerousGoods": null,
                "coldChain": null,
                "status": "offloaded",
                "offloadReason": "payload_restriction",
                "offloadedFromPosition": { "deck": "lower", "compartment": 1, "row": 1, "side": "L" }
              }
            ]
          },
          {
            "kind": "uld",
            "uldCode": "AKE48202AA",
            "uldType": "AKE",
            "loadingPosition": { "deck": "lower", "compartment": 1, "row": 1, "side": "R" },
            "compartment": 1,
            "deck": "lower",
            "tareKg": 82,
            "grossKg": 1400,
            "volumeM3": 2.545,
            "contentClass": "cargo",
            "beyondDestination": null,
            "sealed": false,
            "bagCount": null,
            "priority": false,
            "shipments": [
              {
                "awb": "001-48203724",
                "commodity": "coffee-beans",
                "description": "Speciality green coffee, bagged",
                "pieces": 35,
                "grossKg": 1400,
                "volumeM3": 2.545,
                "shc": ["EAT"],
                "shipper": "Rheinhafen Rohkaffee GmbH",
                "consignee": "Hudson Roasting Co.",
                "origin": "FRA",
                "destination": "JFK",
                "transferRole": "local",
                "onwardCarrier": null,
                "onwardFlightNumber": null,
                "connectionMinutes": null,
                "connectionAtRisk": false,
                "dangerousGoods": null,
                "coldChain": null,
                "status": "loaded",
                "offloadReason": null,
                "offloadedFromPosition": null
              }
            ]
          },
          {
            "kind": "uld",
            "uldCode": "AKE48203AA",
            "uldType": "AKE",
            "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "L" },
            "compartment": 1,
            "deck": "lower",
            "tareKg": 82,
            "grossKg": 900,
            "volumeM3": 4.091,
            "contentClass": "cargo",
            "beyondDestination": null,
            "sealed": false,
            "bagCount": null,
            "priority": false,
            "shipments": [
              {
                "awb": "001-48203735",
                "commodity": "medical-devices",
                "description": "Sterile medical devices",
                "pieces": 56,
                "grossKg": 900,
                "volumeM3": 4.091,
                "shc": ["PIL"],
                "shipper": "Kirchner Medizintechnik GmbH",
                "consignee": "Bayside Hospital Supply Inc.",
                "origin": "FRA",
                "destination": "JFK",
                "transferRole": "local",
                "onwardCarrier": null,
                "onwardFlightNumber": null,
                "connectionMinutes": null,
                "connectionAtRisk": false,
                "dangerousGoods": null,
                "coldChain": null,
                "status": "loaded",
                "offloadReason": null,
                "offloadedFromPosition": null
              }
            ]
          },
          {
            "kind": "uld",
            "uldCode": "AKE48204AA",
            "uldType": "AKE",
            "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "R" },
            "compartment": 1,
            "deck": "lower",
            "tareKg": 82,
            "grossKg": 1454,
            "volumeM3": 2.423,
            "contentClass": "cargo",
            "beyondDestination": null,
            "sealed": false,
            "bagCount": null,
            "priority": false,
            "shipments": [
              {
                "awb": "001-48203746",
                "commodity": "engine-fan-blades",
                "description": "Turbofan blade set, AOG",
                "pieces": 4,
                "grossKg": 1454,
                "volumeM3": 2.423,
                "shc": ["HEA"],
                "shipper": "Rhein-Main Aero Services GmbH",
                "consignee": "Kennedy Line Maintenance Inc.",
                "origin": "FRA",
                "destination": "JFK",
                "transferRole": "local",
                "onwardCarrier": null,
                "onwardFlightNumber": null,
                "connectionMinutes": null,
                "connectionAtRisk": false,
                "dangerousGoods": null,
                "coldChain": null,
                "status": "loaded",
                "offloadReason": null,
                "offloadedFromPosition": null
              }
            ]
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: A higher final cargo tonnage accepts more freight without disturbing what is aboard
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 7.5,
        "cargo": 7.5,
        "zeroFuelWeight": 75.9,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/cargo-manifest?status=offloaded"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "d2601432-e8cb-4018-8cee-f24aaaa29ca5",
        "holdVariant": "b77w-ld3",
        "cargoKg": 7500,
        "baggageKg": 0,
        "bagCount": 0,
        "baggageSource": null,
        "containerCount": "@any",
        "bulkLotCount": "@any",
        "shipmentCount": 0,
        "worstColdChainRisk": null,
        "dangerousGoodsCount": 0,
        "cargoAircraftOnlyCount": 0,
        "transferCount": 0,
        "tightestConnectionMinutes": null,
        "compartmentLoad": "@any",
        "segregationAdvisories": [],
        "units": "@any"
      }
      """
    When I send a "GET" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/cargo-manifest"
    Then the response status should be 200
    And the only entry of the response body list "units" with "uldCode" set to "AKE48203AA" should contain:
      """json
      {
        "kind": "uld",
        "uldCode": "AKE48203AA",
        "uldType": "AKE",
        "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "L" },
        "compartment": 1,
        "deck": "lower",
        "tareKg": 82,
        "grossKg": 900,
        "volumeM3": 4.091,
        "contentClass": "cargo",
        "beyondDestination": null,
        "sealed": false,
        "bagCount": null,
        "priority": false,
        "shipments": [
          {
            "awb": "001-48203735",
            "commodity": "medical-devices",
            "description": "Sterile medical devices",
            "pieces": 56,
            "grossKg": 900,
            "volumeM3": 4.091,
            "shc": ["PIL"],
            "shipper": "Kirchner Medizintechnik GmbH",
            "consignee": "Bayside Hospital Supply Inc.",
            "origin": "FRA",
            "destination": "JFK",
            "transferRole": "local",
            "onwardCarrier": null,
            "onwardFlightNumber": null,
            "connectionMinutes": null,
            "connectionAtRisk": false,
            "dangerousGoods": null,
            "coldChain": null,
            "status": "loaded",
            "offloadReason": null,
            "offloadedFromPosition": null
          }
        ]
      }
      """
    And the response body list "units" should have distinct "loadingPosition" values
    And I set database to initial state

  Scenario: An unchanged final cargo tonnage leaves every shipment exactly as it was
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 5.5,
        "cargo": 5.5,
        "zeroFuelWeight": 73.9,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/cargo-manifest"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "d2601432-e8cb-4018-8cee-f24aaaa29ca5",
        "holdVariant": "b77w-ld3",
        "cargoKg": 5500,
        "baggageKg": 0,
        "bagCount": 0,
        "baggageSource": null,
        "containerCount": 4,
        "bulkLotCount": 0,
        "shipmentCount": 4,
        "worstColdChainRisk": null,
        "dangerousGoodsCount": 0,
        "cargoAircraftOnlyCount": 0,
        "transferCount": 0,
        "tightestConnectionMinutes": null,
        "compartmentLoad": [
          {
            "compartment": 1,
            "deck": "lower",
            "weightKg": 5500,
            "dryIceKg": 0
          }
        ],
        "segregationAdvisories": [],
        "units": [
          {
            "kind": "uld",
            "uldCode": "AKE48201AA",
            "uldType": "AKE",
            "loadingPosition": { "deck": "lower", "compartment": 1, "row": 1, "side": "L" },
            "compartment": 1,
            "deck": "lower",
            "tareKg": 82,
            "grossKg": 1418,
            "volumeM3": 2.026,
            "contentClass": "cargo",
            "beyondDestination": null,
            "sealed": false,
            "bagCount": null,
            "priority": false,
            "shipments": [
              {
                "awb": "001-48203713",
                "commodity": "printed-matter",
                "description": "Books, palletised",
                "pieces": 64,
                "grossKg": 1418,
                "volumeM3": 2.026,
                "shc": [],
                "shipper": "Bauer Verlag GmbH",
                "consignee": "Whitaker Distribution LLC",
                "origin": "FRA",
                "destination": "JFK",
                "transferRole": "local",
                "onwardCarrier": null,
                "onwardFlightNumber": null,
                "connectionMinutes": null,
                "connectionAtRisk": false,
                "dangerousGoods": null,
                "coldChain": null,
                "status": "loaded",
                "offloadReason": null,
                "offloadedFromPosition": null
              }
            ]
          },
          {
            "kind": "uld",
            "uldCode": "AKE48202AA",
            "uldType": "AKE",
            "loadingPosition": { "deck": "lower", "compartment": 1, "row": 1, "side": "R" },
            "compartment": 1,
            "deck": "lower",
            "tareKg": 82,
            "grossKg": 1400,
            "volumeM3": 2.545,
            "contentClass": "cargo",
            "beyondDestination": null,
            "sealed": false,
            "bagCount": null,
            "priority": false,
            "shipments": [
              {
                "awb": "001-48203724",
                "commodity": "coffee-beans",
                "description": "Speciality green coffee, bagged",
                "pieces": 35,
                "grossKg": 1400,
                "volumeM3": 2.545,
                "shc": ["EAT"],
                "shipper": "Rheinhafen Rohkaffee GmbH",
                "consignee": "Hudson Roasting Co.",
                "origin": "FRA",
                "destination": "JFK",
                "transferRole": "local",
                "onwardCarrier": null,
                "onwardFlightNumber": null,
                "connectionMinutes": null,
                "connectionAtRisk": false,
                "dangerousGoods": null,
                "coldChain": null,
                "status": "loaded",
                "offloadReason": null,
                "offloadedFromPosition": null
              }
            ]
          },
          {
            "kind": "uld",
            "uldCode": "AKE48203AA",
            "uldType": "AKE",
            "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "L" },
            "compartment": 1,
            "deck": "lower",
            "tareKg": 82,
            "grossKg": 900,
            "volumeM3": 4.091,
            "contentClass": "cargo",
            "beyondDestination": null,
            "sealed": false,
            "bagCount": null,
            "priority": false,
            "shipments": [
              {
                "awb": "001-48203735",
                "commodity": "medical-devices",
                "description": "Sterile medical devices",
                "pieces": 56,
                "grossKg": 900,
                "volumeM3": 4.091,
                "shc": ["PIL"],
                "shipper": "Kirchner Medizintechnik GmbH",
                "consignee": "Bayside Hospital Supply Inc.",
                "origin": "FRA",
                "destination": "JFK",
                "transferRole": "local",
                "onwardCarrier": null,
                "onwardFlightNumber": null,
                "connectionMinutes": null,
                "connectionAtRisk": false,
                "dangerousGoods": null,
                "coldChain": null,
                "status": "loaded",
                "offloadReason": null,
                "offloadedFromPosition": null
              }
            ]
          },
          {
            "kind": "uld",
            "uldCode": "AKE48204AA",
            "uldType": "AKE",
            "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "R" },
            "compartment": 1,
            "deck": "lower",
            "tareKg": 82,
            "grossKg": 1454,
            "volumeM3": 2.423,
            "contentClass": "cargo",
            "beyondDestination": null,
            "sealed": false,
            "bagCount": null,
            "priority": false,
            "shipments": [
              {
                "awb": "001-48203746",
                "commodity": "engine-fan-blades",
                "description": "Turbofan blade set, AOG",
                "pieces": 4,
                "grossKg": 1454,
                "volumeM3": 2.423,
                "shc": ["HEA"],
                "shipper": "Rhein-Main Aero Services GmbH",
                "consignee": "Kennedy Line Maintenance Inc.",
                "origin": "FRA",
                "destination": "JFK",
                "transferRole": "local",
                "onwardCarrier": null,
                "onwardFlightNumber": null,
                "connectionMinutes": null,
                "connectionAtRisk": false,
                "dangerousGoods": null,
                "coldChain": null,
                "status": "loaded",
                "offloadReason": null,
                "offloadedFromPosition": null
              }
            ]
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: A final cargo tonnage below the freight that may not be offloaded does not finish boarding
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 1,
        "cargo": 1,
        "zeroFuelWeight": 69.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot reduce the load to 1000 kg while 1536 kg aboard may not be offloaded."
      }
      """
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 5.5,
        "cargo": 5.5,
        "zeroFuelWeight": 73.9,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    And I set database to initial state

  Scenario: A final cargo tonnage the hold cannot take does not finish boarding
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 80,
        "cargo": 80,
        "zeroFuelWeight": 148.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot load 80000 kg of cargo into a hold that carries 72042 kg."
      }
      """
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 5.5,
        "cargo": 5.5,
        "zeroFuelWeight": 73.9,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    And I set database to initial state

  Scenario: A final payload that cannot carry the load does not finish boarding
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 5.4,
        "cargo": 5.5,
        "zeroFuelWeight": 73.9,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Payload of 5400 kg cannot carry 5500 kg of cargo and passengers."
      }
      """
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 5.5,
        "cargo": 5.5,
        "zeroFuelWeight": 73.9,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    And I set database to initial state

  Scenario: A flight whose aircraft type has no hold data reconciles without positions
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/dc20c7ff-114e-42be-86cc-34fd90b71b35/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 40,
        "cargo": 40,
        "zeroFuelWeight": 108.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/dc20c7ff-114e-42be-86cc-34fd90b71b35/cargo-manifest"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "dc20c7ff-114e-42be-86cc-34fd90b71b35",
        "holdVariant": null,
        "cargoKg": 40000,
        "baggageKg": 0,
        "bagCount": 0,
        "baggageSource": null,
        "containerCount": 0,
        "bulkLotCount": "@any",
        "shipmentCount": "@any",
        "worstColdChainRisk": "@any",
        "dangerousGoodsCount": "@any",
        "cargoAircraftOnlyCount": "@any",
        "transferCount": "@any",
        "tightestConnectionMinutes": "@any",
        "compartmentLoad": [],
        "segregationAdvisories": [],
        "units": "@any"
      }
      """
    And I set database to initial state

  Scenario: Finishing boarding issues the final notification, acknowledges it and reports what changed
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 4,
        "cargo": 4,
        "zeroFuelWeight": 72.4,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/notoc"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "d2601432-e8cb-4018-8cee-f24aaaa29ca5",
        "stage": "final",
        "issuedAt": "@date('within 1 minute from now')",
        "acknowledgedById": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
        "acknowledgedAt": "@date('within 1 minute from now')",
        "document": {
          "summary": {
            "cargoKg": 4000,
            "baggageKg": 0,
            "deadloadKg": 4000,
            "beyondCount": 0,
            "palletCount": 0,
            "compartments": [
              {
                "deck": "lower",
                "dryIceKg": 0,
                "weightKg": 4000,
                "compartment": 1
              }
            ],
            "looseLotCount": 0,
            "containerCount": 3,
            "tightestConnectionMinutes": null
          },
          "coldChain": [],
          "specialLoads": [
            {
              "awb": "001-48203735",
              "shc": ["PIL"],
              "grossKg": 900,
              "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "L" },
              "compartment": 1,
              "description": "Sterile medical devices",
              "heaviestPiece": null,
              "unloadingAirport": "JFK",
              "pieces": 56,
              "uldId": "AKE48203AA",
              "handlingRemark": null,
              "temperature": null,
              "holdCondition": null
            },
            {
              "awb": "001-48203746",
              "shc": ["HEA"],
              "grossKg": 1454,
              "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "R" },
              "compartment": 1,
              "description": "Turbofan blade set, AOG",
              "heaviestPiece": {
                "kg": 364,
                "widthCm": 110,
                "heightCm": 95,
                "lengthCm": 240
              },
              "unloadingAirport": "JFK",
              "pieces": 4,
              "uldId": "AKE48204AA",
              "handlingRemark": null,
              "temperature": null,
              "holdCondition": null
            }
          ],
          "dangerousGoods": [],
          "header": "@any",
          "specialPassengers": "@any",
          "dryIce": []
        },
        "changes": {
          "changed": true,
          "dangerousGoodsAdded": [],
          "dangerousGoodsRemoved": [],
          "specialLoadsAdded": [],
          "specialLoadsRemoved": [],
          "repositioned": [],
          "cargoChangeKg": -1500,
          "deadloadChangeKg": -1500
        }
      }
      """
    And I set database to initial state

  Scenario: A reconciliation that changed nothing reports no changes
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 0
        },
        "passengers": 0,
        "payload": 5.5,
        "cargo": 5.5,
        "zeroFuelWeight": 73.9,
        "blockFuel": 21.4
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/d2601432-e8cb-4018-8cee-f24aaaa29ca5/notoc"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "flightId": "d2601432-e8cb-4018-8cee-f24aaaa29ca5",
        "stage": "final",
        "issuedAt": "@date('within 1 minute from now')",
        "acknowledgedById": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
        "acknowledgedAt": "@date('within 1 minute from now')",
        "document": {
          "summary": {
            "cargoKg": 5500,
            "baggageKg": 0,
            "deadloadKg": 5500,
            "beyondCount": 0,
            "palletCount": 0,
            "compartments": [
              {
                "deck": "lower",
                "dryIceKg": 0,
                "weightKg": 5500,
                "compartment": 1
              }
            ],
            "looseLotCount": 0,
            "containerCount": 4,
            "tightestConnectionMinutes": null
          },
          "coldChain": [],
          "specialLoads": [
            {
              "awb": "001-48203735",
              "shc": ["PIL"],
              "grossKg": 900,
              "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "L" },
              "compartment": 1,
              "description": "Sterile medical devices",
              "heaviestPiece": null,
              "unloadingAirport": "JFK",
              "pieces": 56,
              "uldId": "AKE48203AA",
              "handlingRemark": null,
              "temperature": null,
              "holdCondition": null
            },
            {
              "awb": "001-48203746",
              "shc": ["HEA"],
              "grossKg": 1454,
              "loadingPosition": { "deck": "lower", "compartment": 1, "row": 2, "side": "R" },
              "compartment": 1,
              "description": "Turbofan blade set, AOG",
              "heaviestPiece": {
                "kg": 364,
                "widthCm": 110,
                "heightCm": 95,
                "lengthCm": 240
              },
              "unloadingAirport": "JFK",
              "pieces": 4,
              "uldId": "AKE48204AA",
              "handlingRemark": null,
              "temperature": null,
              "holdCondition": null
            }
          ],
          "dangerousGoods": [],
          "header": "@any",
          "specialPassengers": "@any",
          "dryIce": []
        },
        "changes": {
          "changed": false,
          "dangerousGoodsAdded": [],
          "dangerousGoodsRemoved": [],
          "specialLoadsAdded": [],
          "specialLoadsRemoved": [],
          "repositioned": [],
          "cargoChangeKg": 0,
          "deadloadChangeKg": 0
        }
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot finish boarding with a final fuel breakdown whose block differs from the block fuel
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 6
        },
        "passengers": 292,
        "payload": 37.808,
        "cargo": 8.9,
        "zeroFuelWeight": 212.408,
        "blockFuel": 11.9,
        "fuel": {
          "block": 12.5,
          "taxi": 0.3,
          "trip": 9.6,
          "alternate": 0.9,
          "reserve": 0.6,
          "contingencyType": "5% of trip",
          "contingencyAmount": 0.5,
          "mel": 0,
          "atc": 0,
          "wxx": 0,
          "extra": 0,
          "tankering": 0
        }
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Fuel breakdown block must equal the loadsheet block fuel.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As a cabin crew I cannot finish boarding in flight twice
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 6
        },
        "passengers": 292,
        "payload": 37.808,
        "cargo": 8.9,
        "zeroFuelWeight": 212.408,
        "blockFuel": 11.9
      }
      """
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 6
        },
        "passengers": 292,
        "payload": 37.808,
        "cargo": 8.9,
        "zeroFuelWeight": 212.408,
        "blockFuel": 11.9
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot finish boarding for flight, because flight has not started boarding.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot finish boarding when flight has not started boarding yet
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 6
        },
        "passengers": 292,
        "payload": 37.808,
        "cargo": 8.9,
        "zeroFuelWeight": 212.408,
        "blockFuel": 11.9
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot finish boarding for flight, because flight has not started boarding.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As a cabin crew I cannot finish boarding with invalid payload
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2
        },
        "passengers": 292,
        "payload": 37.808,
        "blockFuel": 11.9
      }
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "message": "Request validation failed.",
        "error": "Bad Request",
        "violations": {
          "cargo": ["cargo must be a number conforming to the specified constraints", "cargo should not be empty"],
          "zeroFuelWeight": [
            "zeroFuelWeight must be a number conforming to the specified constraints",
            "zeroFuelWeight should not be empty"
          ]
        }
      }
      """

  Scenario: As a cabin crew I cannot finish boarding in flight that does not exist
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/c0ee4dec-b1fd-44aa-822c-28a7ead0191a/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 6
        },
        "passengers": 292,
        "payload": 37.808,
        "cargo": 8.9,
        "zeroFuelWeight": 212.408,
        "blockFuel": 11.9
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

  Scenario: As a cabin crew I cannot finish boarding in flight with incorrect uuid
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/invalid-uuid/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 6
        },
        "passengers": 292,
        "payload": 37.808,
        "cargo": 8.9,
        "zeroFuelWeight": 212.408,
        "blockFuel": 11.9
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

  Scenario: As an unauthorized user I cannot finish boarding in flight
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "reliefPilots": 0,
          "cabinCrew": 6
        },
        "passengers": 292,
        "payload": 37.808,
        "cargo": 8.9,
        "zeroFuelWeight": 212.408,
        "blockFuel": 11.9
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

  Scenario: Accepting the pilot's own imported plan marks that revision as the final one, issued by the pilot
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67/finish-boarding"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67/loadsheet"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      1
      """
    And the response body property "0.revision" should contain:
      """json
      1
      """
    And the response body property "0.isFinal" should contain:
      """json
      true
      """
    And the response body property "0.issuedById" should contain:
      """json
      "fcf6f4bc-290d-43a9-843c-409cd47e143d"
      """
    And the response body property "0.issuedAt" should contain:
      """json
      "2026-01-01T00:00:00.000Z"
      """
    And the response body property "0.finalisedAt" should contain:
      """json
      "@date('within 1 minute from now')"
      """
    And I set database to initial state

  Scenario: Boarding finishes on the weights an imported plan supplied
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67/finish-boarding" with body:
      """json
      {
        "flightCrew": {
          "pilots": 2,
          "cabinCrew": 12,
          "reliefPilots": 1
        },
        "passengers": 348,
        "payload": 35.844,
        "cargo": 8.004,
        "zeroFuelWeight": 204.435,
        "blockFuel": 51.655
      }
      """
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67/loadsheet?final=true"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "@uuid",
          "revision": 2,
          "isFinal": true,
          "issuedById": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "issuedAt": "@date('within 1 minute from now')",
          "finalisedAt": "@date('within 1 minute from now')",
          "flightPlanRelease": null,
          "flightCrew": {
            "pilots": 2,
            "cabinCrew": 12,
            "reliefPilots": 1
          },
          "passengers": 348,
          "passengersByCabin": {
            "first": 7,
            "business": 76,
            "premium_economy": 30,
            "economy": 235
          },
          "passengerMass": 80,
          "payload": 35.844,
          "cargo": 8.004,
          "zeroFuelWeight": 204.435,
          "blockFuel": 51.655,
          "fuel": null
        }
      ]
      """
    And I set database to initial state
