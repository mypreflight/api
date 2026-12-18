Feature: Get the postcards I have collected

  Scenario: As a cabin crew I see the postcards I have earned and how many exist
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/postcard"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "postcards": [
          {
            "id": "6b1b8e82-b9fb-4501-8716-b039c22e5c08",
            "city": {
              "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
              "name": "Philadelphia"
            },
            "country": {
              "code": "US",
              "name": "United States of America"
            },
            "imageUrl": "http://functions-mock:1089/mypreflight-files/postcards/f57fbaa1-4332-4dba-9d10-931cc053111f.png",
            "width": 1152,
            "height": 1536,
            "status": "ready",
            "awardedAt": "2026-01-01T14:31:00.000Z",
            "seenAt": null,
            "visits": 7,
            "firstLanding": {
              "landedAt": "2026-01-01T14:31:00.000Z",
              "airport": {
                "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
                "icaoCode": "KPHL",
                "name": "Philadelphia Intl",
                "timezone": "America/New_York"
              },
              "flight": {
                "id": "23da8bc9-a21b-4678-b2e9-1151d3bd15ab",
                "flightNumber": "AA4905"
              }
            },
            "landings": [
              {
                "landedAt": "2026-01-01T14:31:00.000Z",
                "airport": {
                  "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
                  "icaoCode": "KPHL",
                  "name": "Philadelphia Intl",
                  "timezone": "America/New_York"
                },
                "flight": {
                  "id": "23da8bc9-a21b-4678-b2e9-1151d3bd15ab",
                  "flightNumber": "AA4905"
                }
              },
              {
                "landedAt": "2026-01-01T14:41:00.000Z",
                "airport": {
                  "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
                  "icaoCode": "KPHL",
                  "name": "Philadelphia Intl",
                  "timezone": "America/New_York"
                },
                "flight": {
                  "id": "17d2f703-957d-4ad1-a620-3c187a70c26a",
                  "flightNumber": "AA4914"
                }
              },
              {
                "landedAt": "2026-01-01T14:41:00.000Z",
                "airport": {
                  "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
                  "icaoCode": "KPHL",
                  "name": "Philadelphia Intl",
                  "timezone": "America/New_York"
                },
                "flight": {
                  "id": "38644393-deee-434d-bfd1-7242abdbc4e1",
                  "flightNumber": "AA4916"
                }
              },
              {
                "landedAt": "2026-01-01T14:41:00.000Z",
                "airport": {
                  "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
                  "icaoCode": "KPHL",
                  "name": "Philadelphia Intl",
                  "timezone": "America/New_York"
                },
                "flight": {
                  "id": "5aada8ba-60c1-4e93-bcee-b59a7c555fdd",
                  "flightNumber": "AA4915"
                }
              },
              {
                "landedAt": "2026-01-01T14:41:00.000Z",
                "airport": {
                  "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
                  "icaoCode": "KPHL",
                  "name": "Philadelphia Intl",
                  "timezone": "America/New_York"
                },
                "flight": {
                  "id": "5f2c6e3d-9b4a-4d18-8e72-1a3c9f5b8d04",
                  "flightNumber": "AA4918"
                }
              },
              {
                "landedAt": "2026-01-01T14:41:00.000Z",
                "airport": {
                  "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
                  "icaoCode": "KPHL",
                  "name": "Philadelphia Intl",
                  "timezone": "America/New_York"
                },
                "flight": {
                  "id": "7d8a3c91-5e62-4b41-9c08-2f6b1d7e3a45",
                  "flightNumber": "AA4919"
                }
              },
              {
                "landedAt": "2026-01-01T14:41:00.000Z",
                "airport": {
                  "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
                  "icaoCode": "KPHL",
                  "name": "Philadelphia Intl",
                  "timezone": "America/New_York"
                },
                "flight": {
                  "id": "d085c107-308d-48e6-9c93-beca6552a8a3",
                  "flightNumber": "AA4917"
                }
              }
            ]
          },
          {
            "id": "ede93ece-e158-44d9-9f5b-4bd295b605ec",
            "city": {
              "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
              "name": "New York"
            },
            "country": {
              "code": "US",
              "name": "United States of America"
            },
            "imageUrl": "http://functions-mock:1089/mypreflight-files/postcards/aa25fe19-3d1b-48c7-919d-a0eab5eba254.png",
            "width": 1152,
            "height": 1536,
            "status": "ready",
            "awardedAt": "2026-01-02T02:45:00.000Z",
            "seenAt": null,
            "visits": 1,
            "firstLanding": {
              "landedAt": "2026-01-02T02:45:00.000Z",
              "airport": {
                "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
                "icaoCode": "KJFK",
                "name": "New York JFK",
                "timezone": "America/New_York"
              },
              "flight": {
                "id": "48760636-9520-4863-b32f-f3618556feb7",
                "flightNumber": "LH40"
              }
            },
            "landings": [
              {
                "landedAt": "2026-01-02T02:45:00.000Z",
                "airport": {
                  "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
                  "icaoCode": "KJFK",
                  "name": "New York JFK",
                  "timezone": "America/New_York"
                },
                "flight": {
                  "id": "48760636-9520-4863-b32f-f3618556feb7",
                  "flightNumber": "LH40"
                }
              }
            ]
          },
          {
            "id": "057741fa-357e-462e-a5c6-0d4e6091c685",
            "city": {
              "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
              "name": "Frankfurt"
            },
            "country": {
              "code": "DE",
              "name": "Germany"
            },
            "imageUrl": "http://functions-mock:1089/mypreflight-files/postcards/dd8cd3b6-38bd-49b7-87f4-e03d8ec05147.png",
            "width": 1152,
            "height": 1536,
            "status": "ready",
            "awardedAt": "2026-01-03T11:45:00.000Z",
            "seenAt": null,
            "visits": 1,
            "firstLanding": {
              "landedAt": "2026-01-03T11:45:00.000Z",
              "airport": {
                "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
                "icaoCode": "EDDF",
                "name": "Frankfurt Rhein/Main",
                "timezone": "Europe/Berlin"
              },
              "flight": {
                "id": "d4a25ef2-39cf-484c-af00-a548999e8699",
                "flightNumber": "LH43"
              }
            },
            "landings": [
              {
                "landedAt": "2026-01-03T11:45:00.000Z",
                "airport": {
                  "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
                  "icaoCode": "EDDF",
                  "name": "Frankfurt Rhein/Main",
                  "timezone": "Europe/Berlin"
                },
                "flight": {
                  "id": "d4a25ef2-39cf-484c-af00-a548999e8699",
                  "flightNumber": "LH43"
                }
              }
            ]
          }
        ],
        "total": 13
      }
      """

  Scenario: As an admin who has never flown I hold no postcard but still see how many exist
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/user/me/postcard"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "postcards": [],
        "total": 13
      }
      """

  Scenario: As operations who has never flown I hold no postcard
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/user/me/postcard"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "postcards": [],
        "total": 13
      }
      """

  Scenario: As an unauthorized user I cannot see a collection
    When I send a "GET" request to "/api/v1/user/me/postcard"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
