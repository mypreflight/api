Feature: Every request is checked for a valid access token

  Scenario: A refresh token cannot call an ordinary endpoint
    Given I hold a refresh token as "admin"
    When I send a "GET" request to "/api/v1/user/me"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "statusCode": 401,
        "error": "Unauthorized",
        "message": "Cannot use refresh token for this request."
      }
      """

  Scenario: A public endpoint answers without a token
    When I send a "GET" request to "/api/v1/airport"
    Then the response status should be 200

  Scenario: A public endpoint refuses a token it cannot verify
    When I send a "GET" request to "/api/v1/airport" with bearer token "not-a-token"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

  Scenario Outline: A token that is not signed with our key is refused (<case>)
    When I send a "GET" request to "/api/v1/user/me" with bearer token "<token>"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """

    Examples:
      | case                           | token                                                                                                                                                                                                                                                                                                                                                                                    |
      | signed with HS256 over our key | eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJlMTgxZDk4My0zYjY5LTRiZTItODY0ZS0yYTc1OTYyMTdkZGYiLCJzZXNzaW9uIjoiMTExMTExMTEtMjIyMi00MzMzLTg0NDQtNTU1NTU1NTU1NTU1IiwibmFtZSI6IkpvaG4gRG9lIiwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInJvbGUiOiJhZG1pbiIsImNsaWVudCI6IndlYiIsInR5cGUiOiJhY2Nlc3MiLCJpYXQiOjE3ODU0MTEzNzMsImV4cCI6NDEwMjQ0NDgwMH0.Us0dDioxvvzTEEX0q6f1j6BOq2sZ8UxEzDGv9YgMyTE |
      | not signed at all              | eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJlMTgxZDk4My0zYjY5LTRiZTItODY0ZS0yYTc1OTYyMTdkZGYiLCJzZXNzaW9uIjoiMTExMTExMTEtMjIyMi00MzMzLTg0NDQtNTU1NTU1NTU1NTU1IiwibmFtZSI6IkpvaG4gRG9lIiwiZW1haWwiOiJhZG1pbkBleGFtcGxlLmNvbSIsInJvbGUiOiJhZG1pbiIsImNsaWVudCI6IndlYiIsInR5cGUiOiJhY2Nlc3MiLCJpYXQiOjE3ODU0MTEzNzMsImV4cCI6NDEwMjQ0NDgwMH0.                                             |

  Scenario: A refresh token can refresh through an address with a query string
    Given I hold a refresh token as "admin"
    When I send a "POST" request to "/api/v1/auth/refresh?from=test"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "accessToken": "@jwt_access_token",
        "refreshToken": "@jwt_refresh_token"
      }
      """
    And I set database to initial state
