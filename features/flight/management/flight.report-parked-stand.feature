Feature: Report the stand GSX has the aircraft parked at

  Scenario: As a cabin crew on the Transponder GSX fills the departure stand while it is empty
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/parked-stand" with body:
      """json
      {
        "airport": "KBOS",
        "parking": "Terminal C|Gate C11"
      }
      """
    Then the response status should be 204
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "b3899775-278e-4496-add1-21385a13d93e",
        "flightNumber": "AA4908",
        "callsign": "AAL4908",
        "atcCallsign": "AAL08J",
        "isEtops": false,
        "status": "checked_in",
        "source": "simbrief",
        "tracking": "public",
        "serviceType": "passenger",
        "createdAt": "2026-01-01T00:00:00.000Z",
        "departureParkingPositionId": "2bd3c522-5a43-48b6-a718-14d651bcc0b3",
        "departureRunwayId": "08a1d5f0-fbfb-4272-9cc4-6821506fe308",
        "arrivalParkingPositionId": null,
        "arrivalRunwayId": null,
        "isEmergencyDeclared": false,
        "operator": {
          "id": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "icaoCode": "AAL",
          "iataCode": "AA",
          "shortName": "American Airlines",
          "fullName": "American Airlines, Inc.",
          "callsign": "AMERICAN"
        },
        "aircraft": {
          "id": "e7c6c5e3-84ff-4c5b-a40c-79f178c5b379",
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
          "registration": "N720AN",
          "selcal": "AB-CF",
          "livery": "Astrojet (2021)",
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
              "latitude": 42.36454,
              "longitude": -71.01663
            },
            "shape": "@coordinates",
            "type": "departure"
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
            "shape": "@coordinates",
            "type": "destination"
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
            "shape": "@coordinates",
            "type": "destination_alternate"
          }
        ],
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-01T13:00:00.000Z",
            "takeoffTime": "2026-01-01T13:15:00.000Z",
            "arrivalTime": "2026-01-01T14:13:00.000Z",
            "onBlockTime": "2026-01-01T14:31:00.000Z"
          },
          "estimated": {
            "offBlockTime": "2026-01-01T13:00:00.000Z",
            "takeoffTime": "2026-01-01T13:15:00.000Z",
            "arrivalTime": "2026-01-01T14:03:00.000Z",
            "onBlockTime": "2026-01-01T14:21:00.000Z"
          }
        },
        "isFlightDiverted": false,
        "hasFlightPath": true,
        "isOffBlockDelayed": false,
        "isPlannedByOperations": true,
        "actualFuelBurned": null,
        "pilot": {
          "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "name": "Rick Doe",
          "pilotLicenseId": "UK-31270",
          "totalFlightTime": 1642
        },
        "hasNotoc": true
      }
      """
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/events"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "6df6997c-98ad-43b1-8d36-72b921bec1c3",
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
          "id": "4f9d78e7-b0c9-48a3-a5c8-27d6edd530a1",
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
          "id": "47c8db09-e786-4287-840c-b54278d543b5",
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
          "id": "82746826-3d70-40b0-93ac-d61d6af0ef43",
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
          "id": "7815d6eb-3c8c-4845-b01e-19020d23d9b4",
          "scope": "user",
          "type": "flight.live-position-received",
          "payload": {},
          "actor": null,
          "createdAt": "2026-01-01T12:55:00.000Z"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.departure-parking-position-changed",
          "payload": {
            "source": "gsx"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state

  Scenario: As a cabin crew on the Transponder GSX fills the arrival stand after on-block while it is empty
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/17d2f703-957d-4ad1-a620-3c187a70c26a/parked-stand" with body:
      """json
      {
        "airport": "kphl",
        "parking": "Concourse B|Gate B15"
      }
      """
    Then the response status should be 204
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/17d2f703-957d-4ad1-a620-3c187a70c26a"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "17d2f703-957d-4ad1-a620-3c187a70c26a",
        "flightNumber": "AA4914",
        "callsign": "AAL4914",
        "atcCallsign": "AAL14J",
        "isEtops": false,
        "status": "on_block",
        "source": "simbrief",
        "tracking": "public",
        "serviceType": "passenger",
        "createdAt": "2026-01-01T00:00:00.000Z",
        "departureParkingPositionId": null,
        "departureRunwayId": "08a1d5f0-fbfb-4272-9cc4-6821506fe308",
        "arrivalParkingPositionId": "dce84e76-b92d-4531-a32a-33e52718b299",
        "arrivalRunwayId": null,
        "isEmergencyDeclared": false,
        "operator": {
          "id": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "icaoCode": "AAL",
          "iataCode": "AA",
          "shortName": "American Airlines",
          "fullName": "American Airlines, Inc.",
          "callsign": "AMERICAN"
        },
        "aircraft": {
          "id": "3c3f3402-cdb1-4716-9e02-1fe3df12e0e4",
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
          "registration": "N725AN",
          "selcal": "AB-EF",
          "livery": "Heritage US Airways (2020)",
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
              "latitude": 42.36454,
              "longitude": -71.01663
            },
            "shape": "@coordinates",
            "type": "departure"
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
            "shape": "@coordinates",
            "type": "destination"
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
            "shape": "@coordinates",
            "type": "destination_alternate"
          }
        ],
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-01-01T13:00:00.000Z",
            "takeoffTime": "2026-01-01T13:15:00.000Z",
            "arrivalTime": "2026-01-01T14:13:00.000Z",
            "onBlockTime": "2026-01-01T14:31:00.000Z"
          },
          "estimated": {
            "offBlockTime": "2026-01-01T13:00:00.000Z",
            "takeoffTime": "2026-01-01T13:15:00.000Z",
            "arrivalTime": "2026-01-01T14:03:00.000Z",
            "onBlockTime": "2026-01-01T14:21:00.000Z"
          },
          "actual": {
            "offBlockTime": "2026-01-01T13:10:00.000Z",
            "takeoffTime": "2026-01-01T13:25:00.000Z",
            "arrivalTime": "2026-01-01T14:23:00.000Z",
            "onBlockTime": "2026-01-01T14:41:00.000Z"
          }
        },
        "isFlightDiverted": false,
        "hasFlightPath": true,
        "isOffBlockDelayed": false,
        "isPlannedByOperations": true,
        "actualFuelBurned": null,
        "pilot": {
          "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "name": "Rick Doe",
          "pilotLicenseId": "UK-31270",
          "totalFlightTime": 1642
        },
        "hasNotoc": true
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew on the Transponder GSX filling the arrival stand while offboarding reaches the flight page
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "5aada8ba-60c1-4e93-bcee-b59a7c555fdd"
    Then I should receive flight event history within 2000ms
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/5aada8ba-60c1-4e93-bcee-b59a7c555fdd/parked-stand" with body:
      """json
      {
        "airport": "KPHL",
        "parking": "Concourse F|Gate F30"
      }
      """
    Then the response status should be 204
    And I should receive a live flight event of type "flight.arrival-parking-position-changed" within 2000ms
    And the received live flight events should contain:
      """json
      [
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.arrival-parking-position-changed",
          "payload": {
            "source": "gsx"
          },
          "actor": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state

  Scenario: As a cabin crew on the Transponder GSX proposes what it says about the stand the aircraft is parked at
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/parked-stand" with body:
      """json
      {
        "airport": "KBOS",
        "parking": "Terminal C|Gate C11",
        "gateProperties": [
          "Gate Heavy",
          "SafeDockTS24",
          "jetway",
          "underground fuel",
          "no stairs",
          "no bus",
          "max wingspan 65m"
        ],
        "position": {
          "latitude": 42.369,
          "longitude": -71.0161
        }
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/user-data-change-request?resource=parkingPosition&status=pending"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "5893d122-729a-4074-a336-db81dfe9122a",
          "resource": "parkingPosition",
          "targetId": "ae098e8f-b088-41a6-a566-880c7dd5e931",
          "target": {
            "label": "A11",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "gpu": "both",
            "coordinates": {
              "latitude": 50.04891,
              "longitude": 8.57031
            }
          },
          "status": "pending",
          "source": "crew",
          "requestedBy": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-04T08:00:00.000Z"
        },
        {
          "id": "b0c0a3c7-c369-45ca-8306-8a434cfeac9c",
          "resource": "parkingPosition",
          "targetId": "ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9",
          "target": {
            "label": "B 42",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "name": "B42",
            "terminalId": "26106c8a-aaee-4b84-bb6c-b5af3389e22f"
          },
          "status": "pending",
          "source": "crew",
          "requestedBy": {
            "id": "725f5df2-0c78-4fe8-89a2-52566c89cf7f",
            "name": "Alan Doe"
          },
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-05T08:00:00.000Z"
        },
        {
          "id": "b6f3506f-f99c-4060-ac25-690d9c330e3e",
          "resource": "parkingPosition",
          "targetId": "77646d11-415c-4090-bc2b-e85cd1814b64",
          "target": {
            "label": "445",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "maxWingspan": 36
          },
          "status": "pending",
          "source": "gsx",
          "requestedBy": null,
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-15T08:00:00.000Z"
        },
        {
          "id": "@uuid",
          "resource": "parkingPosition",
          "targetId": "2bd3c522-5a43-48b6-a718-14d651bcc0b3",
          "target": {
            "label": "C11",
            "airport": {
              "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
              "icaoCode": "KBOS",
              "iataCode": "BOS",
              "name": "Boston Logan Intl"
            }
          },
          "changes": {
            "bridge": "yes",
            "fuelingOptions": "hydrant",
            "maxWingspan": 65,
            "coordinates": {
              "latitude": 42.369,
              "longitude": -71.0161
            }
          },
          "status": "pending",
          "source": "gsx",
          "requestedBy": null,
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state

  Scenario: As a cabin crew on the Transponder GSX proposes for the stand it names, but never a field it proposed before
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/6a1e9b4f-7c23-4da6-8f58-0b3d4e6a7c19/parked-stand" with body:
      """json
      {
        "airport": "EDDF",
        "parking": "Remote|Stand 445",
        "gateProperties": ["max wingspan 36m", "underground fuel"]
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/user-data-change-request?resource=parkingPosition&status=pending"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "5893d122-729a-4074-a336-db81dfe9122a",
          "resource": "parkingPosition",
          "targetId": "ae098e8f-b088-41a6-a566-880c7dd5e931",
          "target": {
            "label": "A11",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "gpu": "both",
            "coordinates": {
              "latitude": 50.04891,
              "longitude": 8.57031
            }
          },
          "status": "pending",
          "source": "crew",
          "requestedBy": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-04T08:00:00.000Z"
        },
        {
          "id": "b0c0a3c7-c369-45ca-8306-8a434cfeac9c",
          "resource": "parkingPosition",
          "targetId": "ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9",
          "target": {
            "label": "B 42",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "name": "B42",
            "terminalId": "26106c8a-aaee-4b84-bb6c-b5af3389e22f"
          },
          "status": "pending",
          "source": "crew",
          "requestedBy": {
            "id": "725f5df2-0c78-4fe8-89a2-52566c89cf7f",
            "name": "Alan Doe"
          },
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-05T08:00:00.000Z"
        },
        {
          "id": "b6f3506f-f99c-4060-ac25-690d9c330e3e",
          "resource": "parkingPosition",
          "targetId": "77646d11-415c-4090-bc2b-e85cd1814b64",
          "target": {
            "label": "445",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "maxWingspan": 36
          },
          "status": "pending",
          "source": "gsx",
          "requestedBy": null,
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-15T08:00:00.000Z"
        },
        {
          "id": "@uuid",
          "resource": "parkingPosition",
          "targetId": "77646d11-415c-4090-bc2b-e85cd1814b64",
          "target": {
            "label": "445",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "fuelingOptions": "hydrant"
          },
          "status": "pending",
          "source": "gsx",
          "requestedBy": null,
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state

  Scenario: As a cabin crew on the Transponder GSX proposes nothing while the aircraft is taxiing in
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/04be266c-df78-4bec-9f50-281cc02ce7f2/parked-stand" with body:
      """json
      {
        "airport": "KPHL",
        "parking": "Concourse F|Gate F30",
        "gateProperties": ["jetway", "max wingspan 65m"]
      }
      """
    Then the response status should be 204
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/user-data-change-request?resource=parkingPosition&status=pending"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "5893d122-729a-4074-a336-db81dfe9122a",
          "resource": "parkingPosition",
          "targetId": "ae098e8f-b088-41a6-a566-880c7dd5e931",
          "target": {
            "label": "A11",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "gpu": "both",
            "coordinates": {
              "latitude": 50.04891,
              "longitude": 8.57031
            }
          },
          "status": "pending",
          "source": "crew",
          "requestedBy": {
            "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
            "name": "Rick Doe"
          },
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-04T08:00:00.000Z"
        },
        {
          "id": "b0c0a3c7-c369-45ca-8306-8a434cfeac9c",
          "resource": "parkingPosition",
          "targetId": "ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9",
          "target": {
            "label": "B 42",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "name": "B42",
            "terminalId": "26106c8a-aaee-4b84-bb6c-b5af3389e22f"
          },
          "status": "pending",
          "source": "crew",
          "requestedBy": {
            "id": "725f5df2-0c78-4fe8-89a2-52566c89cf7f",
            "name": "Alan Doe"
          },
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-05T08:00:00.000Z"
        },
        {
          "id": "b6f3506f-f99c-4060-ac25-690d9c330e3e",
          "resource": "parkingPosition",
          "targetId": "77646d11-415c-4090-bc2b-e85cd1814b64",
          "target": {
            "label": "445",
            "airport": {
              "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
              "icaoCode": "EDDF",
              "iataCode": "FRA",
              "name": "Frankfurt Rhein/Main"
            }
          },
          "changes": {
            "maxWingspan": 36
          },
          "status": "pending",
          "source": "gsx",
          "requestedBy": null,
          "decidedBy": null,
          "rejectionReason": null,
          "decidedAt": null,
          "createdAt": "2026-09-15T08:00:00.000Z"
        }
      ]
      """
    And I set database to initial state

  Scenario: As a cabin crew on the Transponder GSX never replaces a stand already set
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "6a1e9b4f-7c23-4da6-8f58-0b3d4e6a7c19"
    Then I should receive flight event history within 2000ms
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/6a1e9b4f-7c23-4da6-8f58-0b3d4e6a7c19/parked-stand" with body:
      """json
      {
        "airport": "EDDF",
        "parking": "Terminal 1|Gate N4"
      }
      """
    Then the response status should be 204
    And I should not receive any live flight event within 1000ms
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/6a1e9b4f-7c23-4da6-8f58-0b3d4e6a7c19"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "6a1e9b4f-7c23-4da6-8f58-0b3d4e6a7c19",
        "flightNumber": "CV2015",
        "callsign": "CLX2015",
        "atcCallsign": null,
        "isEtops": false,
        "status": "checked_in",
        "source": "manual",
        "tracking": "private",
        "serviceType": "cargo",
        "createdAt": "2026-01-01T00:00:00.000Z",
        "departureParkingPositionId": "ae098e8f-b088-41a6-a566-880c7dd5e931",
        "departureRunwayId": null,
        "arrivalParkingPositionId": null,
        "arrivalRunwayId": null,
        "isEmergencyDeclared": false,
        "operator": {
          "id": "ae07aa28-8bac-4cd7-91fc-12c76e1b6807",
          "icaoCode": "CLX",
          "iataCode": "CV",
          "shortName": "Cargolux",
          "fullName": "Cargolux Airlines International S.A.",
          "callsign": "CARGOLUX"
        },
        "aircraft": {
          "id": "b2f5c1d4-9e3a-4c77-8a61-5d0f2b7e9c44",
          "airframe": {
            "type": "B74F",
            "iataType": "74Y",
            "name": "Boeing 747-400F",
            "cruiseSpeed": {
              "value": 0.85,
              "unit": "mach"
            },
            "serviceCeiling": 45000,
            "performanceCode": "D",
            "weightCategory": "heavy",
            "serviceType": "cargo"
          },
          "registration": "LX-VCA",
          "selcal": "CV-CA",
          "livery": "Cargolux (2019)",
          "operator": {
            "id": "ae07aa28-8bac-4cd7-91fc-12c76e1b6807",
            "icaoCode": "CLX",
            "iataCode": "CV",
            "shortName": "Cargolux",
            "fullName": "Cargolux Airlines International S.A.",
            "callsign": "CARGOLUX"
          },
          "cabinLayout": null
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
            "shape": "@coordinates",
            "type": "departure"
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
            "shape": "@coordinates",
            "type": "destination"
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
            "shape": "@coordinates",
            "type": "destination_alternate"
          }
        ],
        "timesheet": {
          "scheduled": {
            "offBlockTime": "2026-06-02T09:00:00.000Z",
            "takeoffTime": "2026-06-02T09:20:00.000Z",
            "arrivalTime": "2026-06-02T17:40:00.000Z",
            "onBlockTime": "2026-06-02T17:50:00.000Z"
          },
          "estimated": {
            "offBlockTime": "2026-06-02T09:05:00.000Z",
            "takeoffTime": "2026-06-02T09:25:00.000Z",
            "arrivalTime": "2026-06-02T17:35:00.000Z",
            "onBlockTime": "2026-06-02T17:45:00.000Z"
          }
        },
        "isFlightDiverted": false,
        "hasFlightPath": false,
        "isOffBlockDelayed": false,
        "isPlannedByOperations": true,
        "actualFuelBurned": null,
        "pilot": {
          "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "name": "Rick Doe",
          "pilotLicenseId": "UK-31270",
          "totalFlightTime": 1642
        },
        "hasNotoc": true
      }
      """
    And I set database to initial state

  Scenario Outline: As a cabin crew on the Transponder GSX leaves the stand alone when <case>
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I open a WebSocket connection as "cabin crew"
    When I subscribe to flight events for "<flight>"
    Then I should receive flight event history within 2000ms
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/<flight>/parked-stand" with body:
      """json
      {
        "airport": "<airport>",
        "parking": "<parking>"
      }
      """
    Then the response status should be 204
    And I should not receive any live flight event within 1000ms
    And I set database to initial state

    Examples:
      | case                                            | flight                               | airport | parking                          |
      | it names no stand the airport has               | b3899775-278e-4496-add1-21385a13d93e | KBOS    | Terminal C\|Gate C13             |
      | an area is named rather than a stand            | b3899775-278e-4496-add1-21385a13d93e | KBOS    | Ramp C11                         |
      | the aircraft is at another airport              | b3899775-278e-4496-add1-21385a13d93e | EGLL    | Terminal 5C (551-596)\|Stand 564 |
      | it names the destination before the flight left | b3899775-278e-4496-add1-21385a13d93e | KPHL    | Concourse B\|Gate B15            |
      | boarding has started                            | 05986dd3-ff01-4112-ad35-ecd85db05c77 | KBOS    | Terminal C\|Gate C11             |
      | the flight is still taxiing in                  | 04be266c-df78-4bec-9f50-281cc02ce7f2 | KPHL    | Concourse F\|Gate F30            |
      | the flight has diverted and is taxiing in       | d5e8f1a2-3b4c-4d5e-9f6a-7b8c9d0e1f2a | KJFK    | Terminal 4\|Gate B31             |

  Scenario: As a cabin crew on the Transponder I cannot report the stand while my GSX integration is off
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/parked-stand" with body:
      """json
      {
        "airport": "KBOS",
        "parking": "Terminal C|Gate C11"
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "GSX cannot do this, because its GSX setting is off."
      }
      """

  Scenario: As a cabin crew I cannot report the stand of a flight I am not the captain of
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/11087d20-ead0-4b7e-97ee-f1ef0ea29e4f/parked-stand" with body:
      """json
      {
        "airport": "KBOS",
        "parking": "Terminal C|Gate C11"
      }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "statusCode": 403,
        "error": "Forbidden",
        "message": "Only the flight's captain can report its ground handling progress."
      }
      """
    And I set database to initial state

  Scenario Outline: As a cabin crew I cannot report the stand of a flight that is <status>
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/gsx-settings" with body:
      """json
      {
        "integrationEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/<flight>/parked-stand" with body:
      """json
      {
        "airport": "EDDF",
        "parking": "Gate A11"
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot report the stand GSX parked the flight at, because flight is not between check-in and closing."
      }
      """
    And I set database to initial state

    Examples:
      | status    | flight                               |
      | ready     | 792e3698-b46d-4c1b-bc99-451596660760 |
      | closed    | 48760636-9520-4863-b32f-f3618556feb7 |
      | cancelled | dfe10590-be76-41a5-9869-dda730faa331 |

  Scenario: As a cabin crew I cannot report the stand of a flight that does not exist
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/2da9d4f3-20e5-4b84-826b-c4f729aafbde/parked-stand" with body:
      """json
      {
        "airport": "KBOS",
        "parking": "Terminal C|Gate C11"
      }
      """
    Then the response status should be 404

  Scenario Outline: As <user> in the browser I cannot report the stand GSX has the aircraft at
    Given I am signed in as "<user>"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/parked-stand" with body:
      """json
      {
        "airport": "KBOS",
        "parking": "Terminal C|Gate C11"
      }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "statusCode": 403,
        "error": "Forbidden",
        "message": "This action is not available to the browser."
      }
      """

    Examples:
      | user       |
      | admin      |
      | operations |
      | cabin crew |

  Scenario: As an unauthorized user I cannot report the stand GSX has the aircraft at
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/parked-stand" with body:
      """json
      {
        "airport": "KBOS",
        "parking": "Terminal C|Gate C11"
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

  Scenario Outline: As a cabin crew on the Transponder my report must name an airport and a stand
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "PUT" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/parked-stand" with body:
      """json
      <body>
      """
    Then the response status should be 400

    Examples:
      | body                                                                                         |
      | { "parking": "Gate C11" }                                                                    |
      | { "airport": "KBOS" }                                                                        |
      | { "airport": "KBO", "parking": "Gate C11" }                                                  |
      | { "airport": "KBOS", "parking": "" }                                                         |
      | { "airport": "KBOS", "parking": 11 }                                                         |
      | { "airport": "KBOS", "parking": "Gate C11", "gateProperties": "jetway" }                     |
      | { "airport": "KBOS", "parking": "Gate C11", "gateProperties": [""] }                         |
      | { "airport": "KBOS", "parking": "Gate C11", "position": { "latitude": 91, "longitude": 0 } } |
