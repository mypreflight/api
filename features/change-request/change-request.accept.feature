Feature: Accept a change request

  Scenario: As an operations I can accept a change request, applying its name and city
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/18b07434-9994-451c-aa41-bb45b8386c65/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "18b07434-9994-451c-aa41-bb45b8386c65",
        "resource": "airport",
        "targetId": "c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29",
        "target": {
          "label": "Ireland West Airport Knock",
          "airport": {
            "id": "c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29",
            "icaoCode": "EIKN",
            "iataCode": "NOC",
            "name": "Ireland West Airport Knock"
          }
        },
        "changes": {
          "name": "Ireland West Airport Knock",
          "cityId": "5a2e8c17-9b64-4d3f-8e71-2c6a9f4b1d83"
        },
        "status": "accepted",
        "source": "crew",
        "requestedBy": {
          "id": "725f5df2-0c78-4fe8-89a2-52566c89cf7f",
          "name": "Alan Doe"
        },
        "decidedBy": {
          "id": "721ab705-8608-4386-86b4-2f391a3655a7",
          "name": "Alice Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-02T12:00:00.000Z",
        "fields": [
          {
            "field": "name",
            "current": "Ireland West Airport Knock",
            "proposed": "Ireland West Airport Knock"
          },
          {
            "field": "cityId",
            "current": "5a2e8c17-9b64-4d3f-8e71-2c6a9f4b1d83",
            "currentLabel": "Shannon",
            "proposed": "5a2e8c17-9b64-4d3f-8e71-2c6a9f4b1d83",
            "proposedLabel": "Shannon"
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "c39d6f52-84a1-4b73-9e6c-1f8a3d7b5e29",
        "icaoCode": "EIKN",
        "iataCode": "NOC",
        "city": {
          "id": "5a2e8c17-9b64-4d3f-8e71-2c6a9f4b1d83",
          "name": "Shannon"
        },
        "name": "Ireland West Airport Knock",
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
        "lastDataUpdate": "@date('within 1 minute from now')",
        "shape": "@coordinates"
      }
      """
    And I set database to initial state

  Scenario: As an operations I can accept a change request without changing the airport grade
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/c751e610-c091-4b05-ae1e-9b1ad86d6f61/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "c751e610-c091-4b05-ae1e-9b1ad86d6f61",
        "resource": "airport",
        "targetId": "93a9db1c-5047-489c-a018-178c3abd8a02",
        "target": {
          "label": "Paris Orly",
          "airport": {
            "id": "93a9db1c-5047-489c-a018-178c3abd8a02",
            "icaoCode": "LFPO",
            "iataCode": "ORY",
            "name": "Paris Orly"
          }
        },
        "changes": {
          "shape": [
            {
              "latitude": 48.7389,
              "longitude": 2.3355
            },
            {
              "latitude": 48.7389,
              "longitude": 2.4012
            },
            {
              "latitude": 48.7101,
              "longitude": 2.4012
            },
            {
              "latitude": 48.7101,
              "longitude": 2.3355
            }
          ]
        },
        "status": "accepted",
        "source": "crew",
        "requestedBy": {
          "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "name": "Rick Doe"
        },
        "decidedBy": {
          "id": "721ab705-8608-4386-86b4-2f391a3655a7",
          "name": "Alice Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-03T08:00:00.000Z",
        "fields": [
          {
            "field": "shape",
            "current": [
              {
                "latitude": 48.7389,
                "longitude": 2.3355
              },
              {
                "latitude": 48.7389,
                "longitude": 2.4012
              },
              {
                "latitude": 48.7101,
                "longitude": 2.4012
              },
              {
                "latitude": 48.7101,
                "longitude": 2.3355
              }
            ],
            "proposed": [
              {
                "latitude": 48.7389,
                "longitude": 2.3355
              },
              {
                "latitude": 48.7389,
                "longitude": 2.4012
              },
              {
                "latitude": 48.7101,
                "longitude": 2.4012
              },
              {
                "latitude": 48.7101,
                "longitude": 2.3355
              }
            ]
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/93a9db1c-5047-489c-a018-178c3abd8a02"
    Then the response status should be 200
    And the response body should contain:
      """json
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
        "lastDataUpdate": "@date('within 1 minute from now')",
        "shape": [
          {
            "latitude": 48.7389,
            "longitude": 2.3355
          },
          {
            "latitude": 48.7389,
            "longitude": 2.4012
          },
          {
            "latitude": 48.7101,
            "longitude": 2.4012
          },
          {
            "latitude": 48.7101,
            "longitude": 2.3355
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: As an operations I accept a change request over a later direct edit
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046" with body:
      """json
      {
        "name": "Chopin"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/user-data-change-request/acd93eae-b731-4794-9060-b7652bbc9905/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "acd93eae-b731-4794-9060-b7652bbc9905",
        "resource": "airport",
        "targetId": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "target": {
          "label": "Warsaw Chopin Airport",
          "airport": {
            "id": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
            "icaoCode": "EPWA",
            "iataCode": "WAW",
            "name": "Warsaw Chopin Airport"
          }
        },
        "changes": {
          "name": "Warsaw Chopin Airport",
          "location": {
            "latitude": 52.1657,
            "longitude": 20.9671
          }
        },
        "status": "accepted",
        "source": "crew",
        "requestedBy": {
          "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "name": "Rick Doe"
        },
        "decidedBy": {
          "id": "721ab705-8608-4386-86b4-2f391a3655a7",
          "name": "Alice Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-01T10:00:00.000Z",
        "fields": [
          {
            "field": "name",
            "current": "Warsaw Chopin Airport",
            "proposed": "Warsaw Chopin Airport"
          },
          {
            "field": "location",
            "current": {
              "latitude": 52.1657,
              "longitude": 20.9671
            },
            "proposed": {
              "latitude": 52.1657,
              "longitude": 20.9671
            }
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "icaoCode": "EPWA",
        "iataCode": "WAW",
        "city": {
          "id": "ec2d2121-804b-4f8f-a9d7-991ebd8465e8",
          "name": "Warsaw"
        },
        "name": "Warsaw Chopin Airport",
        "country": {
          "code": "PL",
          "name": "Poland"
        },
        "timezone": "Europe/Warsaw",
        "location": {
          "latitude": 52.1657,
          "longitude": 20.9671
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
        "lastDataUpdate": "@date('within 1 minute from now')",
        "shape": "@coordinates"
      }
      """
    And I set database to initial state

  Scenario: As an admin I can accept a change request to a flagship airport, which stays flagship
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046" with body:
      """json
      {
        "dataQuality": "flagship"
      }
      """
    Then the response status should be 200
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/user-data-change-request/6fb17bfe-1836-4aaa-b68c-ce72f5440871/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "6fb17bfe-1836-4aaa-b68c-ce72f5440871",
        "resource": "airport",
        "targetId": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "target": {
          "label": "Lotnisko Chopina",
          "airport": {
            "id": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
            "icaoCode": "EPWA",
            "iataCode": "WAW",
            "name": "Lotnisko Chopina"
          }
        },
        "changes": {
          "name": "Lotnisko Chopina"
        },
        "status": "accepted",
        "source": "crew",
        "requestedBy": {
          "id": "725f5df2-0c78-4fe8-89a2-52566c89cf7f",
          "name": "Alan Doe"
        },
        "decidedBy": {
          "id": "e181d983-3b69-4be2-864e-2a7596217ddf",
          "name": "John Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-02T09:00:00.000Z",
        "fields": [
          {
            "field": "name",
            "current": "Lotnisko Chopina",
            "proposed": "Lotnisko Chopina"
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "icaoCode": "EPWA",
        "iataCode": "WAW",
        "city": {
          "id": "ec2d2121-804b-4f8f-a9d7-991ebd8465e8",
          "name": "Warsaw"
        },
        "name": "Lotnisko Chopina",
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
        "lastDataUpdate": "@date('within 1 minute from now')",
        "shape": "@coordinates"
      }
      """
    And I set database to initial state

  Scenario: As an operations I can accept a parking position change request, applying its name and terminal
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/b0c0a3c7-c369-45ca-8306-8a434cfeac9c/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "b0c0a3c7-c369-45ca-8306-8a434cfeac9c",
        "resource": "parkingPosition",
        "targetId": "ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9",
        "target": {
          "label": "B42",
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
        "status": "accepted",
        "source": "crew",
        "requestedBy": {
          "id": "725f5df2-0c78-4fe8-89a2-52566c89cf7f",
          "name": "Alan Doe"
        },
        "decidedBy": {
          "id": "721ab705-8608-4386-86b4-2f391a3655a7",
          "name": "Alice Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-05T08:00:00.000Z",
        "fields": [
          {
            "field": "name",
            "current": "B42",
            "proposed": "B42"
          },
          {
            "field": "terminalId",
            "current": "26106c8a-aaee-4b84-bb6c-b5af3389e22f",
            "currentLabel": "T2",
            "proposed": "26106c8a-aaee-4b84-bb6c-b5af3389e22f",
            "proposedLabel": "T2"
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9",
        "airportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "terminalId": "26106c8a-aaee-4b84-bb6c-b5af3389e22f",
        "name": "B42",
        "bridge": "no",
        "stairs": "no",
        "deicing": "no",
        "deicingDescription": null,
        "gpu": "no",
        "pca": "no",
        "type": "straight-in",
        "spotType": "other",
        "assistance": "none",
        "location": "gate",
        "noiseSensitivity": "no",
        "noiseSensitivityText": null,
        "noiseSensitivityStartTime": null,
        "noiseSensitivityEndTime": null,
        "fuelingOptions": "none",
        "maxWingspan": null,
        "coordinates": {
          "latitude": 50.0477467,
          "longitude": 8.5749297
        }
      }
      """
    And I set database to initial state

  Scenario: As an operations I can accept a change request GSX proposed, applying its wingspan
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/b6f3506f-f99c-4060-ac25-690d9c330e3e/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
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
        "status": "accepted",
        "source": "gsx",
        "requestedBy": null,
        "decidedBy": {
          "id": "721ab705-8608-4386-86b4-2f391a3655a7",
          "name": "Alice Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-15T08:00:00.000Z",
        "fields": [
          {
            "field": "maxWingspan",
            "current": 36,
            "proposed": 36
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/77646d11-415c-4090-bc2b-e85cd1814b64"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "77646d11-415c-4090-bc2b-e85cd1814b64",
        "airportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "terminalId": "d7fd7a84-1589-4a4f-9072-a9773f66e2b5",
        "name": "445",
        "bridge": "no",
        "stairs": "with-bus-transport",
        "deicing": "no",
        "deicingDescription": null,
        "gpu": "standalone",
        "pca": "no",
        "type": "angled",
        "spotType": "passenger",
        "assistance": "marshaller",
        "location": "remote",
        "noiseSensitivity": "no",
        "noiseSensitivityText": null,
        "noiseSensitivityStartTime": null,
        "noiseSensitivityEndTime": null,
        "fuelingOptions": "truck",
        "maxWingspan": 36,
        "coordinates": {
          "latitude": 50.047,
          "longitude": 8.5735
        }
      }
      """
    And I set database to initial state

  Scenario: As an operations I can accept a gate change request, applying its parking position
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/a39dfa76-d9ed-4b1c-8767-767f5a27c634/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "a39dfa76-d9ed-4b1c-8767-767f5a27c634",
        "resource": "gate",
        "targetId": "4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2101",
        "target": {
          "label": "A10",
          "airport": {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "name": "Frankfurt Rhein/Main"
          }
        },
        "changes": {
          "parkingPositionId": "77646d11-415c-4090-bc2b-e85cd1814b64"
        },
        "status": "accepted",
        "source": "crew",
        "requestedBy": {
          "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "name": "Rick Doe"
        },
        "decidedBy": {
          "id": "721ab705-8608-4386-86b4-2f391a3655a7",
          "name": "Alice Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-08T08:00:00.000Z",
        "fields": [
          {
            "field": "parkingPositionId",
            "current": "77646d11-415c-4090-bc2b-e85cd1814b64",
            "currentLabel": "445",
            "proposed": "77646d11-415c-4090-bc2b-e85cd1814b64",
            "proposedLabel": "445"
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/gate/4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2101"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2101",
        "airportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "terminalId": "d7fd7a84-1589-4a4f-9072-a9773f66e2b5",
        "name": "A10",
        "category": "schengen",
        "parkingPositionId": "77646d11-415c-4090-bc2b-e85cd1814b64",
        "coordinates": {
          "latitude": 50.047131,
          "longitude": 8.574266
        }
      }
      """
    And I set database to initial state

  Scenario: As an operations I cannot accept a gate change request whose parking position was removed
    Given I am signed in as "operations"
    When I send a "DELETE" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/77646d11-415c-4090-bc2b-e85cd1814b64"
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/user-data-change-request/a39dfa76-d9ed-4b1c-8767-767f5a27c634/accept"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Parking position with given id does not exist."
      }
      """
    When I send a "GET" request to "/api/v1/user-data-change-request/a39dfa76-d9ed-4b1c-8767-767f5a27c634"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "a39dfa76-d9ed-4b1c-8767-767f5a27c634",
        "resource": "gate",
        "targetId": "4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2101",
        "target": {
          "label": "A10",
          "airport": {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "name": "Frankfurt Rhein/Main"
          }
        },
        "changes": {
          "parkingPositionId": "77646d11-415c-4090-bc2b-e85cd1814b64"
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
        "createdAt": "2026-09-08T08:00:00.000Z",
        "fields": [
          {
            "field": "parkingPositionId",
            "current": "ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9",
            "currentLabel": "B 42",
            "proposed": "77646d11-415c-4090-bc2b-e85cd1814b64",
            "proposedLabel": null
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/gate/4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2101"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2101",
        "airportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "terminalId": "d7fd7a84-1589-4a4f-9072-a9773f66e2b5",
        "name": "A10",
        "category": "schengen",
        "parkingPositionId": "ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9",
        "coordinates": {
          "latitude": 50.047131,
          "longitude": 8.574266
        }
      }
      """
    And I set database to initial state

  Scenario: As an operations I cannot accept a gate change request whose terminal was removed
    Given I am signed in as "operations"
    When I send a "DELETE" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/terminal/26106c8a-aaee-4b84-bb6c-b5af3389e22f"
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/user-data-change-request/68dbe9f1-fed8-4e71-b052-9911511afb5e/accept"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Terminal with given id does not exist."
      }
      """
    When I send a "GET" request to "/api/v1/user-data-change-request/68dbe9f1-fed8-4e71-b052-9911511afb5e"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "68dbe9f1-fed8-4e71-b052-9911511afb5e",
        "resource": "gate",
        "targetId": "4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2102",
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
        "createdAt": "2026-09-14T08:00:00.000Z",
        "fields": [
          {
            "field": "terminalId",
            "current": "e226ca1e-a580-4d45-a2c1-a3492887a495",
            "currentLabel": "T1FA",
            "proposed": "26106c8a-aaee-4b84-bb6c-b5af3389e22f",
            "proposedLabel": null
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/gate/4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2102"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "4c2d3df4-3b5a-4f3c-9a21-7f1e9cbd2102",
        "airportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "terminalId": "e226ca1e-a580-4d45-a2c1-a3492887a495",
        "name": "A11",
        "category": "international",
        "parkingPositionId": "ae098e8f-b088-41a6-a566-880c7dd5e931",
        "coordinates": {
          "latitude": 50.0487969,
          "longitude": 8.5694621
        }
      }
      """
    And I set database to initial state

  Scenario: As an admin I can accept a terminal change request, applying its taxi time
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/user-data-change-request/583fc05f-9aa1-465e-ac0e-96ad7f65d008/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "583fc05f-9aa1-465e-ac0e-96ad7f65d008",
        "resource": "terminal",
        "targetId": "104014ec-110e-483d-9f3c-8f6909fe4823",
        "target": {
          "label": "T1",
          "airport": {
            "id": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
            "icaoCode": "EPWA",
            "iataCode": "WAW",
            "name": "Warsaw Chopin"
          }
        },
        "changes": {
          "averageTaxiTime": 11
        },
        "status": "accepted",
        "source": "crew",
        "requestedBy": {
          "id": "725f5df2-0c78-4fe8-89a2-52566c89cf7f",
          "name": "Alan Doe"
        },
        "decidedBy": {
          "id": "e181d983-3b69-4be2-864e-2a7596217ddf",
          "name": "John Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-10T08:00:00.000Z",
        "fields": [
          {
            "field": "averageTaxiTime",
            "current": 11,
            "proposed": 11
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/terminal/104014ec-110e-483d-9f3c-8f6909fe4823"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "104014ec-110e-483d-9f3c-8f6909fe4823",
        "airportId": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "shortName": "T1",
        "fullName": "Terminal A - sectors A,B",
        "averageTaxiTime": 11,
        "operatorCodes": ["LOT", "BAW", "DLH"],
        "text": null,
        "shape": [
          { "latitude": 52.1708161, "longitude": 20.9713548 },
          { "latitude": 52.1708243, "longitude": 20.9713798 },
          { "latitude": 52.17051, "longitude": 20.971653 },
          { "latitude": 52.1703973, "longitude": 20.9717535 },
          { "latitude": 52.1703824, "longitude": 20.9717061 },
          { "latitude": 52.1703483, "longitude": 20.9716049 },
          { "latitude": 52.1703214, "longitude": 20.9712597 },
          { "latitude": 52.1703019, "longitude": 20.9712643 },
          { "latitude": 52.1702819, "longitude": 20.9712691 },
          { "latitude": 52.1702979, "longitude": 20.9715182 },
          { "latitude": 52.1702658, "longitude": 20.9715461 },
          { "latitude": 52.1703313, "longitude": 20.9717506 },
          { "latitude": 52.1703454, "longitude": 20.9717989 },
          { "latitude": 52.1703332, "longitude": 20.9718096 },
          { "latitude": 52.1699557, "longitude": 20.9721401 },
          { "latitude": 52.1699424, "longitude": 20.9720963 },
          { "latitude": 52.1699072, "longitude": 20.971989 },
          { "latitude": 52.1698838, "longitude": 20.9716432 },
          { "latitude": 52.1698634, "longitude": 20.9716469 },
          { "latitude": 52.1698425, "longitude": 20.9716507 },
          { "latitude": 52.1698593, "longitude": 20.9718982 },
          { "latitude": 52.1698242, "longitude": 20.9719289 },
          { "latitude": 52.1698917, "longitude": 20.9721408 },
          { "latitude": 52.1699048, "longitude": 20.9721846 },
          { "latitude": 52.169734, "longitude": 20.9723342 },
          { "latitude": 52.1698685, "longitude": 20.9727543 },
          { "latitude": 52.169883, "longitude": 20.9727981 },
          { "latitude": 52.1699681, "longitude": 20.9730553 },
          { "latitude": 52.1702552, "longitude": 20.9728077 },
          { "latitude": 52.1703293, "longitude": 20.972844 },
          { "latitude": 52.1703379, "longitude": 20.9728482 },
          { "latitude": 52.1708184, "longitude": 20.9730833 },
          { "latitude": 52.1709037, "longitude": 20.9731244 },
          { "latitude": 52.1709913, "longitude": 20.9731669 },
          { "latitude": 52.1710837, "longitude": 20.9732135 },
          { "latitude": 52.1711484, "longitude": 20.9732444 },
          { "latitude": 52.1712978, "longitude": 20.9733174 },
          { "latitude": 52.1718121, "longitude": 20.9728743 },
          { "latitude": 52.1712087, "longitude": 20.9710433 },
          { "latitude": 52.1708751, "longitude": 20.9713353 },
          { "latitude": 52.170867, "longitude": 20.9713104 },
          { "latitude": 52.170827, "longitude": 20.9711881 },
          { "latitude": 52.1708034, "longitude": 20.9708413 },
          { "latitude": 52.1707622, "longitude": 20.9708487 },
          { "latitude": 52.1707791, "longitude": 20.9710975 },
          { "latitude": 52.1707427, "longitude": 20.9711308 },
          { "latitude": 52.1708161, "longitude": 20.9713548 }
        ]
      }
      """
    And I set database to initial state

  Scenario: As an operations I can accept a runway change request, applying its lighting type
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/8326750a-99ad-413e-8d9f-01f3974f05ef/accept"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "8326750a-99ad-413e-8d9f-01f3974f05ef",
        "resource": "runway",
        "targetId": "32121288-2550-4b81-a558-9a7193ef6c97",
        "target": {
          "label": "07C",
          "airport": {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "name": "Frankfurt Rhein/Main"
          }
        },
        "changes": {
          "lightingType": "ALS"
        },
        "status": "accepted",
        "source": "crew",
        "requestedBy": {
          "id": "fcf6f4bc-290d-43a9-843c-409cd47e143d",
          "name": "Rick Doe"
        },
        "decidedBy": {
          "id": "721ab705-8608-4386-86b4-2f391a3655a7",
          "name": "Alice Doe"
        },
        "rejectionReason": null,
        "decidedAt": "@date('within 1 minute from now')",
        "createdAt": "2026-09-12T08:00:00.000Z",
        "fields": [
          {
            "field": "lightingType",
            "current": "ALS",
            "proposed": "ALS"
          }
        ]
      }
      """
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/runway/32121288-2550-4b81-a558-9a7193ef6c97"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "id": "32121288-2550-4b81-a558-9a7193ef6c97",
        "airportId": "f35c094a-bec5-4803-be32-bd80a14b441a",
        "designator": "07C",
        "length": 4000,
        "width": 60,
        "displace": null,
        "trueHeading": 70,
        "magneticHeading": 70,
        "elevation": 100,
        "surfaceType": "asphalt",
        "lightingType": "ALS",
        "coordinates": {
          "latitude": 50.0326125,
          "longitude": 8.5346331
        }
      }
      """
    And I set database to initial state

  Scenario: As an operations I cannot accept a change request that is already rejected
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/11fd5e75-3857-424e-ab48-310a29f0d7ce/accept"
    Then the response status should be 409
    And the response body should contain:
      """json
      {
        "statusCode": 409,
        "error": "Conflict",
        "message": "This change request has already been decided or withdrawn."
      }
      """

  Scenario: As an operations I cannot accept a withdrawn change request
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/683772a9-4b12-40d5-b7f4-33854fd93d3a/accept"
    Then the response status should be 409
    And the response body should contain:
      """json
      {
        "statusCode": 409,
        "error": "Conflict",
        "message": "This change request has already been decided or withdrawn."
      }
      """

  Scenario: As an operations I cannot accept a change request that does not exist
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/user-data-change-request/0c9b7a3e-2f1d-4e8a-9b6c-5d4e3f2a1b0c/accept"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Change request with given id does not exist."
      }
      """

  Scenario: As a cabin crew I cannot accept a change request
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/user-data-change-request/acd93eae-b731-4794-9060-b7652bbc9905/accept"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As an unauthorized user I cannot accept a change request
    When I send a "POST" request to "/api/v1/user-data-change-request/acd93eae-b731-4794-9060-b7652bbc9905/accept"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
