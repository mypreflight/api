Feature: Follow a flight's SimBrief plan until it leaves the stand

  Background:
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
    And I remember the response body property "id" as "pilotId"
    Given I am signed in with a new session as "new cabin crew"

  Scenario: A flight imported from SimBrief starts from the plan it was imported from, with nothing waiting
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "pending": null,
        "revisions": [
          {
            "id": "@uuid",
            "release": 1,
            "generatedAt": "2026-12-15T11:10:57.000Z",
            "status": "imported",
            "foundAt": "@date('within 1 minute from now')",
            "decidedAt": null,
            "decidedBy": null,
            "decidedByScope": null
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body property "0.flightPlanRelease" should contain:
      """json
      null
      """
    And I set database to initial state

  Scenario: The pilot checks SimBrief and finds their corrected departure offered with what it changes
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700002" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "outcome": "new_revision",
        "mismatch": null,
        "latestPlan": {
          "release": 2,
          "airline": "KLM",
          "flightNumber": "123",
          "departure": "EHAM",
          "destination": "KJFK",
          "aircraftType": "A388",
          "registration": "N388SB",
          "offBlockTime": "2026-12-15T12:45:00.000Z"
        },
        "revision": {
          "id": "@uuid",
          "release": 2,
          "generatedAt": "2026-12-15T11:12:31.000Z",
          "status": "pending",
          "foundAt": "@date('within 1 minute from now')",
          "decidedAt": null,
          "decidedBy": null,
          "decidedByScope": null
        }
      }
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.id" should contain:
      """json
      "@uuid"
      """
    And the response body property "pending.release" should contain:
      """json
      2
      """
    And the response body property "pending.generatedAt" should contain:
      """json
      "2026-12-15T11:12:31.000Z"
      """
    And the response body property "pending.status" should contain:
      """json
      "pending"
      """
    And the response body property "pending.foundAt" should contain:
      """json
      "@date('within 1 minute from now')"
      """
    And the response body property "pending.decidedAt" should contain:
      """json
      null
      """
    And the response body property "pending.decidedBy" should contain:
      """json
      null
      """
    And the response body property "pending.decidedByScope" should contain:
      """json
      null
      """
    And the response body property "pending.basedOnRelease" should contain:
      """json
      1
      """
    And the response body property "pending.scope" should contain:
      """json
      "full"
      """
    And the response body property "pending.acceptRefusal" should contain:
      """json
      null
      """
    And the response body property "pending.changes.flightNumber" should contain:
      """json
      null
      """
    And the response body property "pending.changes.atcCallsign" should contain:
      """json
      null
      """
    And the response body property "pending.changes.estimatedTimes" should contain:
      """json
      {
        "before": {
          "offBlockTime": "2026-12-15T11:45:00.000Z",
          "takeoffTime": "2026-12-15T12:05:00.000Z",
          "arrivalTime": "2026-12-15T20:17:44.000Z",
          "onBlockTime": "2026-12-15T20:32:44.000Z"
        },
        "after": {
          "offBlockTime": "2026-12-15T12:45:00.000Z",
          "takeoffTime": "2026-12-15T13:05:00.000Z",
          "arrivalTime": "2026-12-15T21:15:48.000Z",
          "onBlockTime": "2026-12-15T21:30:48.000Z"
        }
      }
      """
    And the response body property "pending.changes.route" should contain:
      """json
      null
      """
    And the response body property "pending.changes.cruiseAltitude" should contain:
      """json
      null
      """
    And the response body property "pending.changes.routeDistance" should contain:
      """json
      null
      """
    And the response body property "pending.changes.timeEnroute" should contain:
      """json
      { "before": 493, "after": 491 }
      """
    And the response body property "pending.changes.alternates" should contain:
      """json
      null
      """
    And the response body property "pending.changes.enrouteAlternate" should contain:
      """json
      null
      """
    And the response body property "pending.changes.etops" should contain:
      """json
      null
      """
    And the response body property "pending.changes.departureRunway" should contain:
      """json
      null
      """
    And the response body property "pending.changes.arrivalRunway" should contain:
      """json
      null
      """
    And the response body property "pending.changes.tripFuel" should contain:
      """json
      { "before": 93.305, "after": 93.969 }
      """
    And the response body property "pending.changes.loadsheet.applies" should contain:
      """json
      true
      """
    And the response body property "pending.changes.loadsheet.currentRevision" should contain:
      """json
      1
      """
    And the response body property "pending.changes.loadsheet.nextRevision" should contain:
      """json
      2
      """
    And the response body property "pending.changes.loadsheet.replacesOperationsRevision" should contain:
      """json
      false
      """
    And the response body property "pending.changes.loadsheet.passengers" should contain:
      """json
      { "before": 373, "after": 392 }
      """
    And the response body property "pending.changes.loadsheet.plannedPassengers" should contain:
      """json
      392
      """
    And the response body property "pending.changes.loadsheet.seats" should contain:
      """json
      null
      """
    And the response body property "pending.changes.loadsheet.cappedAtSeats" should contain:
      """json
      false
      """
    And the response body property "pending.changes.loadsheet.cargo" should contain:
      """json
      { "before": 9.325, "after": 9.8 }
      """
    And the response body property "pending.changes.loadsheet.payload" should contain:
      """json
      { "before": 38.792, "after": 40.768 }
      """
    And the response body property "pending.changes.loadsheet.zeroFuelWeight" should contain:
      """json
      { "before": 323.792, "after": 325.768 }
      """
    And the response body property "pending.changes.loadsheet.blockFuel" should contain:
      """json
      { "before": 109.821, "after": 110.51 }
      """
    And the response body property "pending.changes.loadsheet.redrawsPassengerList" should contain:
      """json
      true
      """
    And the response body property "pending.changes.loadsheet.redrawsCargoManifest" should contain:
      """json
      true
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/events"
    Then the response status should be 200
    And the only entry of the response body list "" with "type" set to "flight.plan-revision-found" should contain:
      """json
      {
        "id": "@uuid",
        "scope": "system",
        "type": "flight.plan-revision-found",
        "payload": { "source": "simbrief", "release": 2, "revisionId": "@uuid" },
        "actor": null,
        "createdAt": "@date('within 1 minute from now')"
      }
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body property "outcome" should contain:
      """json
      "pending"
      """
    And I set database to initial state

  Scenario: Accepting the corrected departure moves the estimated times, keeps the schedule and issues a loadsheet revision from SimBrief
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700002" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}"
    Then the response status should be 200
    And the response body property "timesheet" should contain:
      """json
      {
        "scheduled": {
          "offBlockTime": "2026-12-15T11:45:00.000Z",
          "takeoffTime": "2026-12-15T12:05:00.000Z",
          "arrivalTime": "2026-12-15T19:25:00.000Z",
          "onBlockTime": "2026-12-15T19:40:00.000Z"
        },
        "estimated": {
          "offBlockTime": "2026-12-15T12:45:00.000Z",
          "takeoffTime": "2026-12-15T13:05:00.000Z",
          "arrivalTime": "2026-12-15T21:15:48.000Z",
          "onBlockTime": "2026-12-15T21:30:48.000Z"
        }
      }
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      2
      """
    And the response body property "0.flightPlanRelease" should contain:
      """json
      null
      """
    And the response body property "1.revision" should contain:
      """json
      2
      """
    And the response body property "1.issuedById" should contain:
      """json
      "{{pilotId}}"
      """
    And the response body property "1.flightPlanRelease" should contain:
      """json
      2
      """
    And the response body property "1.passengers" should contain:
      """json
      392
      """
    And the response body property "1.cargo" should contain:
      """json
      9.8
      """
    And the response body property "1.payload" should contain:
      """json
      40.768
      """
    And the response body property "1.zeroFuelWeight" should contain:
      """json
      325.768
      """
    And the response body property "1.blockFuel" should contain:
      """json
      110.51
      """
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
          "actor": { "id": "{{pilotId}}", "name": "Nina Doe" },
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.released",
          "payload": { "captainId": "{{pilotId}}" },
          "actor": { "id": "{{pilotId}}", "name": "Nina Doe" },
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.pilot-checked-in",
          "payload": {},
          "actor": { "id": "{{pilotId}}", "name": "Nina Doe" },
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "system",
          "type": "flight.plan-revision-found",
          "payload": { "source": "simbrief", "release": 2, "revisionId": "{{revisionId}}" },
          "actor": null,
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "system",
          "type": "flight.estimated-timesheet-updated",
          "payload": { "source": "simbrief", "release": 2 },
          "actor": null,
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "system",
          "type": "flight.preliminary-loadsheet-updated",
          "payload": { "source": "simbrief", "release": 2 },
          "actor": null,
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "@uuid",
          "scope": "user",
          "type": "flight.plan-revision-accepted",
          "payload": { "source": "simbrief", "release": 2, "revisionId": "{{revisionId}}" },
          "actor": { "id": "{{pilotId}}", "name": "Nina Doe" },
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "pending": null,
        "revisions": [
          {
            "id": "@uuid",
            "release": 1,
            "generatedAt": "2026-12-15T11:10:57.000Z",
            "status": "imported",
            "foundAt": "@date('within 1 minute from now')",
            "decidedAt": null,
            "decidedBy": null,
            "decidedByScope": null
          },
          {
            "id": "{{revisionId}}",
            "release": 2,
            "generatedAt": "2026-12-15T11:12:31.000Z",
            "status": "accepted",
            "foundAt": "@date('within 1 minute from now')",
            "decidedAt": "@date('within 1 minute from now')",
            "decidedBy": { "id": "{{pilotId}}", "name": "Nina Doe" },
            "decidedByScope": "user"
          }
        ]
      }
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body property "outcome" should contain:
      """json
      "up_to_date"
      """
    And the response body property "revision.id" should contain:
      """json
      "{{revisionId}}"
      """
    And I set database to initial state

  Scenario: Accepting a new route replaces the route, the cruise level, the OFP and the fuel plan
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700004" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.changes.cruiseAltitude" should contain:
      """json
      { "before": 38000, "after": 34000 }
      """
    And the response body property "pending.changes.routeDistance" should contain:
      """json
      { "before": 3339, "after": 3525 }
      """
    And the response body property "pending.changes.alternates" should contain:
      """json
      null
      """
    And the response body should have the property "pending.changes.route.after"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/route"
    Then the response status should be 200
    And the response body property "route" should contain:
      """json
      "VALK3S IDRID L980 LOGAN DCT SAM M195 LORKU DCT RUSIB DCT REGHI DCT ETIKI DCT 47N015W 46N020W 44N030W 43N040W 42N050W 42N060W DCT DOVEY DCT PLYMM PARCH4"
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/ofp"
    Then the response status should be 200
    And the response body property "ofpDocumentUrl" should contain:
      """json
      "https://www.simbrief.com/ofp/flightplans/EHAMKJFK_PDF_1797333271.pdf"
      """
    And I set database to initial state

  Scenario: Accepting a plan with another alternate adds it to the flight and starts watching its weather
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700004" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    And the weather at "KBOS" should not be monitored
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700005" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.changes.alternates" should contain:
      """json
      {
        "before": ["KBWI", "KPHL"],
        "after": ["KBOS", "KBWI", "KPHL"],
        "added": ["KBOS"],
        "removed": []
      }
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}"
    Then the response status should be 200
    And the only entry of the response body list "airports" with "icaoCode" set to "KBOS" should contain:
      """json
      {
        "id": "@uuid",
        "icaoCode": "KBOS",
        "iataCode": "BOS",
        "city": "@any",
        "name": "@any",
        "country": "@any",
        "timezone": "America/New_York",
        "continent": "@any",
        "dataQuality": "@any",
        "location": "@any",
        "shape": "@any",
        "type": "destination_alternate"
      }
      """
    And the weather at "KBOS" should be monitored
    And I set database to initial state

  Scenario: Accepting a plan without an alternate drops it, and its weather stays watched while another flight uses it
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700005" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    And the weather at "KBOS" should be monitored
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700004" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}"
    Then the response status should be 200
    And every "icaoCode" of the response body list "airports" should be one of "EHAM,KJFK,KBWI,KPHL,CYQX"
    And the weather at "KBOS" should be monitored
    And I set database to initial state

  Scenario: A plan that starts and then stops flying ETOPS adds and removes its ETOPS airports, and their weather is no longer watched where no other flight uses it
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      { "cabinLayout": "lh-74h" }
      """
    Then the response status should be 200
    Given I am signed in with a new session as "new cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700021" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    And the response body property "isEtops" should contain:
      """json
      false
      """
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700022" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "etopsRevisionId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.changes.etops" should contain:
      """json
      {
        "before": false,
        "after": true,
        "airportsAdded": ["BIKF", "CYYT", "CYQX"],
        "airportsRemoved": []
      }
      """
    And the response body property "pending.changes.loadsheet.passengers" should contain:
      """json
      { "before": 200, "after": 200 }
      """
    And the response body property "pending.changes.loadsheet.redrawsPassengerList" should contain:
      """json
      false
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/manifest"
    Then the response status should be 200
    And I remember the response body property "revision" as "manifestRevision"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{etopsRevisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}"
    Then the response status should be 200
    And the response body property "isEtops" should contain:
      """json
      true
      """
    And the weather at "BIKF" should be monitored
    And the weather at "CYQX" should be monitored
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/manifest"
    Then the response status should be 200
    And the response body property "revision" should contain:
      """json
      {{manifestRevision}}
      """
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700024" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}"
    Then the response status should be 200
    And the response body property "isEtops" should contain:
      """json
      false
      """
    And every "icaoCode" of the response body list "airports" should be one of "EDDF,KJFK,KBOS,KPHL,CYYR"
    And the weather at "CYQX" should not be monitored
    And the weather at "CYYR" should be monitored
    And the weather at "BIKF" should be monitored
    And the weather at "CYYT" should be monitored
    And I set database to initial state

  Scenario: Accepting a plan with another flight number renumbers the flight and its callsigns
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700015" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.changes.flightNumber" should contain:
      """json
      { "before": "123", "after": "124" }
      """
    And the response body property "pending.changes.atcCallsign" should contain:
      """json
      { "before": "KLM123", "after": "KLM124" }
      """
    And the response body property "pending.changes.loadsheet" should contain:
      """json
      null
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}"
    Then the response status should be 200
    And the response body property "flightNumber" should contain:
      """json
      "KL124"
      """
    And the response body property "callsign" should contain:
      """json
      "KLM124"
      """
    And the response body property "atcCallsign" should contain:
      """json
      "KLM124"
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body list "" should have distinct "revision" values
    And I set database to initial state

  Scenario: The same plan generated again changes nothing and is not offered
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700016" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body property "outcome" should contain:
      """json
      "up_to_date"
      """
    And the response body property "mismatch" should contain:
      """json
      null
      """
    And the response body property "revision" should contain:
      """json
      null
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending" should contain:
      """json
      null
      """
    And I set database to initial state

  Scenario Outline: A plan for another flight is never offered: <case>
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "<simbriefId>" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body property "outcome" should contain:
      """json
      "mismatch"
      """
    And the response body property "mismatch" should contain:
      """json
      "<mismatch>"
      """
    And the response body property "revision" should contain:
      """json
      null
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending" should contain:
      """json
      null
      """
    And the response body property "revisions.length" should contain:
      """json
      1
      """
    And the response body property "revisions.0.status" should contain:
      """json
      "imported"
      """
    And I set database to initial state

    Examples:
      | case                           | simbriefId | mismatch       |
      | another departure airport      | 700017     | departure      |
      | another destination            | 700014     | destination    |
      | another aircraft type          | 700012     | aircraft_type  |
      | another registration           | 700011     | registration   |
      | another airline                | 700018     | airline        |
      | an off-block seven hours later | 700013     | departure_time |
      | a completely different flight  | 700099     | departure      |

  Scenario: A plan with an off-block six hours from the schedule is still this flight
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700019" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body property "outcome" should contain:
      """json
      "new_revision"
      """
    And the response body property "latestPlan.offBlockTime" should contain:
      """json
      "2026-12-15T05:45:00.000Z"
      """
    And I set database to initial state

  Scenario: A rejected plan is not offered again, but a newer one is
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700002" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/reject"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending" should contain:
      """json
      null
      """
    And the response body property "revisions.1.status" should contain:
      """json
      "rejected"
      """
    And the response body property "revisions.1.decidedBy" should contain:
      """json
      { "id": "{{pilotId}}", "name": "Nina Doe" }
      """
    And the response body property "revisions.1.decidedByScope" should contain:
      """json
      "user"
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}"
    Then the response status should be 200
    And the response body property "timesheet.estimated.offBlockTime" should contain:
      """json
      "2026-12-15T11:45:00.000Z"
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/events"
    Then the response status should be 200
    And the only entry of the response body list "" with "type" set to "flight.plan-revision-rejected" should contain:
      """json
      {
        "id": "@uuid",
        "scope": "user",
        "type": "flight.plan-revision-rejected",
        "payload": { "source": "simbrief", "release": 2, "revisionId": "{{revisionId}}" },
        "actor": { "id": "{{pilotId}}", "name": "Nina Doe" },
        "createdAt": "@date('within 1 minute from now')"
      }
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body property "outcome" should contain:
      """json
      "rejected"
      """
    And the response body property "revision.id" should contain:
      """json
      "{{revisionId}}"
      """
    And the response body property "revision.status" should contain:
      """json
      "rejected"
      """
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700004" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body property "outcome" should contain:
      """json
      "new_revision"
      """
    And the response body property "revision.release" should contain:
      """json
      4
      """
    And the response body property "revision.status" should contain:
      """json
      "pending"
      """
    And I set database to initial state

  Scenario: A newer plan replaces the one waiting, and is compared with the plan the flight uses
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700002" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "replacedRevisionId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700004" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.id" should contain:
      """json
      "{{revisionId}}"
      """
    And the response body property "pending.release" should contain:
      """json
      4
      """
    And the response body property "pending.basedOnRelease" should contain:
      """json
      1
      """
    And the response body property "revisions.length" should contain:
      """json
      3
      """
    And the response body property "revisions.1.id" should contain:
      """json
      "{{replacedRevisionId}}"
      """
    And the response body property "revisions.1.status" should contain:
      """json
      "superseded"
      """
    And the response body property "revisions.2.status" should contain:
      """json
      "pending"
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{replacedRevisionId}}/accept"
    Then the response status should be 409
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 409
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/reject"
    Then the response status should be 409
    And I set database to initial state

  Scenario: Operations accept the plan on the pilot's behalf
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700002" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.acceptRefusal" should contain:
      """json
      null
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "revisions.1.status" should contain:
      """json
      "accepted"
      """
    And the response body property "revisions.1.decidedByScope" should contain:
      """json
      "operations"
      """
    And the response body property "revisions.1.decidedBy.id" should contain:
      """json
      "@uuid"
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body property "1.revision" should contain:
      """json
      2
      """
    And the response body property "1.flightPlanRelease" should contain:
      """json
      2
      """
    And the response body property "1.passengers" should contain:
      """json
      392
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/events"
    Then the response status should be 200
    And the only entry of the response body list "" with "type" set to "flight.plan-revision-accepted" should contain:
      """json
      {
        "id": "@uuid",
        "scope": "operations",
        "type": "flight.plan-revision-accepted",
        "payload": { "source": "simbrief", "release": 2, "revisionId": "{{revisionId}}" },
        "actor": "@any",
        "createdAt": "@date('within 1 minute from now')"
      }
      """
    And I set database to initial state

  Scenario: Only the captain and Operations review the plan
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700002" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 403
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 403
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/reject"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Only the flight's captain or Operations can review its flight plan revisions.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 403
    And I set database to initial state

  Scenario: A captain who refuses plans with more passengers than seats cannot accept one, and Operations accept it capped at the seats
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      { "cabinLayout": "de-321" }
      """
    Then the response status should be 200
    Given I am signed in with a new session as "new cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/simbrief-settings" with body:
      """json
      { "refusePlansAboveSeatCapacity": true }
      """
    Then the response status should be 200
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700021" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700023" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.acceptRefusal" should contain:
      """json
      "The SimBrief plan carries 348 passengers, but the cabin of its aircraft seats 220. Your settings refuse a plan with more passengers than seats."
      """
    And the response body property "pending.changes.loadsheet.passengers" should contain:
      """json
      { "before": 200, "after": 220 }
      """
    And the response body property "pending.changes.loadsheet.plannedPassengers" should contain:
      """json
      348
      """
    And the response body property "pending.changes.loadsheet.seats" should contain:
      """json
      220
      """
    And the response body property "pending.changes.loadsheet.cappedAtSeats" should contain:
      """json
      true
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 422
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.acceptRefusal" should contain:
      """json
      null
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body property "1.revision" should contain:
      """json
      2
      """
    And the response body property "1.passengers" should contain:
      """json
      220
      """
    And the response body property "1.flightPlanRelease" should contain:
      """json
      3
      """
    And I set database to initial state

  Scenario: A plan that replaces a loadsheet Operations edited says so
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/flight/{{flightId}}/loadsheet/preliminary" with body:
      """json
      {
        "flightCrew": { "pilots": 2, "cabinCrew": 20, "reliefPilots": 1 },
        "passengers": 380,
        "payload": 39.5,
        "cargo": 9.4,
        "zeroFuelWeight": 324.5,
        "blockFuel": 109.821
      }
      """
    Then the response status should be 204
    Given I am signed in with a new session as "new cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700002" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.changes.loadsheet.currentRevision" should contain:
      """json
      2
      """
    And the response body property "pending.changes.loadsheet.nextRevision" should contain:
      """json
      3
      """
    And the response body property "pending.changes.loadsheet.replacesOperationsRevision" should contain:
      """json
      true
      """
    And the response body property "pending.changes.loadsheet.passengers" should contain:
      """json
      { "before": 380, "after": 392 }
      """
    And I set database to initial state

  Scenario: After boarding finishes the plan is still applied, without the load
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700004" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/start-boarding" with body:
      """json
      {}
      """
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/finish-boarding"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And I remember the response body property "length" as "loadsheetCount"
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.id" should contain:
      """json
      "{{revisionId}}"
      """
    And the response body property "pending.scope" should contain:
      """json
      "plan_only"
      """
    And the response body property "pending.acceptRefusal" should contain:
      """json
      null
      """
    And the response body property "pending.changes.cruiseAltitude" should contain:
      """json
      { "before": 38000, "after": 34000 }
      """
    And the response body property "pending.changes.loadsheet.applies" should contain:
      """json
      false
      """
    And the response body property "pending.changes.loadsheet.nextRevision" should contain:
      """json
      null
      """
    And the response body property "pending.changes.loadsheet.redrawsPassengerList" should contain:
      """json
      false
      """
    And the response body property "pending.changes.loadsheet.redrawsCargoManifest" should contain:
      """json
      false
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And the response body property "outcome" should contain:
      """json
      "pending"
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/route"
    Then the response status should be 200
    And the response body property "route" should contain:
      """json
      "VALK3S IDRID L980 LOGAN DCT SAM M195 LORKU DCT RUSIB DCT REGHI DCT ETIKI DCT 47N015W 46N020W 44N030W 43N040W 42N050W 42N060W DCT DOVEY DCT PLYMM PARCH4"
      """
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/loadsheet"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      {{loadsheetCount}}
      """
    And I set database to initial state

  Scenario: A plan still waiting when the flight leaves its stand expires
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    And I remember the response body property "id" as "flightId"
    When I send a "PATCH" request to "/api/v1/user/me" with body:
      """json
      { "simbriefUserId": "700002" }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 200
    And I remember the response body property "revision.id" as "revisionId"
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/start-boarding" with body:
      """json
      {}
      """
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/finish-boarding"
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/report-off-block"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending" should contain:
      """json
      null
      """
    And the response body property "revisions.1.id" should contain:
      """json
      "{{revisionId}}"
      """
    And the response body property "revisions.1.status" should contain:
      """json
      "expired"
      """
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/{{revisionId}}/accept"
    Then the response status should be 422
    When I send a "POST" request to "/api/v1/flight/{{flightId}}/flight-plan/revisions/check"
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot update the flight plan from SimBrief, because the flight has left its stand.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """
    And I set database to initial state

  Scenario: A flight that was not imported from SimBrief is not followed
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/flight-plan/revisions/check"
    Then the response status should be 422
    When I send a "GET" request to "/api/v1/flight/05986dd3-ff01-4112-ad35-ecd85db05c77/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending" should contain:
      """json
      null
      """
    And the response body property "revisions" should contain:
      """json
      []
      """
    When I send a "GET" request to "/api/v1/flight/7c3f0d3e-5b0b-4c55-8f61-000000000000/flight-plan/revisions"
    Then the response status should be 404
    And I set database to initial state

  Scenario: The seeded DLH83 has a newer SimBrief plan waiting for its captain
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67/flight-plan/revisions"
    Then the response status should be 200
    And the response body property "pending.id" should contain:
      """json
      "5e2a9f71-3c8d-4e06-b1a4-7d9c2f5e8a13"
      """
    And the response body property "pending.basedOnRelease" should contain:
      """json
      1
      """
    And the response body property "pending.release" should contain:
      """json
      2
      """
    And the response body property "pending.changes.estimatedTimes.after.offBlockTime" should contain:
      """json
      "2026-01-07T09:30:00.000Z"
      """
    And the response body property "pending.changes.loadsheet.passengers" should contain:
      """json
      { "before": 348, "after": 330 }
      """
    And the response body property "pending.changes.loadsheet.payload" should contain:
      """json
      { "before": 35.844, "after": 34.044 }
      """
    And the response body property "pending.changes.loadsheet.blockFuel" should contain:
      """json
      { "before": 51.655, "after": 51.655 }
      """
    And the response body property "pending.changes.route" should contain:
      """json
      null
      """
    And the response body property "pending.changes.alternates" should contain:
      """json
      null
      """
    When I send a "GET" request to "/api/v1/flight/7e2b8d5c-a6f3-4049-98b1-d4f9a2e35b67/events"
    Then the response status should be 200
    And the only entry of the response body list "" with "type" set to "flight.plan-revision-found" should contain:
      """json
      {
        "id": "3f8c2a6e-5d1b-4e9a-8c47-2b6d0e9f1a35",
        "scope": "system",
        "type": "flight.plan-revision-found",
        "payload": { "source": "simbrief", "release": 2, "revisionId": "5e2a9f71-3c8d-4e06-b1a4-7d9c2f5e8a13" },
        "actor": null,
        "createdAt": "2026-01-07T08:12:00.000Z"
      }
      """
