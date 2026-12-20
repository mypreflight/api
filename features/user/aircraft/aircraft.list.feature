Feature: List aircraft the current user has flown

  Scenario: As a user I can list the aircraft I have flown, newest first
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/aircraft"
    Then the response status should be 200
    And the response body property "length" should contain:
      """json
      25
      """
    And the response body property "0.registration" should contain:
      """json
      "LX-VCA"
      """
    And the only entry of the response body list "" with "registration" set to "D-AIMF" should contain:
      """json
      {
        "id": "a9b9205d-53b1-4eec-bb24-548a12159997",
        "registration": "D-AIMF",
        "airframe": {
          "type": "A339",
          "iataType": "339",
          "name": "Airbus A330-900",
          "cruiseSpeed": {
            "value": 0.8,
            "unit": "mach"
          },
          "serviceCeiling": 41400,
          "performanceCode": "D",
          "weightCategory": "heavy",
          "serviceType": "passenger"
        },
        "livery": "New Livery (2018)",
        "operator": {
          "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "icaoCode": "DLH",
          "iataCode": "LH",
          "shortName": "Lufthansa",
          "fullName": "Deutsche Lufthansa AG",
          "callsign": "LUFTHANSA"
        },
        "flight": {
          "id": "d4a25ef2-39cf-484c-af00-a548999e8699",
          "flightNumber": "LH43",
          "departureAirport": {
            "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
            "iataCode": "JFK"
          },
          "arrivalAirport": {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "iataCode": "FRA"
          }
        }
      }
      """

  Scenario: As a user who has flown nothing I get an empty list
    Given I am signed in as "admin"
    When I send a "GET" request to "/api/v1/user/me/aircraft"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: As an unauthorized user I cannot list flown aircraft
    When I send a "GET" request to "/api/v1/user/me/aircraft"
    Then the response status should be 401
    And the response body should contain:
      """json
      {
        "message": "Unauthorized",
        "statusCode": 401
      }
      """
