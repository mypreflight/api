Feature: List the public flights that came on block last

  Scenario: As a visitor I see the public flights that came on block last, latest first
    # LH404, LH43 and LH40 came on block later but are link-only; the flights
    # still in the air or at the gate haven't come on block
    Given I am signed out
    When I send a "GET" request to "/api/v1/live-flight/recent"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "17d2f703-957d-4ad1-a620-3c187a70c26a",
          "flightNumber": "AA4914",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "5aada8ba-60c1-4e93-bcee-b59a7c555fdd",
          "flightNumber": "AA4915",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "38644393-deee-434d-bfd1-7242abdbc4e1",
          "flightNumber": "AA4916",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "d085c107-308d-48e6-9c93-beca6552a8a3",
          "flightNumber": "AA4917",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "5f2c6e3d-9b4a-4d18-8e72-1a3c9f5b8d04",
          "flightNumber": "AA4918",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "7d8a3c91-5e62-4b41-9c08-2f6b1d7e3a45",
          "flightNumber": "AA4919",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "23da8bc9-a21b-4678-b2e9-1151d3bd15ab",
          "flightNumber": "AA4905",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:31:00.000Z"
        }
      ]
      """

  Scenario: A flight leaves the list as soon as it stops being public
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/flight/17d2f703-957d-4ad1-a620-3c187a70c26a/tracking" with body:
      """json
      {
        "tracking": "private"
      }
      """
    Then the response status should be 204
    When I send a "PATCH" request to "/api/v1/flight/23da8bc9-a21b-4678-b2e9-1151d3bd15ab/tracking" with body:
      """json
      {
        "tracking": "disabled"
      }
      """
    Then the response status should be 204
    Given I am signed out
    When I send a "GET" request to "/api/v1/live-flight/recent"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "5aada8ba-60c1-4e93-bcee-b59a7c555fdd",
          "flightNumber": "AA4915",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "38644393-deee-434d-bfd1-7242abdbc4e1",
          "flightNumber": "AA4916",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "d085c107-308d-48e6-9c93-beca6552a8a3",
          "flightNumber": "AA4917",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "5f2c6e3d-9b4a-4d18-8e72-1a3c9f5b8d04",
          "flightNumber": "AA4918",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        },
        {
          "id": "7d8a3c91-5e62-4b41-9c08-2f6b1d7e3a45",
          "flightNumber": "AA4919",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines"
          },
          "departure": "KBOS",
          "destination": "KPHL",
          "diversion": null,
          "onBlockTime": "2026-01-01T14:41:00.000Z"
        }
      ]
      """
    And I set database to initial state
