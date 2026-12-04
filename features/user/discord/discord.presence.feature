Feature: Read own Discord rich presence

  Scenario: As a cabin crew with rich presence on I get the activity of my flight
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/discord-settings" with body:
      """json
      {
        "richPresenceEnabled": true
      }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "state": "Checked in, takeoff at 13:15 UTC",
        "details": "Boston (BOS) -> Philadelphia (PHL)",
        "startTimestamp": "2026-01-01T13:00:00.000Z",
        "endTimestamp": "2026-01-01T14:03:00.000Z",
        "smallImageKey": "flight-tracker",
        "largeImageKey": "msfs 2024"
      }
      """
    And I set database to initial state

  Scenario: The Transponder gets the activity of the flight of the pilot it signed in as
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/discord-settings" with body:
      """json
      {
        "richPresenceEnabled": true
      }
      """
    Then the response status should be 200
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "state": "Checked in, takeoff at 13:15 UTC",
        "details": "Boston (BOS) -> Philadelphia (PHL)",
        "startTimestamp": "2026-01-01T13:00:00.000Z",
        "endTimestamp": "2026-01-01T14:03:00.000Z",
        "smallImageKey": "flight-tracker",
        "largeImageKey": "msfs 2024"
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew on a flight with no crew estimate the scheduled times are published
    Given I am signed in as "Alan Doe"
    When I send a "PATCH" request to "/api/v1/user/me/discord-settings" with body:
      """json
      {
        "richPresenceEnabled": true
      }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "state": "Ready, takeoff at 18:00 UTC",
        "details": "New York (JFK) -> Frankfurt (FRA)",
        "startTimestamp": "2026-01-02T17:40:00.000Z",
        "endTimestamp": "2026-01-03T02:00:00.000Z",
        "smallImageKey": "flight-tracker",
        "largeImageKey": "msfs 2024"
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew who has landed the activity states no further time
    Given I am signed in as "Michael Doe"
    When I send a "PATCH" request to "/api/v1/user/me/discord-settings" with body:
      """json
      {
        "richPresenceEnabled": true
      }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 200
    And the response body should contain:
      """json
      {
        "state": "Offboarding complete",
        "details": "New York (JFK) -> Frankfurt (FRA)",
        "startTimestamp": "2026-01-03T04:00:00.000Z",
        "endTimestamp": "2026-01-03T11:30:00.000Z",
        "smallImageKey": "flight-tracker",
        "largeImageKey": "msfs 2024"
      }
      """
    And I set database to initial state

  Scenario: As a cabin crew with rich presence off nothing is published
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 204

  Scenario: As a cabin crew turning rich presence back off stops publishing the flight
    Given I am signed in as "cabin crew"
    When I send a "PATCH" request to "/api/v1/user/me/discord-settings" with body:
      """json
      {
        "richPresenceEnabled": true
      }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 200
    When I send a "PATCH" request to "/api/v1/user/me/discord-settings" with body:
      """json
      {
        "richPresenceEnabled": false
      }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 204
    And I set database to initial state

  Scenario: As a cabin crew with rich presence on but no flight nothing is published
    Given I am signed in with Google using ID token "eyJhbGciOiJSUzI1NiIsImtpZCI6ImZ0LXRlc3QtZ29vZ2xlLWtleS0yIn0.eyJlbWFpbCI6ImdyYWNlLmRvZUBleGFtcGxlLmNvbSIsImVtYWlsX3ZlcmlmaWVkIjp0cnVlLCJuYW1lIjoiR3JhY2UgRG9lIiwiaXNzIjoiaHR0cHM6Ly9hY2NvdW50cy5nb29nbGUuY29tIiwiYXVkIjoiMTIzNDU2Nzg5MDEyLWRldm1vY2tjbGllbnRpZC5hcHBzLmdvb2dsZXVzZXJjb250ZW50LmNvbSIsInN1YiI6IjExNzY0NTMyMDE5ODczNDUxMjA5NiIsImlhdCI6MTc1MDAwMDAwMCwiZXhwIjo0MTAyNDQ0ODAwfQ.Y7kpnUXeyPTELUu4U5TneX_auKMS467-I1VxgPLk3oUMI_A3T7K7BCEEY-TgSnLRDaGN6Ah2yyAVzfiN5R4Le8N8JceXPnJ_tayNgD6MyU7rBamlTgKPtOtGXUuQG0I4afKhI40ylz6ykM7HlwjCFdBjFTwkXZMmmeBBQIfcr15WXpBaVyav9Qwr7gYt3VzBDHrxIAh59MLOD7vK55q9CJ2nFxIw_VW53jk1U2XsC9s8btvvb9yaO1-sTwUIOhJIEQogWGIB8fmnQ7xD4ha4XwcHHfBXn0AnxpvkeHjUHT8NIzqwQTSRfibI1-sUixOLPRKA9L0_ZI0ie8AUUnZW8A"
    Then the response status should be 200
    When I send a "PATCH" request to "/api/v1/user/me/discord-settings" with body:
      """json
      {
        "richPresenceEnabled": true
      }
      """
    Then the response status should be 200
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 204
    And I set database to initial state

  Scenario: As operations I cannot read rich presence
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As an admin I cannot read rich presence
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 403
    And the response body should contain:
      """json
      {
        "message": "Forbidden resource",
        "error": "Forbidden",
        "statusCode": 403
      }
      """

  Scenario: As an unauthorized user I cannot read rich presence
    When I send a "GET" request to "/api/v1/user/me/discord-presence"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
