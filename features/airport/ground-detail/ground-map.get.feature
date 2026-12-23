Feature: Get the airport ground as the map draws it

  Scenario: Every element is where Operations put it, otherwise where OpenStreetMap has it
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-map"
    Then the response status should be 200
    And the response header "Cache-Control" should be "public, max-age=300, stale-while-revalidate=604800"
    And the response body property "windsocks" should contain:
      """json
      [{ "id": "node/6213410524", "position": [20.953105, 52.170842] }]
      """
    And the only entry of the response body list "holdingPoints" with "id" set to "node/31723891" should contain:
      """json
      {
        "id": "node/31723891",
        "type": "runway",
        "name": null,
        "taxiway": "C1",
        "bearing": 18.3,
        "position": [20.946121, 52.17032]
      }
      """
    And the response body property "taxiways.0.path.0" should contain:
      """json
      [20.980773, 52.150106]
      """
    And the response body list "papis" should have 4 entries

  Scenario: The map follows a correction and its removal, and says when nothing changed
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-map"
    And I remember the response header "ETag" as "before"
    And I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-map" with the header "If-None-Match" set to "{{before}}"
    Then the response status should be 304
    When I send a "PUT" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction" with body:
      """json
      {
        "section": "taxiways",
        "elementId": "way/4887042",
        "lines": [
          [
            [20.98, 52.15],
            [20.981, 52.151]
          ]
        ]
      }
      """
    And I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-map" with the header "If-None-Match" set to "{{before}}"
    Then the response status should be 200
    And the response body property "taxiways.0.path" should contain:
      """json
      [
        [20.98, 52.15],
        [20.981, 52.151]
      ]
      """
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail"
    And I remember the response body property "corrections.0.id" as "correctionId"
    And I send a "DELETE" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-detail/correction/{{correctionId}}"
    And I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-map" with the header "If-None-Match" set to "{{before}}"
    Then the response status should be 304
    And I set database to initial state

  Scenario: An airport nothing was imported for has an empty map, asked for again every time
    When I send a "GET" request to "/api/v1/airport/5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-map"
    Then the response status should be 200
    And the response header "Cache-Control" should be "no-cache"
    And the response body should contain:
      """json
      {
        "taxiways": [],
        "holdingPoints": [],
        "standLines": [],
        "aprons": [],
        "buildings": [],
        "jetBridges": [],
        "controlTowers": [],
        "approachLights": [],
        "papis": [],
        "windsocks": [],
        "stopways": [],
        "navaids": [],
        "construction": []
      }
      """

  Scenario: An airport that does not exist has no map
    When I send a "GET" request to "/api/v1/airport/00000000-0000-4000-8000-000000000000/ground-map"
    Then the response status should be 404
    And the response should not have the header "Cache-Control"
    When I send a "GET" request to "/api/v1/airport/not-an-id/ground-map"
    Then the response status should be 400
