Feature: Let Cloudflare keep the airport reads MyPreflight Maps makes

  Scenario Outline: A read the maps site makes may be kept
    When I send a "GET" request to "/api/v1/airport/<path>"
    Then the response status should be 200
    And the response header "Cloudflare-CDN-Cache-Control" should be "public, max-age=3600, stale-while-revalidate=86400"

    Examples:
      | path                                                  |
      | marker                                                |
      | 616cbdd7-ccfc-4687-8cf6-1e7236435046                  |
      | 616cbdd7-ccfc-4687-8cf6-1e7236435046/runway           |
      | 616cbdd7-ccfc-4687-8cf6-1e7236435046/terminal         |
      | 616cbdd7-ccfc-4687-8cf6-1e7236435046/parking-position |
      | 616cbdd7-ccfc-4687-8cf6-1e7236435046/gate             |
      | 616cbdd7-ccfc-4687-8cf6-1e7236435046/ground-map       |

  Scenario Outline: An error and an empty ground map may not be kept
    When I send a "GET" request to "/api/v1/airport/<path>"
    Then the response status should be <status>
    And the response should not have the header "Cloudflare-CDN-Cache-Control"

    Examples:
      | path                                            | status |
      | 00000000-0000-4000-8000-000000000000            | 404    |
      | 5c88ea21-f482-47ff-8b1f-3d0c9bbd6caf/ground-map | 200    |

  Scenario Outline: What only a signed-in user reads may not be kept
    Given I am signed in to MyPreflight Maps as "cabin crew"
    When I send a "GET" request to "/api/v1/airport/616cbdd7-ccfc-4687-8cf6-1e7236435046/<resource>"
    Then the response status should be 200
    And the response should not have the header "Cloudflare-CDN-Cache-Control"

    Examples:
      | resource |
      | weather  |
      | notam    |
      | closure  |
