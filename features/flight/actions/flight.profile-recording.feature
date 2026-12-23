Feature: Record the takeoff and landing profile from the Transponder

  Scenario: As a cabin crew on the Transponder my profile recording is kept for the debrief, oldest chunk first
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/profile-recording" with body:
      """json
      {
        "transponderVersion": "1.14.0",
        "simulator": "SunRise 12.1",
        "startedAt": "2026-12-21T10:00:30.000Z",
        "samples": {
          "offsetMs": [0, 100, 200],
          "latitude": [40.630048, 40.630051, 40.630054],
          "longitude": [-73.776309, -73.776319, -73.776329],
          "altitude": [13, 13, 13],
          "onGround": [true, true, true],
          "height": [0, 0, 0],
          "groundElevation": [13, 13, 13],
          "groundSpeed": [131.2, 131, 130.8],
          "indicatedAirspeed": [139.2, 139, 138.8],
          "verticalSpeed": [-168.4, 0, 0],
          "pitch": [5.02, 4.89, 4.77],
          "bank": [0.41, 0.36, 0.32],
          "heading": [301.14, 301.14, 301.13],
          "gForce": [1.18, 1.18, 1.04],
          "gearDown": [true, true, true],
          "flapsHandle": [4, 4, 4],
          "onRunway": [true, true, true],
          "slewActive": [false, false, false],
          "simulationRate": [1, 1, 1]
        },
        "touchdowns": [
          {
            "offsetMs": 0,
            "verticalSpeed": -168.4,
            "pitch": 5.02,
            "bank": 0.41,
            "heading": 301.14,
            "latitude": 40.630048,
            "longitude": -73.776309
          }
        ]
      }
      """
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/profile-recording" with body:
      """json
      {
        "transponderVersion": "1.14.0",
        "simulator": "KittyHawk 11.0",
        "startedAt": "2026-12-21T10:00:00.000Z",
        "samples": {
          "offsetMs": [0, 1000],
          "latitude": [40.6201, 40.6215],
          "longitude": [-73.7542, -73.7571],
          "altitude": [1520.4, 1468.1],
          "onGround": [false, false]
        }
      }
      """
    Then the response status should be 204
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/profile-recording"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "startedAt": "2026-12-21T10:00:00.000Z",
          "receivedAt": "@date('within 1 minute from now')",
          "transponderVersion": "1.14.0",
          "simulator": "KittyHawk 11.0",
          "samples": {
            "offsetMs": [0, 1000],
            "latitude": [40.6201, 40.6215],
            "longitude": [-73.7542, -73.7571],
            "altitude": [1520.4, 1468.1],
            "onGround": [false, false],
            "height": null,
            "groundElevation": null,
            "groundSpeed": null,
            "indicatedAirspeed": null,
            "verticalSpeed": null,
            "pitch": null,
            "bank": null,
            "heading": null,
            "gForce": null,
            "gearDown": null,
            "flapsHandle": null,
            "onRunway": null,
            "slewActive": null,
            "simulationRate": null
          },
          "touchdowns": []
        },
        {
          "startedAt": "2026-12-21T10:00:30.000Z",
          "receivedAt": "@date('within 1 minute from now')",
          "transponderVersion": "1.14.0",
          "simulator": "SunRise 12.1",
          "samples": {
            "offsetMs": [0, 100, 200],
            "latitude": [40.630048, 40.630051, 40.630054],
            "longitude": [-73.776309, -73.776319, -73.776329],
            "altitude": [13, 13, 13],
            "onGround": [true, true, true],
            "height": [0, 0, 0],
            "groundElevation": [13, 13, 13],
            "groundSpeed": [131.2, 131, 130.8],
            "indicatedAirspeed": [139.2, 139, 138.8],
            "verticalSpeed": [-168.4, 0, 0],
            "pitch": [5.02, 4.89, 4.77],
            "bank": [0.41, 0.36, 0.32],
            "heading": [301.14, 301.14, 301.13],
            "gForce": [1.18, 1.18, 1.04],
            "gearDown": [true, true, true],
            "flapsHandle": [4, 4, 4],
            "onRunway": [true, true, true],
            "slewActive": [false, false, false],
            "simulationRate": [1, 1, 1]
          },
          "touchdowns": [
            {
              "offsetMs": 0,
              "verticalSpeed": -168.4,
              "pitch": 5.02,
              "bank": 0.41,
              "heading": 301.14,
              "latitude": 40.630048,
              "longitude": -73.776309
            }
          ]
        }
      ]
      """

  Scenario: As a cabin crew on the Transponder a chunk I send again is kept once
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/04be266c-df78-4bec-9f50-281cc02ce7f2/profile-recording" with body:
      """json
      {
        "transponderVersion": "1.14.0",
        "simulator": "SunRise 12.1",
        "startedAt": "2026-12-21T11:00:00.000Z",
        "samples": {
          "offsetMs": [0],
          "latitude": [40.6201],
          "longitude": [-73.7542],
          "altitude": [1520.4],
          "onGround": [false]
        }
      }
      """
    Then the response status should be 204
    When I send a "POST" request to "/api/v1/flight/04be266c-df78-4bec-9f50-281cc02ce7f2/profile-recording" with body:
      """json
      {
        "transponderVersion": "1.14.0",
        "simulator": "SunRise 12.1",
        "startedAt": "2026-12-21T11:00:00.000Z",
        "samples": {
          "offsetMs": [0],
          "latitude": [40.6201],
          "longitude": [-73.7542],
          "altitude": [1520.4],
          "onGround": [false]
        }
      }
      """
    Then the response status should be 204
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/04be266c-df78-4bec-9f50-281cc02ce7f2/profile-recording"
    Then the response status should be 200
    And the response body list "" should have 1 entries

  Scenario: As a cabin crew on the Transponder I can send the largest chunk, written at full precision
    Given I am signed in to the Transponder as "cabin crew"
    When I send a profile recording chunk of 600 samples to "/api/v1/flight/7105891a-8008-4b47-b473-c81c97615ad7/profile-recording"
    Then the response status should be 204

  Scenario: As a cabin crew on the Transponder I can't send a chunk of more than 600 samples
    Given I am signed in to the Transponder as "cabin crew"
    When I send a profile recording chunk of 601 samples to "/api/v1/flight/7105891a-8008-4b47-b473-c81c97615ad7/profile-recording"
    Then the response status should be 400

  Scenario: As a cabin crew I read the recording seeded for a closed flight
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/48760636-9520-4863-b32f-f3618556feb7/profile-recording"
    Then the response status should be 200
    And the response body list "" should have 24 entries
    And every entry of the response body list "" should have a "transponderVersion"
    And the response body property "20.touchdowns" should contain:
      """json
      [
        {
          "offsetMs": "@any",
          "verticalSpeed": -168.4,
          "pitch": 5.02,
          "bank": 0.41,
          "heading": 301.07,
          "latitude": 40.630145,
          "longitude": -73.776497
        }
      ]
      """

  Scenario: As a cabin crew I read the takeoff alone while my flight is in cruise
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/b88f1c0d-3a55-4ce0-9f7b-1c2d3e4f5a6b/profile-recording"
    Then the response status should be 200
    And the response body list "" should have 8 entries
    And the response body property "0.startedAt" should contain:
      """json
      "2026-01-01T09:54:01.700Z"
      """
    And the response body property "7.touchdowns" should contain:
      """json
      []
      """

  Scenario: As a cabin crew I read an empty recording for a flight flown without one
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/d085c107-308d-48e6-9c93-beca6552a8a3/profile-recording"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: As a cabin crew in the browser I can't report a profile recording
    Given I am signed in as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/profile-recording" with body:
      """json
      {
        "transponderVersion": "1.14.0",
        "simulator": "SunRise 12.1",
        "startedAt": "2026-12-21T12:00:00.000Z",
        "samples": {
          "offsetMs": [0],
          "latitude": [40.6201],
          "longitude": [-73.7542],
          "altitude": [1520.4],
          "onGround": [false]
        }
      }
      """
    Then the response status should be 403

  Scenario Outline: As a cabin crew on the Transponder I can report a profile recording only as the captain, from check-in until the flight is closed
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/<flight>/profile-recording" with body:
      """json
      {
        "transponderVersion": "1.14.0",
        "simulator": "SunRise 12.1",
        "startedAt": "2026-12-21T12:00:00.000Z",
        "samples": {
          "offsetMs": [0],
          "latitude": [40.6201],
          "longitude": [-73.7542],
          "altitude": [1520.4],
          "onGround": [false]
        }
      }
      """
    Then the response status should be <status>

    Examples:
      | flight                               | status |
      | 11087d20-ead0-4b7e-97ee-f1ef0ea29e4f | 403    |
      | b4bad5cf-c049-488b-b979-8ef8fc85cdb4 | 422    |
      | 48760636-9520-4863-b32f-f3618556feb7 | 422    |
      | 00000000-0000-4000-8000-000000000000 | 404    |

  Scenario Outline: As a cabin crew on the Transponder my chunk must hold aligned columns of known samples
    Given I am signed in to the Transponder as "cabin crew"
    When I send a "POST" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/profile-recording" with body:
      """json
      <body>
      """
    Then the response status should be 400

    Examples:
      | body                                                                                                                                                                                                                                   |
      | { "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [0], "latitude": [1], "longitude": [1], "altitude": [1], "onGround": [false] } }                                                      |
      | { "transponderVersion": "1.14.0", "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [0, 100], "latitude": [1], "longitude": [1, 1], "altitude": [1, 1], "onGround": [false, false] } }    |
      | { "transponderVersion": "1.14.0", "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [0], "longitude": [1], "altitude": [1], "onGround": [false] } }                                       |
      | { "transponderVersion": "1.14.0", "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [100, 0], "latitude": [1, 1], "longitude": [1, 1], "altitude": [1, 1], "onGround": [false, false] } } |
      | { "transponderVersion": "1.14.0", "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [], "latitude": [], "longitude": [], "altitude": [], "onGround": [] } }                               |
      | { "transponderVersion": "1.14.0", "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [0], "latitude": [91], "longitude": [1], "altitude": [1], "onGround": [false] } }                     |
      | { "transponderVersion": "1.14.0", "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [0], "latitude": [1], "longitude": [1], "altitude": [1], "onGround": [false], "flapsHandle": [-1] } } |
      | { "transponderVersion": "1.14.0", "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [0], "latitude": [1], "longitude": [1], "altitude": [1], "onGround": [false], "fuel": [1] } }         |
      | { "transponderVersion": "1.14.0", "simulator": "SunRise 12.1", "startedAt": "2026-12-21T12:00:00.000Z", "samples": { "offsetMs": [0], "latitude": [1], "longitude": [1], "altitude": [1], "onGround": [0] } }                          |

  Scenario Outline: As someone other than the captain I can't read a flight's profile recording
    Given I am signed in as "<user>"
    When I send a "GET" request to "/api/v1/flight/48760636-9520-4863-b32f-f3618556feb7/profile-recording"
    Then the response status should be 403

    Examples:
      | user       |
      | Vera Doe   |
      | operations |
      | admin      |

  Scenario: As a cabin crew I can't read the profile recording of a flight that doesn't exist
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/flight/00000000-0000-4000-8000-000000000000/profile-recording"
    Then the response status should be 404
