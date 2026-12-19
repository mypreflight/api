Feature: List every flight I captained and closed, for my history

  Scenario: As cabin crew I get every flight I captained and closed, latest off-block first, leaving out the cancelled one
    Given I am signed in as "cabin crew"
    When I send a "GET" request to "/api/v1/user/me/flight-history"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "48760636-9520-4863-b32f-f3618556feb7",
          "flightNumber": "LH40",
          "operator": {
            "id": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
            "icaoCode": "DLH",
            "iataCode": "LH",
            "shortName": "Lufthansa",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/lufthansa.png"
          },
          "departureAirport": {
            "id": "f35c094a-bec5-4803-be32-bd80a14b441a",
            "icaoCode": "EDDF",
            "iataCode": "FRA",
            "name": "Frankfurt Rhein/Main",
            "location": {
              "latitude": 50.04693,
              "longitude": 8.57397
            },
            "city": {
              "id": "e8e8d77d-4b22-42cb-b163-13d54eec3597",
              "name": "Frankfurt"
            }
          },
          "destinationAirport": {
            "id": "3c721cc6-c653-4fad-be43-dc9d6a149383",
            "icaoCode": "KJFK",
            "iataCode": "JFK",
            "name": "New York JFK",
            "location": {
              "latitude": 40.6413,
              "longitude": -73.7781
            },
            "city": {
              "id": "6ef8953e-7c45-417a-b850-7e3c53de54cd",
              "name": "New York"
            }
          },
          "actualOffBlockTime": "2026-01-01T17:45:00.000Z",
          "actualOnBlockTime": "2026-01-02T02:45:00.000Z",
          "path": [
            [50.0333, 8.5705],
            [49.8969, 8.2801],
            [50.2468, 7.7656],
            [50.57, 7.5234],
            [50.844, 7.0226],
            [51.0327, 6.3934],
            [51.1931, 5.7551],
            [51.432, 5.1731],
            [51.5826, 4.5387],
            [51.7427, 3.1668],
            [51.5516, 1.0621],
            [51.5314, 0.3654],
            [51.511, -1.0291],
            [51.6268, -2.411],
            [51.7643, -3.0819],
            [52.0367, -5.1262],
            [52.159, -5.7985],
            [52.6126, -9.7801],
            [52.8087, -11.831],
            [52.9588, -14.5689],
            [53.0343, -15.2385],
            [53.6263, -17.8736],
            [53.7564, -18.5485],
            [53.9879, -19.9204],
            [54.2846, -23.7415],
            [54.3847, -25.2679],
            [54.4415, -26.7915],
            [54.4819, -29.8656],
            [54.4054, -31.4939],
            [54.2993, -33.1236],
            [54.2297, -33.9325],
            [54.0573, -35.5325],
            [53.5779, -39.4376],
            [53.306, -41.8682],
            [53.1982, -42.6886],
            [52.466, -47.5073],
            [52.2003, -49.0553],
            [52.0512, -49.8207],
            [51.869, -50.5701],
            [51.2672, -52.7887],
            [50.4519, -55.5555],
            [50.0124, -56.8821],
            [49.5345, -58.1711],
            [47.8302, -62.4938],
            [47.0272, -64.288],
            [45.3881, -67.6642],
            [44.7575, -68.6565],
            [43.4144, -70.5986],
            [41.9876, -71.321],
            [41.5927, -71.6062],
            [41.3033, -71.9333],
            [41.069, -72.3177],
            [40.9395, -72.7945],
            [40.686, -73.1306],
            [40.6399, -73.7787]
          ]
        },
        {
          "id": "d085c107-308d-48e6-9c93-beca6552a8a3",
          "flightNumber": "AA4917",
          "operator": {
            "id": "1f630d38-ad24-47cc-950b-3783e71bbd10",
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "departureAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "icaoCode": "KBOS",
            "iataCode": "BOS",
            "name": "Boston Logan Intl",
            "location": {
              "latitude": 42.36454,
              "longitude": -71.01663
            },
            "city": {
              "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
              "name": "Boston"
            }
          },
          "destinationAirport": {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "icaoCode": "KPHL",
            "iataCode": "PHL",
            "name": "Philadelphia Intl",
            "location": {
              "latitude": 39.87113,
              "longitude": -75.24349
            },
            "city": {
              "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
              "name": "Philadelphia"
            }
          },
          "actualOffBlockTime": "2026-01-01T13:10:00.000Z",
          "actualOnBlockTime": "2026-01-01T14:41:00.000Z",
          "path": [
            [42.3643, -71.0052],
            [41.7346, -71.4269],
            [41.6379, -72.5593],
            [41.2617, -73.5995],
            [41.065, -74.545],
            [40.2597, -74.9036],
            [39.8719, -75.2411]
          ]
        },
        {
          "id": "23da8bc9-a21b-4678-b2e9-1151d3bd15ab",
          "flightNumber": "AA4905",
          "operator": {
            "id": "1f630d38-ad24-47cc-950b-3783e71bbd10",
            "icaoCode": "AAL",
            "iataCode": "AA",
            "shortName": "American Airlines",
            "logoUrl": "https://api-ninjas-data.s3.us-west-2.amazonaws.com/airline_logos/brandmark/american_airlines.png"
          },
          "departureAirport": {
            "id": "c03a79fb-c5ae-46c3-95fe-f3b5dc7b85f3",
            "icaoCode": "KBOS",
            "iataCode": "BOS",
            "name": "Boston Logan Intl",
            "location": {
              "latitude": 42.36454,
              "longitude": -71.01663
            },
            "city": {
              "id": "19364a7d-3982-43e5-9630-9ce7c3a44e98",
              "name": "Boston"
            }
          },
          "destinationAirport": {
            "id": "e764251b-bb25-4e8b-8cc7-11b0397b4554",
            "icaoCode": "KPHL",
            "iataCode": "PHL",
            "name": "Philadelphia Intl",
            "location": {
              "latitude": 39.87113,
              "longitude": -75.24349
            },
            "city": {
              "id": "e30d5e72-29ca-4f01-8e75-fdc55e3b296a",
              "name": "Philadelphia"
            }
          },
          "actualOffBlockTime": "2026-01-01T13:00:00.000Z",
          "actualOnBlockTime": "2026-01-01T14:31:00.000Z",
          "path": [
            [42.3645, -71.0166],
            [41.671, -72.2654],
            [40.4936, -74.2513],
            [39.8711, -75.2435]
          ]
        }
      ]
      """

  Scenario: As operations, who captained no flight, I get an empty history
    Given I am signed in as "operations"
    When I send a "GET" request to "/api/v1/user/me/flight-history"
    Then the response status should be 200
    And the response body should contain:
      """json
      []
      """

  Scenario: As an unauthorized user I cannot get a flight history
    When I send a "GET" request to "/api/v1/user/me/flight-history"
    Then the response status should be 401
