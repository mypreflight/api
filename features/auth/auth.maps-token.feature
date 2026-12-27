Feature: MyPreflight Maps collects its tokens with the code the app sent back

  Scenario: MyPreflight Maps gets tokens of its own for its code
    When I send a "POST" request to "/api/v1/auth/maps/token" with body:
      """json
      {
        "code": "mapsLiveCode0000000000000000000000000000001",
        "codeVerifier": "mapsVerifier-000000000000000000000000000000000001"
      }
      """
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "accessToken": "@jwt_maps_access_token",
        "refreshToken": "@jwt_maps_refresh_token"
      }
      """
    And I set database to initial state

  Scenario: A code works only once
    When I send a "POST" request to "/api/v1/auth/maps/token" with body:
      """json
      {
        "code": "mapsLiveCode0000000000000000000000000000001",
        "codeVerifier": "mapsVerifier-000000000000000000000000000000000001"
      }
      """
    Then the response status should be 200
    When I send a "POST" request to "/api/v1/auth/maps/token" with body:
      """json
      {
        "code": "mapsLiveCode0000000000000000000000000000001",
        "codeVerifier": "mapsVerifier-000000000000000000000000000000000001"
      }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Sign-in to MyPreflight Maps has expired or was already used.",
        "error": "Unauthorized",
        "statusCode": 401
      }
      """
    And I set database to initial state

  Scenario: A code is spent by a wrong verifier
    When I send a "POST" request to "/api/v1/auth/maps/token" with body:
      """json
      {
        "code": "mapsLiveCode0000000000000000000000000000001",
        "codeVerifier": "someone-elses-verifier"
      }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Sign-in to MyPreflight Maps has expired or was already used.",
        "error": "Unauthorized",
        "statusCode": 401
      }
      """
    When I send a "POST" request to "/api/v1/auth/maps/token" with body:
      """json
      {
        "code": "mapsLiveCode0000000000000000000000000000001",
        "codeVerifier": "mapsVerifier-000000000000000000000000000000000001"
      }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Sign-in to MyPreflight Maps has expired or was already used.",
        "error": "Unauthorized",
        "statusCode": 401
      }
      """
    And I set database to initial state

  Scenario Outline: MyPreflight Maps gets nothing for a code that <case>
    When I send a "POST" request to "/api/v1/auth/maps/token" with body:
      """json
      {
        "code": "<code>",
        "codeVerifier": "mapsVerifier-000000000000000000000000000000000001"
      }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Sign-in to MyPreflight Maps has expired or was already used.",
        "error": "Unauthorized",
        "statusCode": 401
      }
      """

    Examples:
      | case           | code                                        |
      | has expired    | mapsExpiredCode0000000000000000000000000001 |
      | does not exist | mapsUnknownCode0000000000000000000000000001 |

  Scenario Outline: MyPreflight Maps cannot collect its tokens with <case>
    When I send a "POST" request to "/api/v1/auth/maps/token" with body:
      """json
      <body>
      """
    Then the response status should be 400
    And the response body should contain:
      """json
      {
        "message": "Request validation failed.",
        "error": "Bad Request",
        "statusCode": 400,
        "violations": <violations>
      }
      """

    Examples:
      | case        | body                                                                    | violations                                                                                |
      | no code     | { "codeVerifier": "mapsVerifier-000000000000000000000000000000000001" } | { "code": ["code must be a string", "code should not be empty"] }                         |
      | no verifier | { "code": "mapsLiveCode0000000000000000000000000000001" }               | { "codeVerifier": ["codeVerifier must be a string", "codeVerifier should not be empty"] } |

  Scenario: MyPreflight Maps can read who is signed in
    Given I am signed in to MyPreflight Maps as "operations"
    When I send a "GET" request to "/api/v1/user/me"
    Then the response status should be 200
    And I set database to initial state

  Scenario: MyPreflight Maps can sign out
    Given I am signed in to MyPreflight Maps as "operations"
    When I send a "POST" request to "/api/v1/auth/sign-out"
    Then the response status should be 204
    And I set database to initial state

  Scenario: MyPreflight Maps cannot do what only the app does
    Given I am signed in to MyPreflight Maps as "operations"
    When I send a "GET" request to "/api/v1/user-data-change-request"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "This action is not available to MyPreflight Maps.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """
    And I set database to initial state
