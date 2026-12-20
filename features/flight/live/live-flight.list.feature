Feature: List every public flight the receiver hears now

  Scenario: As a visitor I see every public flight from check-in to on-block that reported in the last 10 minutes
    # AA4910 last reported 30 minutes ago, AA4911 has no first position yet,
    # AA4914 is on block, LH102 and LH103 are link-only
    Given I am signed out
    When I send a "GET" request to "/api/v1/live-flight"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "b3899775-278e-4496-add1-21385a13d93e",
          "flightNumber": "AA4908",
          "callsign": "AAL4908",
          "status": "checked_in",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N720AN"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 42.36454,
            "longitude": -71.01663,
            "altitude": 0,
            "groundSpeed": 0,
            "track": 0,
            "isOnGround": true
          }
        },
        {
          "id": "05986dd3-ff01-4112-ad35-ecd85db05c77",
          "flightNumber": "AA4909",
          "callsign": "AAL4909",
          "status": "boarding_started",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N721AN"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 42.36454,
            "longitude": -71.01663,
            "altitude": 0,
            "groundSpeed": 0,
            "track": 0,
            "isOnGround": true
          }
        },
        {
          "id": "2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d",
          "flightNumber": "AA4912",
          "callsign": "AAL4912",
          "status": "in_cruise",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N724AN"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 41.42673,
            "longitude": -73.14063,
            "altitude": 33000,
            "groundSpeed": 347,
            "track": 244,
            "isOnGround": false
          }
        },
        {
          "id": "04be266c-df78-4bec-9f50-281cc02ce7f2",
          "flightNumber": "AA4913",
          "callsign": "AAL4913",
          "status": "taxiing_in",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N78881"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 39.8719,
            "longitude": -75.2411,
            "altitude": 0,
            "groundSpeed": 14,
            "track": 0,
            "isOnGround": true
          }
        },
        {
          "id": "b88f1c0d-3a55-4ce0-9f7b-1c2d3e4f5a6b",
          "flightNumber": "LH880",
          "callsign": "DLH880",
          "status": "in_cruise",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "DLH",
            "iataCode": "LH",
            "shortName": "Lufthansa",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/lufthansa.png"
          },
          "aircraft": {
            "type": "A339",
            "registration": "D-AIML"
          },
          "departure": {
            "icaoCode": "EDDF",
            "iataCode": "FRA"
          },
          "destination": {
            "icaoCode": "LFPG",
            "iataCode": "CDG"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 49.64616,
            "longitude": 5.96088,
            "altitude": 26000,
            "groundSpeed": 456,
            "track": 255,
            "isOnGround": false
          }
        }
      ]
      """

  Scenario: A flight leaves the live map as soon as it stops being public
    Given I am signed in as "operations"
    When I send a "PATCH" request to "/api/v1/flight/2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d/tracking" with body:
      """json
      {
        "tracking": "disabled"
      }
      """
    Then the response status should be 204
    When I send a "PATCH" request to "/api/v1/flight/04be266c-df78-4bec-9f50-281cc02ce7f2/tracking" with body:
      """json
      {
        "tracking": "private"
      }
      """
    Then the response status should be 204
    Given I am signed out
    When I send a "GET" request to "/api/v1/live-flight"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "b3899775-278e-4496-add1-21385a13d93e",
          "flightNumber": "AA4908",
          "callsign": "AAL4908",
          "status": "checked_in",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N720AN"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 42.36454,
            "longitude": -71.01663,
            "altitude": 0,
            "groundSpeed": 0,
            "track": 0,
            "isOnGround": true
          }
        },
        {
          "id": "05986dd3-ff01-4112-ad35-ecd85db05c77",
          "flightNumber": "AA4909",
          "callsign": "AAL4909",
          "status": "boarding_started",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N721AN"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 42.36454,
            "longitude": -71.01663,
            "altitude": 0,
            "groundSpeed": 0,
            "track": 0,
            "isOnGround": true
          }
        },
        {
          "id": "b88f1c0d-3a55-4ce0-9f7b-1c2d3e4f5a6b",
          "flightNumber": "LH880",
          "callsign": "DLH880",
          "status": "in_cruise",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "DLH",
            "iataCode": "LH",
            "shortName": "Lufthansa",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/lufthansa.png"
          },
          "aircraft": {
            "type": "A339",
            "registration": "D-AIML"
          },
          "departure": {
            "icaoCode": "EDDF",
            "iataCode": "FRA"
          },
          "destination": {
            "icaoCode": "LFPG",
            "iataCode": "CDG"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 49.64616,
            "longitude": 5.96088,
            "altitude": 26000,
            "groundSpeed": 456,
            "track": 255,
            "isOnGround": false
          }
        }
      ]
      """
    And I set database to initial state

  Scenario: As a signed-in pilot I see the same public flights
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/live-flight"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "b3899775-278e-4496-add1-21385a13d93e",
          "flightNumber": "AA4908",
          "callsign": "AAL4908",
          "status": "checked_in",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N720AN"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 42.36454,
            "longitude": -71.01663,
            "altitude": 0,
            "groundSpeed": 0,
            "track": 0,
            "isOnGround": true
          }
        },
        {
          "id": "05986dd3-ff01-4112-ad35-ecd85db05c77",
          "flightNumber": "AA4909",
          "callsign": "AAL4909",
          "status": "boarding_started",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N721AN"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 42.36454,
            "longitude": -71.01663,
            "altitude": 0,
            "groundSpeed": 0,
            "track": 0,
            "isOnGround": true
          }
        },
        {
          "id": "2d1c92f6-8ed1-4921-9a70-f71b1ed2e72d",
          "flightNumber": "AA4912",
          "callsign": "AAL4912",
          "status": "in_cruise",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N724AN"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 41.42673,
            "longitude": -73.14063,
            "altitude": 33000,
            "groundSpeed": 347,
            "track": 244,
            "isOnGround": false
          }
        },
        {
          "id": "04be266c-df78-4bec-9f50-281cc02ce7f2",
          "flightNumber": "AA4913",
          "callsign": "AAL4913",
          "status": "taxiing_in",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "aircraft": {
            "type": "B77W",
            "registration": "N78881"
          },
          "departure": {
            "icaoCode": "KBOS",
            "iataCode": "BOS"
          },
          "destination": {
            "icaoCode": "KPHL",
            "iataCode": "PHL"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 39.8719,
            "longitude": -75.2411,
            "altitude": 0,
            "groundSpeed": 14,
            "track": 0,
            "isOnGround": true
          }
        },
        {
          "id": "b88f1c0d-3a55-4ce0-9f7b-1c2d3e4f5a6b",
          "flightNumber": "LH880",
          "callsign": "DLH880",
          "status": "in_cruise",
          "serviceType": "passenger",
          "operator": {
            "icaoCode": "DLH",
            "iataCode": "LH",
            "shortName": "Lufthansa",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/lufthansa.png"
          },
          "aircraft": {
            "type": "A339",
            "registration": "D-AIML"
          },
          "departure": {
            "icaoCode": "EDDF",
            "iataCode": "FRA"
          },
          "destination": {
            "icaoCode": "LFPG",
            "iataCode": "CDG"
          },
          "position": {
            "ageSeconds": "@any",
            "latitude": 49.64616,
            "longitude": 5.96088,
            "altitude": 26000,
            "groundSpeed": 456,
            "track": 255,
            "isOnGround": false
          }
        }
      ]
      """
