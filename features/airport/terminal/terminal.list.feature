Feature: List terminals at an airport

  Scenario: As an admin I can list terminals at an airport
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/terminal"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "2b70a9cc-5c9e-4239-90d6-de30e60e2b27",
          "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "shortName": "HT",
          "fullName": "Bremen Hauptterminal",
          "averageTaxiTime": 5,
          "operatorCodes": ["DLH", "RYR"],
          "text": null,
          "shape": "@coordinates"
        }
      ]
      """

  Scenario: As operations I can list terminals
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/terminal"
    Then the response status should be 200

  Scenario: As a cabin crew I can list terminals
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/f35c094a-bec5-4803-be32-bd80a14b441a/terminal"
    Then the response status should be 200

  Scenario: As a cabin crew I cannot list terminals of non-existing airport
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/b19547a8-393d-46d3-8fae-aef51e8c860d/terminal"
    Then the response status should be 404
    And the response body should contain:
      """json
      {
        "message": "Airport with given id does not exist.",
        "error": "Not Found",
        "statusCode": 404
      }
      """

  Scenario: As an unauthorized user I can list terminals
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/terminal"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "2b70a9cc-5c9e-4239-90d6-de30e60e2b27",
          "airportId": "5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf",
          "shortName": "HT",
          "fullName": "Bremen Hauptterminal",
          "averageTaxiTime": 5,
          "operatorCodes": ["DLH", "RYR"],
          "text": null,
          "shape": "@coordinates"
        }
      ]
      """
