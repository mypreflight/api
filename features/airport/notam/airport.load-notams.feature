Feature: Load airport NOTAMs from the FAA

  Scenario: As operations I can load the NOTAMs of an airport from the FAA
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/notam/load"
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/closure?at=2026-12-24T12:00:00.000Z"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "at": "2026-12-24T12:00:00.000Z",
        "checkedAt": "@date('in the past')",
        "closures": [
          {
            "facility": "runway",
            "name": "15L",
            "extent": "whole",
            "from": null,
            "to": null,
            "isLimited": false,
            "maxWingspan": null,
            "text": "RWY 15L/33R CLSD EXC TAX 30MIN PPR 617-561-1919",
            "notamId": "A5465/26",
            "isClosed": true,
            "validFrom": "2026-12-20T10:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": null
          },
          {
            "facility": "runway",
            "name": "33R",
            "extent": "whole",
            "from": null,
            "to": null,
            "isLimited": false,
            "maxWingspan": null,
            "text": "RWY 15L/33R CLSD EXC TAX 30MIN PPR 617-561-1919",
            "notamId": "A5465/26",
            "isClosed": true,
            "validFrom": "2026-12-20T10:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": null
          },
          {
            "facility": "taxiway",
            "name": "N",
            "extent": "between",
            "from": "22R",
            "to": "15L",
            "isLimited": false,
            "maxWingspan": null,
            "text": "TWY 'N' BTN RWY 22R AND RWY 15L CLSD",
            "notamId": "A5471/26",
            "isClosed": false,
            "validFrom": "2026-12-20T10:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": "DAILY 0300-1100"
          }
        ],
        "unreadNotamIds": []
      }
      """
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/notam"
    Then the response status should be 200
    And the response body list "" should have 3 entries
    And I set database to initial state

  Scenario: The stored NOTAMs stay when the FAA cannot be read
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/notam/load"
    Then the response status should be 502
    And the response body should contain:
      """json
      {
        "statusCode": 502,
        "error": "Bad Gateway",
        "message": "The FAA NOTAM service is unavailable."
      }
      """
    When I send a "GET" request to "/api/v1/airport/e764251b-bb25-4e8b-8cc7-11b0397b4554/notam"
    Then the response status should be 200
    And the response body list "" should have 1 entries
    And I set database to initial state

  Scenario: As a cabin crew I cannot load NOTAMs from the FAA
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/notam/load"
    Then the response status should be 403

  Scenario: As an unauthorized user I cannot load NOTAMs from the FAA
    When I send a "POST" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/notam/load"
    Then the response status should be 401

  Scenario: NOTAMs of a non existing airport cannot be loaded
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/airport/11111111-1111-4111-8111-111111111111/notam/load"
    Then the response status should be 404
