Feature: The app signs me in to MyPreflight Maps

  Scenario Outline: As <user> I get a code for MyPreflight Maps
    Given I am signed in as "<user>"
    When I send a "POST" request to "/api/v1/auth/maps" with body:
      """json
      {
        "codeChallenge": "FbdxvcLd1kvfC1flb6qMgVX-YXbylwfeLJWhE-3j-No"
      }
      """
    Then the response status should be 201
    And the response body should contain:
      """json
      {
        "code": "@any",
        "redirectUri": "http://localhost:5180/auth/callback",
        "expiresIn": 60
      }
      """
    And I set database to initial state

    Examples:
      | user       |
      | admin      |
      | operations |
      | cabin crew |

  Scenario Outline: I cannot get a code with <case>
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/auth/maps" with body:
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
        "violations": {
          "codeChallenge": <violations>
        }
      }
      """

    Examples:
      | case                          | body                                                                | violations                                                                      |
      | no code challenge             | {}                                                                  | ["codeChallenge must be a base64url SHA-256", "codeChallenge must be a string"] |
      | a challenge that is too short | { "codeChallenge": "FbdxvcLd1kvf" }                                 | ["codeChallenge must be a base64url SHA-256"]                                   |
      | a padded challenge            | { "codeChallenge": "FbdxvcLd1kvfC1flb6qMgVX-YXbylwfeLJWhE-3j-No=" } | ["codeChallenge must be a base64url SHA-256"]                                   |

  Scenario Outline: <client> cannot get a code for MyPreflight Maps
    Given I am signed in to <client> as "cabin crew"
    When I send a "POST" request to "/api/v1/auth/maps" with body:
      """json
      {
        "codeChallenge": "FbdxvcLd1kvfC1flb6qMgVX-YXbylwfeLJWhE-3j-No"
      }
      """
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "This action is not available to <client>.",
        "error": "Forbidden",
        "statusCode": 403
      }
      """
    And I set database to initial state

    Examples:
      | client           |
      | the Transponder  |
      | MyPreflight Maps |

  Scenario: As an unauthorized user I cannot get a code
    When I send a "POST" request to "/api/v1/auth/maps" with body:
      """json
      {
        "codeChallenge": "FbdxvcLd1kvfC1flb6qMgVX-YXbylwfeLJWhE-3j-No"
      }
      """
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
