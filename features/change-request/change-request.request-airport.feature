Feature: Propose a change to an airport

  Scenario: As a cabin crew I can propose a new timezone and location for an airport
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "timezone": "Europe/Berlin",
        "location": {
          "latitude": 52.1672,
          "longitude": 20.9679
        }
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "resource": "airport",
        "targetId": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "target": {
          "label": "Warsaw Chopin",
          "airport": {
            "id": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
            "icaoCode": "EPWA",
            "iataCode": "WAW",
            "name": "Warsaw Chopin"
          }
        },
        "changes": {
          "timezone": "Europe/Berlin",
          "location": {
            "latitude": 52.1672,
            "longitude": 20.9679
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
            "field": "timezone",
            "current": "Europe/Warsaw",
            "proposed": "Europe/Berlin"
          },
          {
            "field": "location",
            "current": {
              "latitude": 52.16575,
              "longitude": 20.967123
            },
            "proposed": {
              "latitude": 52.1672,
              "longitude": 20.9679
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
        "awaitsOsmUpdate": false,
        "osmUpdateFailure": null,
        "shape": "@coordinates"
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I can propose moving an airport to another existing city
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/request-data-change" with body:
      """json
      {
        "cityId": "6ef8953e-7c45-417a-b850-7e3c53de54cd"
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "resource": "airport",
        "targetId": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
        "target": {
          "label": "Philadelphia Intl",
          "airport": {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "icaoCode": "KPHL",
            "iataCode": "PHL",
            "name": "Philadelphia Intl"
          }
        },
        "changes": {
          "cityId": "6ef8953e-7c45-417a-b850-7e3c53de54cd"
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
            "field": "cityId",
            "current": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
            "currentLabel": "Philadelphia",
            "proposed": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
            "proposedLabel": "New York"
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I can propose a change to an airport that already has pending proposals
    Given I am signed in as "Alan Doe"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "continent": "asia"
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "resource": "airport",
        "targetId": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
        "target": {
          "label": "Warsaw Chopin",
          "airport": {
            "id": "616cbdd7-ccfc-4687-8cf6-1e7236435046",
            "icaoCode": "EPWA",
            "iataCode": "WAW",
            "name": "Warsaw Chopin"
          }
        },
        "changes": {
          "continent": "asia"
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
            "field": "continent",
            "current": "europe",
            "proposed": "asia"
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot propose a change that names no field
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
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

  Scenario: As a cabin crew I cannot propose invalid values
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "country": "XX",
        "location": {
          "latitude": 95,
          "longitude": 20.97
        }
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
          "country": ["country must be a known ISO 3166-1 alpha-2 country code"],
          "location.latitude": ["latitude must not be greater than 90"]
        }
      }
      """

  Scenario: As a cabin crew I cannot propose an empty name, city or location
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "name": null,
        "cityId": null,
        "location": null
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
          "name": ["name should not be empty", "name must be a string"],
          "cityId": ["cityId must be a UUID"],
          "location": ["location should not be empty", "nested property location must be either object or array"]
        }
      }
      """

  Scenario: As a cabin crew I can propose removing an airport shape
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/8b47e2d1-3f96-4c58-b0a7-6d2e9f1c4a83/request-data-change" with body:
      """json
      {
        "shape": null
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "id": "@uuid",
        "resource": "airport",
        "targetId": "8b47e2d1-3f96-4c58-b0a7-6d2e9f1c4a83",
        "target": {
          "label": "Gander Intl",
          "airport": {
            "id": "8b47e2d1-3f96-4c58-b0a7-6d2e9f1c4a83",
            "icaoCode": "CYQX",
            "iataCode": "YQX",
            "name": "Gander Intl"
          }
        },
        "changes": {
          "shape": null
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
            "field": "shape",
            "current": [
              { "latitude": 48.955165, "longitude": -54.586204 },
              { "latitude": 48.954039, "longitude": -54.58097 },
              { "latitude": 48.953959, "longitude": -54.578232 },
              { "latitude": 48.952953, "longitude": -54.575145 },
              { "latitude": 48.9522, "longitude": -54.571709 },
              { "latitude": 48.952254, "longitude": -54.566964 },
              { "latitude": 48.952078, "longitude": -54.564723 },
              { "latitude": 48.950749, "longitude": -54.560869 },
              { "latitude": 48.950258, "longitude": -54.557827 },
              { "latitude": 48.946096, "longitude": -54.546406 },
              { "latitude": 48.945346, "longitude": -54.546218 },
              { "latitude": 48.94399, "longitude": -54.546933 },
              { "latitude": 48.943542, "longitude": -54.547644 },
              { "latitude": 48.943463, "longitude": -54.548404 },
              { "latitude": 48.944167, "longitude": -54.551896 },
              { "latitude": 48.944096, "longitude": -54.552506 },
              { "latitude": 48.943552, "longitude": -54.55349 },
              { "latitude": 48.937686, "longitude": -54.554161 },
              { "latitude": 48.936625, "longitude": -54.554738 },
              { "latitude": 48.936087, "longitude": -54.555443 },
              { "latitude": 48.935047, "longitude": -54.558271 },
              { "latitude": 48.934791, "longitude": -54.558519 },
              { "latitude": 48.916561, "longitude": -54.563986 },
              { "latitude": 48.919502, "longitude": -54.570861 },
              { "latitude": 48.921576, "longitude": -54.574953 },
              { "latitude": 48.92259, "longitude": -54.575981 },
              { "latitude": 48.926689, "longitude": -54.578641 },
              { "latitude": 48.927925, "longitude": -54.579833 },
              { "latitude": 48.935259, "longitude": -54.591636 },
              { "latitude": 48.937805, "longitude": -54.584459 },
              { "latitude": 48.941696, "longitude": -54.582297 },
              { "latitude": 48.942899, "longitude": -54.578399 },
              { "latitude": 48.941929, "longitude": -54.577401 },
              { "latitude": 48.94282, "longitude": -54.573897 },
              { "latitude": 48.944035, "longitude": -54.57464 },
              { "latitude": 48.944108, "longitude": -54.57555 },
              { "latitude": 48.945081, "longitude": -54.577669 },
              { "latitude": 48.945312, "longitude": -54.58074 },
              { "latitude": 48.946442, "longitude": -54.58016 },
              { "latitude": 48.946891, "longitude": -54.582027 },
              { "latitude": 48.949829, "longitude": -54.589998 },
              { "latitude": 48.954818, "longitude": -54.587544 },
              { "latitude": 48.955106, "longitude": -54.586601 }
            ],
            "proposed": null
          }
        ]
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot propose fields that are not open to proposals
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "dataQuality": "flagship"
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
          "dataQuality": ["property dataQuality should not exist"]
        }
      }
      """

  Scenario: As a cabin crew I cannot propose a change to an airport that does not exist
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/0c9b7a3e-2f1d-4e8a-9b6c-5d4e3f2a1b0c/request-data-change" with body:
      """json
      {
        "name": "Nowhere"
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

  Scenario: As a cabin crew I cannot propose moving an airport to a city that does not exist
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "cityId": "0c9b7a3e-2f1d-4e8a-9b6c-5d4e3f2a1b0c"
      }
      """
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "City with given id does not exist."
      }
      """

  Scenario: As a cabin crew I cannot propose values equal to the current ones
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "name": "Warsaw Chopin",
        "timezone": "Europe/Warsaw"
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

  Scenario: As an operations I cannot propose a change to an airport
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "name": "Warsaw Chopin Airport"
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

  Scenario: As an admin I cannot propose a change to an airport
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "name": "Warsaw Chopin Airport"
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

  Scenario: As an unauthorized user I cannot propose a change to an airport
    When I send a "POST" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/request-data-change" with body:
      """json
      {
        "name": "Warsaw Chopin Airport"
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
