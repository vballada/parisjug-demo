# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-219
  Scenario: Anyone lists the talk links
    When anyone lists the talk links
    Then the talk links response status is 200
    And the talk links response is a JSON array

  @APP-220
  Scenario: The three links of the talk are returned in order
    When anyone lists the talk links
    Then the talk links are exactly, in this order:
      | position | label                  | url                                         |
      | 1        | OpenSpec documentation | https://github.com/Fission-AI/OpenSpec      |
      | 2        | The demo repository    | https://github.com/vballada/parisjug-demo   |
      | 3        | The slides             | https://vballada.github.io/parisjug-slides/ |
