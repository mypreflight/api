Feature: List gates at an airport

  Scenario: As an admin I can list gates at an airport
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/airport/523b2d2f-9b60-405a-bd5a-90eed1b58e9a/gate"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "cecb1331-c65d-4fc0-bfd5-847a6847f119",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "A11",
          "category": "international",
          "parkingPositionId": "1d16ef6f-e168-45c7-b3f8-1842cacccb1d",
          "coordinates": "@coordinates"
        },
        {
          "id": "6bde305d-533d-4093-8cdb-864f62a105cc",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "A12",
          "category": "international",
          "parkingPositionId": "1d16ef6f-e168-45c7-b3f8-1842cacccb1d",
          "coordinates": "@coordinates"
        },
        {
          "id": "33023e18-0ee0-4e87-9384-c01a384908c7",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "A13",
          "category": "international",
          "parkingPositionId": "9ba2f702-7194-4d52-8de3-00c4c24d3ed4",
          "coordinates": "@coordinates"
        },
        {
          "id": "c2ef050f-9dfa-4c82-9d11-ef0564d25ad8",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "A14",
          "category": "international",
          "parkingPositionId": "9ba2f702-7194-4d52-8de3-00c4c24d3ed4",
          "coordinates": "@coordinates"
        },
        {
          "id": "02b7ecfc-a940-4674-8080-ca81755e8403",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "A15",
          "category": "international",
          "parkingPositionId": "684ff56d-0921-4ad4-a68e-1ccbe79e387d",
          "coordinates": "@coordinates"
        },
        {
          "id": "2556c7e0-fec5-4d06-a443-909625bea029",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "A16",
          "category": "international",
          "parkingPositionId": "684ff56d-0921-4ad4-a68e-1ccbe79e387d",
          "coordinates": "@coordinates"
        },
        {
          "id": "2ba37a7a-690b-43ed-9278-dad5f5603f09",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "D15",
          "category": "international",
          "parkingPositionId": "2cdd5e9b-4405-4cf0-bc25-c2319ff267c7",
          "coordinates": "@coordinates"
        },
        {
          "id": "d32e550d-2022-4fb7-8e07-66c83e91c111",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "D16",
          "category": "international",
          "parkingPositionId": "738e45a0-8110-432b-814b-439601399b08",
          "coordinates": "@coordinates"
        },
        {
          "id": "9ad24474-2a24-4522-92d8-e594038a11fb",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "D21",
          "category": "international",
          "parkingPositionId": "f4cc8a79-cd18-464e-b952-51bb80d72136",
          "coordinates": "@coordinates"
        },
        {
          "id": "6f652923-de3b-4fe0-8e98-fc32b8eeefb9",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "D23",
          "category": "international",
          "parkingPositionId": "f4cc8a79-cd18-464e-b952-51bb80d72136",
          "coordinates": "@coordinates"
        },
        {
          "id": "f64df215-396a-425b-afc9-b91f5923707b",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "D32",
          "category": "international",
          "parkingPositionId": "fe8d6f95-26b0-405e-9bd4-1a938ae67c51",
          "coordinates": "@coordinates"
        },
        {
          "id": "927ecfd3-73ca-48b2-95dd-293accd4fb02",
          "airportId": "523b2d2f-9b60-405a-bd5a-90eed1b58e9a",
          "terminalId": "980e4710-102f-49ab-bf57-6033db73351e",
          "name": "D35",
          "category": "international",
          "parkingPositionId": "738e45a0-8110-432b-814b-439601399b08",
          "coordinates": "@coordinates"
        }
      ]
      """

  Scenario: As operations I can list gates
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/gate"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "83456027-c380-4d53-953d-288a022efe2d",
          "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "terminalId": "2b70a9cc-5c9e-4239-90d6-de30e60e2b27",
          "name": "5",
          "category": "schengen",
          "parkingPositionId": "16f06be2-a4b3-4105-ba52-9d6a1235818e",
          "coordinates": "@coordinates"
        }
      ]
      """

  Scenario: As a cabin crew I can list gates
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/gate"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "83456027-c380-4d53-953d-288a022efe2d",
          "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "terminalId": "2b70a9cc-5c9e-4239-90d6-de30e60e2b27",
          "name": "5",
          "category": "schengen",
          "parkingPositionId": "16f06be2-a4b3-4105-ba52-9d6a1235818e",
          "coordinates": "@coordinates"
        }
      ]
      """

  Scenario: As a cabin crew I cannot list gates of non-existing airport
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/b19547a8-393d-46d3-8fae-aef51e8c860d/gate"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Airport with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As an unauthorized user I can list gates
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/gate"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "83456027-c380-4d53-953d-288a022efe2d",
          "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "terminalId": "2b70a9cc-5c9e-4239-90d6-de30e60e2b27",
          "name": "5",
          "category": "schengen",
          "parkingPositionId": "16f06be2-a4b3-4105-ba52-9d6a1235818e",
          "coordinates": "@coordinates"
        }
      ]
      """
