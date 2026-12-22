# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-133
  Scenario: Anyone lists the talk links
    When anyone lists the talk links
    Then the response status is 200
    And the talk links are, in order:
      | label                  | url                                         |
      | OpenSpec documentation | https://github.com/Fission-AI/OpenSpec      |
      | The demo repository    | https://github.com/vballada/parisjug-demo   |
      | The slides             | https://vballada.github.io/parisjug-slides/ |

  @APP-136
  Scenario: Each QR code opens its link
    When anyone lists the talk links
    Then there are 3 talk links
    And the QR code of each talk link is an SVG data URI that decodes to its URL
