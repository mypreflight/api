Feature: Manage own SimBrief settings

  Scenario: As operations I cannot read SimBrief settings
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/user/me/simbrief-settings"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As an admin I cannot read SimBrief settings
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/user/me/simbrief-settings"
    Then the response status should be 403

  Scenario: As a cabin crew I accept plans with more passengers than seats unless I refuse them
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/simbrief-settings"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "refusePlansAboveSeatCapacity": false
      }
      """

  Scenario: As a cabin crew who refuses plans with more passengers than seats I read it back
    Given I am signed in as "Michael Doe"
    When I send a "GET" request to "/api/v1/user/me/simbrief-settings"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "refusePlansAboveSeatCapacity": true
      }
      """

  Scenario: As a cabin crew I can refuse plans with more passengers than seats
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/simbrief-settings" with body:
      """json
      {
        "refusePlansAboveSeatCapacity": true
      }
      """
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "refusePlansAboveSeatCapacity": true
      }
      """
    When I send a "PATCH" request to "/api/v1/user/me/simbrief-settings" with body:
      """json
      {}
      """
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "refusePlansAboveSeatCapacity": true
      }
      """
    When I send a "GET" request to "/api/v1/user/me/simbrief-settings"
    Then the response body should contain:
      """json
      {
        "refusePlansAboveSeatCapacity": true
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew I cannot set the refusal to something else than a boolean
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/simbrief-settings" with body:
      """json
      {
        "refusePlansAboveSeatCapacity": null
      }
      """
    Then the response status should be 400
    And the response body property "violations" should contain:
      """json
      {
        "refusePlansAboveSeatCapacity": ["refusePlansAboveSeatCapacity must be a boolean value"]
      }
      """

  Scenario: As operations I cannot change SimBrief settings
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/user/me/simbrief-settings" with body:
      """json
      {
        "refusePlansAboveSeatCapacity": true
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

  Scenario: The Transponder cannot read SimBrief settings
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/simbrief-settings"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "This action is not available to the Transponder.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """
