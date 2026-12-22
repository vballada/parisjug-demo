# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-255
  Scenario: Anyone lists the talk links
    When anyone lists the talk links
    Then the response status is 200

  @APP-254
  Scenario: Talk links are in display order
    When anyone lists the talk links
    Then the talk links are, in this order:
      | id                                   | title                  | url                                         |
      | 1b6f0c1e-3a52-4d7e-9c41-5f0a8e2d7b01 | OpenSpec documentation | https://github.com/Fission-AI/OpenSpec      |
      | 1b6f0c1e-3a52-4d7e-9c41-5f0a8e2d7b02 | The demo repository    | https://github.com/vballada/parisjug-demo   |
      | 1b6f0c1e-3a52-4d7e-9c41-5f0a8e2d7b03 | The slides             | https://vballada.github.io/parisjug-slides/ |
