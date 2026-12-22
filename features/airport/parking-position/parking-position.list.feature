Feature: List parking positions at an airport

  Scenario: As an admin I can list parking positions at an airport
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/airport/6cf1fcd8-d072-46b5-8132-bd885b43dd97/parking-position"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "a52b0481-dcdd-4902-8856-1f78c44240d8",
          "airportId": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
          "terminalId": "86978c4b-138c-48cf-bd01-cb2e748f587c",
          "name": "1",
          "bridge": "no",
          "stairs": "no",
          "deicing": "no",
          "deicingDescription": null,
          "gpu": "no",
          "pca": "no",
          "type": "straight-in",
          "spotType": "other",
          "assistance": "none",
          "location": "remote",
          "noiseSensitivity": "no",
          "noiseSensitivityText": null,
          "noiseSensitivityStartTime": null,
          "noiseSensitivityEndTime": null,
          "fuelingOptions": "none",
          "maxWingspan": null,
          "coordinates": "@coordinates"
        },
        {
          "id": "329f0e1c-383b-471f-8da3-fb4b8004df7e",
          "airportId": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
          "terminalId": "86978c4b-138c-48cf-bd01-cb2e748f587c",
          "name": "2",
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
          "coordinates": "@coordinates"
        },
        {
          "id": "f21a5fa3-b002-49c6-82fc-298d2d875fce",
          "airportId": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
          "terminalId": "86978c4b-138c-48cf-bd01-cb2e748f587c",
          "name": "3",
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
          "coordinates": "@coordinates"
        },
        {
          "id": "20adf160-8b7e-4cb7-9afe-30335ead688f",
          "airportId": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
          "terminalId": "86978c4b-138c-48cf-bd01-cb2e748f587c",
          "name": "4",
          "bridge": "no",
          "stairs": "no",
          "deicing": "no",
          "deicingDescription": null,
          "gpu": "no",
          "pca": "no",
          "type": "straight-in",
          "spotType": "other",
          "assistance": "none",
          "location": "remote",
          "noiseSensitivity": "no",
          "noiseSensitivityText": null,
          "noiseSensitivityStartTime": null,
          "noiseSensitivityEndTime": null,
          "fuelingOptions": "none",
          "maxWingspan": null,
          "coordinates": "@coordinates"
        },
        {
          "id": "db7c4e6a-2d15-4613-9f70-1cb7c6316a9d",
          "airportId": "6cf1fcd8-d072-46b5-8132-bd885b43dd97",
          "terminalId": "86978c4b-138c-48cf-bd01-cb2e748f587c",
          "name": "5",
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
          "coordinates": "@coordinates"
        }
      ]
      """

  Scenario: As operations I can list parking positions
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/parking-position"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "16f06be2-a4b3-4105-ba52-9d6a1235818e",
          "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "terminalId": "2b70a9cc-5c9e-4239-90d6-de30e60e2b27",
          "name": "05",
          "bridge": "yes",
          "stairs": "no",
          "deicing": "possible",
          "deicingDescription": null,
          "gpu": "bridge",
          "pca": "bridge",
          "type": "straight-in",
          "spotType": "passenger",
          "assistance": "vdgs",
          "location": "gate",
          "noiseSensitivity": "yes",
          "noiseSensitivityText": "Bremen night ban: 22:00-06:00 LT. Exemptions for medical or state flights.",
          "noiseSensitivityStartTime": "22:00",
          "noiseSensitivityEndTime": "06:00",
          "fuelingOptions": "truck",
          "maxWingspan": null,
          "coordinates": "@coordinates"
        }
      ]
      """

  Scenario: As a cabin crew I can list parking positions
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/parking-position"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "16f06be2-a4b3-4105-ba52-9d6a1235818e",
          "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "terminalId": "2b70a9cc-5c9e-4239-90d6-de30e60e2b27",
          "name": "05",
          "bridge": "yes",
          "stairs": "no",
          "deicing": "possible",
          "deicingDescription": null,
          "gpu": "bridge",
          "pca": "bridge",
          "type": "straight-in",
          "spotType": "passenger",
          "assistance": "vdgs",
          "location": "gate",
          "noiseSensitivity": "yes",
          "noiseSensitivityText": "Bremen night ban: 22:00-06:00 LT. Exemptions for medical or state flights.",
          "noiseSensitivityStartTime": "22:00",
          "noiseSensitivityEndTime": "06:00",
          "fuelingOptions": "truck",
          "maxWingspan": null,
          "coordinates": "@coordinates"
        }
      ]
      """

  Scenario: As a cabin crew I cannot list parking positions of non-existing airport
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/b19547a8-393d-46d3-8fae-aef51e8c860d/parking-position"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Airport with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As an unauthorized user I can list parking positions
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/parking-position"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "16f06be2-a4b3-4105-ba52-9d6a1235818e",
          "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "terminalId": "2b70a9cc-5c9e-4239-90d6-de30e60e2b27",
          "name": "05",
          "bridge": "yes",
          "stairs": "no",
          "deicing": "possible",
          "deicingDescription": null,
          "gpu": "bridge",
          "pca": "bridge",
          "type": "straight-in",
          "spotType": "passenger",
          "assistance": "vdgs",
          "location": "gate",
          "noiseSensitivity": "yes",
          "noiseSensitivityText": "Bremen night ban: 22:00-06:00 LT. Exemptions for medical or state flights.",
          "noiseSensitivityStartTime": "22:00",
          "noiseSensitivityEndTime": "06:00",
          "fuelingOptions": "truck",
          "maxWingspan": null,
          "coordinates": "@coordinates"
        }
      ]
      """
