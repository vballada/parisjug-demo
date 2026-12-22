# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-271
  Scenario: Anyone lists the talk links
    When anyone lists the talk links
    Then the talk links are returned with status 200
    And the talk links are, in order:
      | label                  | url                                         | position |
      | OpenSpec documentation | https://github.com/Fission-AI/OpenSpec      | 1        |
      | The demo repository    | https://github.com/vballada/parisjug-demo   | 2        |
      | The slides             | https://vballada.github.io/parisjug-slides/ | 3        |
