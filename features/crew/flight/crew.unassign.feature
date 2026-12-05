Feature: Unassign a crew member from a flight

  Scenario: As an admin I cannot unassign a crew member from a flight
    Given I am signed in as "admin"
    When I send a "DELETE" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/crew/447c5e6d-0e88-4362-ab12-285677d5bbd3"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As operations I can unassign a crew member from a flight
    Given I am signed in as "operations"
    When I send a "DELETE" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/crew/447c5e6d-0e88-4362-ab12-285677d5bbd3"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/crew"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "f4fde12f-64c6-40a4-9e89-ccca6d652101",
          "name": "Susan Brooks",
          "email": "susan.brooks@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "pu",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "6a0ecac2-4771-422b-8de2-5936c2546341",
          "name": "Emily Ross",
          "email": "emily.ross@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "2bd7218a-fe4c-4cc2-95fd-96b18a340dc4",
          "name": "Olivia Bennett",
          "email": "olivia.bennett@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        }
      ]
      """
    When I send a "GET" request to "/api/v1/operator/1f630d38-ad24-47cc-950b-3783e71bbd10/crew"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "3386268e-9b4f-4fe0-bd4a-668ed0a3bc9c",
          "name": "Daniel Hughes",
          "email": "daniel.hughes@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fo",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "447c5e6d-0e88-4362-ab12-285677d5bbd3",
          "name": "James Carter",
          "email": "james.carter@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fo",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "a5823272-d5b6-45c5-a2e6-610cc1837b3d",
          "name": "Karen Mitchell",
          "email": "karen.mitchell@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "pu",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "f4fde12f-64c6-40a4-9e89-ccca6d652101",
          "name": "Susan Brooks",
          "email": "susan.brooks@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "pu",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "6a0ecac2-4771-422b-8de2-5936c2546341",
          "name": "Emily Ross",
          "email": "emily.ross@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "58382bc5-9fc8-44f1-aeba-1eaa02ff6ab6",
          "name": "Jessica Ward",
          "email": "jessica.ward@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "49654fa2-c128-4745-b3e7-cfa36328ad9e",
          "name": "Laura Chen",
          "email": "laura.chen@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "dbb6d402-3849-4fae-a6aa-0d43dbadffdd",
          "name": "Megan Foster",
          "email": "megan.foster@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "2bd7218a-fe4c-4cc2-95fd-96b18a340dc4",
          "name": "Olivia Bennett",
          "email": "olivia.bennett@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "b1450f80-47a6-484e-a03b-160eeb0ca8ab",
          "name": "Rachel Kim",
          "email": "rachel.kim@americanairlines.com",
          "operatorId": "1f630d38-ad24-47cc-950b-3783e71bbd10",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        }
      ]
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot unassign a crew member from a flight
    Given I am signed in as "cabin crew"
    When I send a "DELETE" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/crew/447c5e6d-0e88-4362-ab12-285677d5bbd3"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As operations I cannot unassign crew after boarding is finished
    Given I am signed in as "operations"
    When I send a "DELETE" request to "/api/v1/flight/d085c107-308d-48e6-9c93-beca6552a8a3/crew/447c5e6d-0e88-4362-ab12-285677d5bbd3"
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "message": "Cannot assign or unassign crew after boarding has finished.",
        "error": "Unprocessable Content",
        "statusCode": 422
      }
      """

  Scenario: As an unauthorized user I cannot unassign a crew member from a flight
    When I send a "DELETE" request to "/api/v1/flight/23952e79-6b38-49ed-a1db-bd4d9b3cedab/crew/447c5e6d-0e88-4362-ab12-285677d5bbd3"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
