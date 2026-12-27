Feature: List airport closures

  Scenario Outline: As <role> I can read what is closed at an airport at a given time
    Given I am signed in as "<user>"
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/closure?at=2026-12-24T12:00:00.000Z"
    Then the response status should be 200

    Examples:
      | role                | user       |
      | an admin            | admin      |
      | operations          | operations |
      | a cabin crew member | cabin crew |

  Scenario: As an unauthorized user I cannot read what is closed at an airport
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/closure"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

  Scenario: MyPreflight Maps can read what is closed at an airport
    Given I am signed in to MyPreflight Maps as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/closure"
    Then the response status should be 200

  Scenario: The Transponder cannot read what is closed at an airport
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/closure"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "This action is not available to the Transponder.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: What NOTAMs close at an airport is read from their text
    Given I am signed in as "admin"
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
            "name": "04L",
            "extent": "whole",
            "from": null,
            "to": null,
            "isLimited": false,
            "maxWingspan": null,
            "notamId": "A5501/26",
            "text": "RWY 04L/22R CLSD",
            "isClosed": true,
            "validFrom": "2026-07-01T09:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": null
          },
          {
            "facility": "runway",
            "name": "22R",
            "extent": "whole",
            "from": null,
            "to": null,
            "isLimited": false,
            "maxWingspan": null,
            "notamId": "A5501/26",
            "text": "RWY 04L/22R CLSD",
            "isClosed": true,
            "validFrom": "2026-07-01T09:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": null
          },
          {
            "facility": "taxiway",
            "name": "P",
            "extent": "between",
            "from": "E",
            "to": "22L",
            "isLimited": false,
            "maxWingspan": null,
            "notamId": "A5502/26",
            "text": "TWY P BTN TWY E AND RWY 22L CLSD",
            "isClosed": true,
            "validFrom": "2026-07-01T09:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": null
          },
          {
            "facility": "taxiway",
            "name": "D",
            "extent": "between",
            "from": "22L",
            "to": "C",
            "isLimited": false,
            "maxWingspan": null,
            "notamId": "A5503/26",
            "text": "TWY D BTN RWY 22L AND TWY C CLSD",
            "isClosed": true,
            "validFrom": "2026-07-01T09:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": null
          },
          {
            "facility": "taxiway",
            "name": "T",
            "extent": "whole",
            "from": null,
            "to": null,
            "isLimited": false,
            "maxWingspan": null,
            "notamId": "A5504/26",
            "text": "TWY T CLSD",
            "isClosed": false,
            "validFrom": "2026-07-01T09:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": "DAILY 2200-0330"
          },
          {
            "facility": "taxiway",
            "name": "M",
            "extent": "whole",
            "from": null,
            "to": null,
            "isLimited": true,
            "maxWingspan": 36,
            "text": "TWY M CLSD TO ACFT WINGSPAN MORE THAN 118FT",
            "notamId": "A5505/26",
            "isClosed": true,
            "validFrom": "2026-07-01T09:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": false,
            "schedule": null
          },
          {
            "facility": "taxiway",
            "name": "Q",
            "extent": "whole",
            "from": null,
            "to": null,
            "isLimited": false,
            "maxWingspan": null,
            "text": "TWY Q CLSD",
            "notamId": "A5506/26",
            "isClosed": null,
            "validFrom": "2026-07-01T09:00:00.000Z",
            "validTo": "2099-03-31T21:00:00.000Z",
            "isEndEstimated": true,
            "schedule": "LAST FULL WEEK OF THE MONTH"
          }
        ],
        "unreadNotamIds": ["A5507/26"]
      }
      """

  Scenario: A closure with nightly hours is closed at night
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/closure?at=2026-12-24T23:00:00.000Z"
    Then the response status should be 200
    And the only entry of the response body list "closures" with "notamId" set to "A5504/26" should contain:
      """json
      {
        "facility": "taxiway",
        "name": "T",
        "extent": "whole",
        "from": null,
        "to": null,
        "isLimited": false,
        "maxWingspan": null,
        "notamId": "A5504/26",
        "text": "TWY T CLSD",
        "isClosed": true,
        "validFrom": "2026-07-01T09:00:00.000Z",
        "validTo": "2099-03-31T21:00:00.000Z",
        "isEndEstimated": false,
        "schedule": "DAILY 2200-0330"
      }
      """

  Scenario: Closures at an airport that is not followed at the FAA come from SimBrief
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/closure?at=2026-12-24T12:00:00.000Z"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "at": "2026-12-24T12:00:00.000Z",
        "checkedAt": null,
        "closures": "@any",
        "unreadNotamIds": []
      }
      """

  Scenario: Closures cannot be read at a malformed time
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/airport/c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3/closure?at=tonight"
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "statusCode": 400,
        "error": "Bad Request",
        "message": "Request validation failed.",
        "violations": { "at": ["at must be a valid ISO 8601 date string"] }
      }
      """

  Scenario: Closures of a non existing airport cannot be read
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/airport/11111111-1111-4111-8111-111111111111/closure"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "statusCode": 404,
        "error": "Not Found",
        "message": "Airport with given id does not exist."
      }
      """
