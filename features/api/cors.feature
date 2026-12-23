Feature: Let the web app and the maps site read the API from a browser

  Scenario Outline: As a visitor of <site> my browser may read the answer
    Given I am signed out
    When I send a "GET" request to "/api/v1/airport/marker" with the header "Origin" set to "<origin>"
    Then the response status should be 200
    And the response header "Access-Control-Allow-Origin" should be "<origin>"
    And the response header "Vary" should be "Origin"

    Examples:
      | site          | origin                |
      | the web app   | http://localhost:5173 |
      | the maps site | http://localhost:5180 |
