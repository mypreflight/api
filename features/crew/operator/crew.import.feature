Feature: Import crew from SimBrief

  Scenario: Re-importing the same roster does not create duplicate crew
    Given I am signed in as "operations with valid Simbrief ID"
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "POST" request to "/api/v1/flight/create-with-simbrief"
    Then the response status should be 201
    When I send a "GET" request to "/api/v1/operator/40b1b34e-aea1-4cec-acbe-f2bf97c06d7d/crew"
    Then the response status should be 200
    And the response body should contain:
      """json
      [
        {
          "id": "2e642e46-d9e8-419d-ab0f-5f02c0ff6edc",
          "name": "Matthias Becker",
          "email": "matthias.becker@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "cpt",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "283f65b8-50e9-4bbf-93db-6df403fa034f",
          "name": "Stefan Hoffmann",
          "email": "stefan.hoffmann@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "cpt",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "@uuid",
          "name": "Alberto Holcomb",
          "email": "alberto.holcomb@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fo",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "a92390b4-7664-435d-a3a9-f0d85452258d",
          "name": "Felix Wagner",
          "email": "felix.wagner@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fo",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "885e46ce-1fd3-4a18-8013-07dfeac24906",
          "name": "Jonas Weber",
          "email": "jonas.weber@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fo",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "3fcd5330-487f-459e-809c-b6ccba515bab",
          "name": "Julia Schneider",
          "email": "julia.schneider@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fo",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "4f1b9c6f-fef4-4292-a025-b2210499e044",
          "name": "Lena Fischer",
          "email": "lena.fischer@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fo",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "7272bb7e-49be-4f0d-b929-a29bc55afd7d",
          "name": "Claudia Richter",
          "email": "claudia.richter@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "pu",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "@uuid",
          "name": "Katrina Livingston",
          "email": "katrina.livingston@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "pu",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "b14864ba-5665-4081-ad3a-5d79b9cd1a73",
          "name": "Sabine Wolf",
          "email": "sabine.wolf@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "pu",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "821b5148-a320-4215-b605-b146bf848f92",
          "name": "Thomas Klein",
          "email": "thomas.klein@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "pu",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "525b18ff-f1db-49d8-992b-be2a6e6512ce",
          "name": "Anna Schulz",
          "email": "anna.schulz@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "@uuid",
          "name": "Clara Reeves",
          "email": "clara.reeves@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "00fce8f6-b8ec-44fa-a2e1-01a21d626f7b",
          "name": "David Schmid",
          "email": "david.schmid@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "087eaa72-b8ba-4ee9-b363-2aa1bb7e0545",
          "name": "Elias Vogel",
          "email": "elias.vogel@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "6dab434e-df93-479c-8d78-315f63f8d526",
          "name": "Emma Neumann",
          "email": "emma.neumann@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "@uuid",
          "name": "Gregg Simon",
          "email": "gregg.simon@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "932c3312-0652-42ce-a662-6d28b15e793c",
          "name": "Hannah Werner",
          "email": "hannah.werner@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "b76218af-92e2-4733-bf76-32c184c43b2f",
          "name": "Jan Schmitt",
          "email": "jan.schmitt@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "82cc67cb-586a-473c-ad87-54d1c82f7a37",
          "name": "Laura Koch",
          "email": "laura.koch@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "c60d487c-4b72-4df5-aacd-9c0825b6ab94",
          "name": "Lea Lehmann",
          "email": "lea.lehmann@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "@uuid",
          "name": "Lela Vaughn",
          "email": "lela.vaughn@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "@date('within 1 minute from now')"
        },
        {
          "id": "432bba88-48f7-4b07-b927-69294fbeb4e2",
          "name": "Leon Schwarz",
          "email": "leon.schwarz@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "5b562a85-00d0-4f8a-b04c-3b754280c317",
          "name": "Lukas Braun",
          "email": "lukas.braun@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "50eda1de-8acd-4505-b30a-4455b77fe062",
          "name": "Marie Zimmermann",
          "email": "marie.zimmermann@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "ed029b63-59d5-4332-8b6d-f335fa44ab71",
          "name": "Mia Kaiser",
          "email": "mia.kaiser@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "156d0b6a-4310-4da1-a6b8-7769649fc7bd",
          "name": "Niklas Meier",
          "email": "niklas.meier@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "8ee60acd-9f61-413b-b613-6eeb43f59e50",
          "name": "Nina Fuchs",
          "email": "nina.fuchs@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "156fe894-8f20-48aa-8696-910d81279ccd",
          "name": "Paul Hartmann",
          "email": "paul.hartmann@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "a6d577a8-c3cb-44ce-9513-5665f6ffbcde",
          "name": "Sophie Krause",
          "email": "sophie.krause@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "06376ed2-2d43-4541-a453-63c95d0c1c33",
          "name": "Tim Lange",
          "email": "tim.lange@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "2026-01-01T00:00:00.000Z"
        },
        {
          "id": "@uuid",
          "name": "Virgil Rivers",
          "email": "virgil.rivers@lufthansa.com",
          "operatorId": "40b1b34e-aea1-4cec-acbe-f2bf97c06d7d",
          "role": "fa",
          "createdAt": "@date('within 1 minute from now')"
        }
      ]
      """
    And I set database to initial state
