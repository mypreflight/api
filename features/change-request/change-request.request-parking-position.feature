Feature: Propose a change to a parking position

  Scenario: As a cabin crew I can propose ground power, the largest wingspan and coordinates for a parking position
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ad5a6ebd-dad8-4400-8bb4-b7cee3b00fa9/request-data-change" with body:
      """json
      {
        "gpu": "both",
        "maxWingspan": 65,
        "coordinates": {
          "latitude": 50.04716,
          "longitude": 8.57431
        }
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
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
          "gpu": "both",
          "maxWingspan": 65,
          "coordinates": {
            "latitude": 50.04716,
            "longitude": 8.57431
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
        "createdAt": "@date('within 1 minute from now')",
        "fields": [
          {
            "field": "gpu",
            "current": "no",
            "proposed": "both"
          },
          {
            "field": "maxWingspan",
            "current": null,
            "proposed": 65
          },
          {
            "field": "coordinates",
            "current": {
              "latitude": 50.0477467,
              "longitude": 8.5749297
            },
            "proposed": {
              "latitude": 50.04716,
              "longitude": 8.57431
            }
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
        "terminalId": "5e997211-2029-40d0-95d9-a16ca274a5e7",
        "name": "B 42",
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

  Scenario: As a cabin crew I can propose moving a parking position to another terminal of the same airport
    Given I am signed in as "Alan Doe"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "terminalId": "26106c8a-aaee-4b84-bb6c-b5af3389e22f"
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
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
        "createdAt": "@date('within 1 minute from now')",
        "fields": [
          {
            "field": "terminalId",
            "current": "e226ca1e-a580-4d45-a2c1-a3492887a495",
            "currentLabel": "T1FA",
            "proposed": "26106c8a-aaee-4b84-bb6c-b5af3389e22f",
            "proposedLabel": "T2"
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot propose a terminal of another airport
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "terminalId": "104014ec-110e-483d-9f3c-8f6909fe4823"
      }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Terminal with given id does not exist."
      }
      """

  Scenario: As a cabin crew I cannot propose a change to a parking position through another airport
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "gpu": "both"
      }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Parking position with given id does not exist."
      }
      """

  Scenario: As a cabin crew I cannot propose a change to a parking position of an airport that does not exist
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/0c9b7a3e-2f1d-4e8a-9b6c-5d4e3f2a1b0c/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "gpu": "both"
      }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Airport with given id does not exist."
      }
      """

  Scenario: As a cabin crew I cannot propose an invalid value or another airport
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "airportId": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "gpu": "lots"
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
          "airportId": ["property airportId should not exist"],
          "gpu": ["gpu must be one of the following values: no, bridge, standalone, both"]
        }
      }
      """

  Scenario: As a cabin crew I cannot propose empty ground power or terminal
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "gpu": null,
        "terminalId": null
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
          "gpu": ["gpu must be one of the following values: no, bridge, standalone, both"],
          "terminalId": ["terminalId must be a UUID"]
        }
      }
      """

  Scenario: As a cabin crew I can propose removing the noise sensitivity notes of a parking position
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/parking-position/16f06be2-a4b3-4105-ba52-9d6a1235818e/request-data-change" with body:
      """json
      {
        "noiseSensitivityText": null
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "resource": "parkingPosition",
        "targetId": "16f06be2-a4b3-4105-ba52-9d6a1235818e",
        "target": {
          "label": "05",
          "airport": {
            "id": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
            "icaoCode": "EDDW",
            "iataCode": "BRE",
            "name": "Bremen"
          }
        },
        "changes": {
          "noiseSensitivityText": null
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
        "createdAt": "@date('within 1 minute from now')",
        "fields": [
          {
            "field": "noiseSensitivityText",
            "current": "Bremen night ban: 22:00-06:00 LT. Exemptions for medical or state flights.",
            "proposed": null
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot propose a change that names no field
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {}
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "A change request must propose at least one field."
      }
      """

  Scenario: As a cabin crew I cannot propose values equal to the current ones
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "gpu": "no",
        "noiseSensitivityStartTime": null
      }
      """
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Every proposed value is equal to the value held now."
      }
      """

  Scenario: As an operations I cannot propose a change to a parking position
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "gpu": "both"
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

  Scenario: As an admin I cannot propose a change to a parking position
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "gpu": "both"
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

  Scenario: As an unauthorized user I cannot propose a change to a parking position
    When I send a "POST" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/parking-position/ae098e8f-b088-41a6-a566-880c7dd5e931/request-data-change" with body:
      """json
      {
        "gpu": "both"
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
