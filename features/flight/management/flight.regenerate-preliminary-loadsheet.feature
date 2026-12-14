Feature: Regenerate flight preliminary loadsheet

  Scenario: As operations I seat the passengers of a released flight by regenerating its loadsheet once its aircraft has a cabin layout
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/manifest"
    Then the response status should be 404
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "lh-74h"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/loadsheet/preliminary/regenerate"
    Then the response status should be 204
    And the response body should be empty
    When I send a "GET" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/manifest"
    Then the response status should be 200
    And the response body property "cabinLayout" should contain:
      """json
      "lh-74h"
      """
    And the response body property "regeneratedAt" should contain:
      """json
      null
      """
    And the response body property "revision" should contain:
      """json
      1
      """
    And the response body property "passengerCount" should contain:
      """json
      293
      """
    And the response body property "passengersByCabin" should contain:
      """json
      { "first": 6, "business": 64, "premium_economy": 25, "economy": 198 }
      """
    When I send a "GET" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/loadsheet?type=preliminary"
    Then the response status should be 200
    And the response body property "0.revision" should contain:
      """json
      1
      """
    And the response body property "0.passengersByCabin" should contain:
      """json
      null
      """
    And the response body property "1.revision" should contain:
      """json
      2
      """
    And the response body property "1.issuedById" should contain:
      """json
      "721ab705-8608-4386-86b4-2f391a3655a7"
      """
    And the response body property "1.issuedAt" should contain:
      """json
      "@date('within 1 minute from now')"
      """
    And the response body property "1.passengers" should contain:
      """json
      293
      """
    And the response body property "1.passengersByCabin" should contain:
      """json
      { "first": 6, "business": 64, "premium_economy": 25, "economy": 198 }
      """
    And the response body property "1.payload" should contain:
      """json
      36.307
      """
    And the response body property "1.zeroFuelWeight" should contain:
      """json
      163.607
      """
    And I set database to initial state

  Scenario: As operations regenerating offloads the passengers the cabin has no seats for, the way an import does
    Given I am signed in as "operations"
    When I send a "PUT" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/aircraft/9f5da1a4-f09e-4961-8299-82d688337d1f/cabin-layout" with body:
      """json
      {
        "cabinLayout": "de-321"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/loadsheet/preliminary/regenerate"
    Then the response status should be 204
    When I send a "GET" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/loadsheet?type=preliminary"
    Then the response status should be 200
    And the response body property "1.revision" should contain:
      """json
      2
      """
    And the response body property "1.passengers" should contain:
      """json
      220
      """
    And the response body property "1.passengersByCabin" should contain:
      """json
      { "business": 36, "economy": 184 }
      """
    And the response body property "1.cargo" should contain:
      """json
      7.3
      """
    And the response body property "1.payload" should contain:
      """json
      30.175
      """
    And the response body property "1.zeroFuelWeight" should contain:
      """json
      157.475
      """
    When I send a "GET" request to "/api/v1/flight/006f0754-1ed7-4ae1-9f91-fae2d446a6e7/manifest"
    Then the response status should be 200
    And the response body property "cabinLayout" should contain:
      """json
      "de-321"
      """
    And the response body property "revision" should contain:
      """json
      1
      """
    And the response body property "passengerCount" should contain:
      """json
      220
      """
    And the response body property "passengersByCabin" should contain:
      """json
      { "business": 36, "economy": 184 }
      """
    And I set database to initial state

  Scenario: As operations I regenerate the manifest of a flight its pilot has checked in to, and the pilot is told when
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/manifest"
    Then the response status should be 200
    And the response body property "regeneratedAt" should contain:
      """json
      "@date('in the past')"
      """
    And the response body property "revision" should contain:
      """json
      2
      """
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/loadsheet/preliminary/regenerate"
    Then the response status should be 204
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/manifest"
    Then the response status should be 200
    And the response body property "regeneratedAt" should contain:
      """json
      "@date('within 1 minute from now')"
      """
    And the response body property "revision" should contain:
      """json
      3
      """
    And the response body property "passengerCount" should contain:
      """json
      296
      """
    And I set database to initial state

  Scenario: As operations I cannot regenerate the preliminary loadsheet once boarding has finished
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/f14a2141-4737-4622-a387-40513ff3baf1/loadsheet/preliminary/regenerate"
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot update preliminary loadsheet, because boarding has finished."
      }
      """

  Scenario: As operations I cannot regenerate the preliminary loadsheet of a flight that has none
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/3c8ba7a7-1085-423c-8cc3-d51f5ab0cd05/loadsheet/preliminary/regenerate"
    Then the response status should be 422
    And the response body should contain:
      """json
      {
        "statusCode": 422,
        "error": "Unprocessable Content",
        "message": "Cannot regenerate preliminary loadsheet. The flight has none to issue again."
      }
      """

  Scenario: As operations I cannot regenerate the preliminary loadsheet of a flight that does not exist
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/00000000-0000-4000-8000-000000000000/loadsheet/preliminary/regenerate"
    Then the response status should be 404

  Scenario: As operations I cannot regenerate the preliminary loadsheet of a flight with incorrect uuid
    Given I am signed in as "operations"
    When I send a "POST" request to "/api/v1/flight/not-a-uuid/loadsheet/preliminary/regenerate"
    Then the response status should be 400

  Scenario: As an admin I cannot regenerate the preliminary loadsheet
    Given I am signed in as "admin"
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/loadsheet/preliminary/regenerate"
    Then the response status should be 403

  Scenario: As a cabin crew I cannot regenerate the preliminary loadsheet
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/loadsheet/preliminary/regenerate"
    Then the response status should be 403

  Scenario: As an unauthorized user I cannot regenerate the preliminary loadsheet
    Given I am signed out
    When I send a "POST" request to "/api/v1/flight/b3899775-278e-4496-add1-21385a13d93e/loadsheet/preliminary/regenerate"
    Then the response status should be 401
