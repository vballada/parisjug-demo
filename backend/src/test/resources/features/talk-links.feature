# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-94
  Scenario: Anyone lists the talk links
    When anyone lists the talk links
    Then the response status is 200
    And the talk links are, in this order:
      | id                                   | title                  | url                                         | position |
      | 3b8e1f0a-6c2d-4e5f-9a1b-0c2d3e4f5a61 | OpenSpec documentation | https://github.com/Fission-AI/OpenSpec      | 1        |
      | 4c9f2a1b-7d3e-4f60-8b2c-1d3e4f5a6b72 | The demo repository    | https://github.com/vballada/parisjug-demo   | 2        |
      | 5da03b2c-8e4f-4071-9c3d-2e4f5a6b7c83 | The slides             | https://vballada.github.io/parisjug-slides/ | 3        |

  @APP-95
  Scenario: QR code encodes the link URL
    When anyone gets the QR code of each talk link
    Then each QR code answer has status 200 and content type "image/svg+xml"
    And each QR code decodes to exactly its link's URL

  @APP-96
  Scenario: QR code of an unknown link
    When anyone gets the QR code of the talk link with id "00000000-0000-0000-0000-000000000000"
    Then the response status is 404

  @APP-97
  Scenario: QR code reads from a projected screen
    When anyone gets the QR code of the talk link "The slides"
    Then the response status is 200
    And the QR code has a quiet zone of at least 4 modules on every side
    And the QR code error correction level is M or higher
