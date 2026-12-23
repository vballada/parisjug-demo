# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-315
  Scenario: Anyone lists the talk links
    When anyone lists the talk links
    Then the talk links are answered with status 200
    And the talk links are exactly, in this order:
      | label                  | url                                         |
      | OpenSpec documentation | https://github.com/Fission-AI/OpenSpec      |
      | The demo repository    | https://github.com/vballada/parisjug-demo   |
      | The slides             | https://vballada.github.io/parisjug-slides/ |
