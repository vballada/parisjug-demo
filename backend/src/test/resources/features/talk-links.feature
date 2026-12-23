# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-295
  Scenario: Anyone lists the talk links
    When anyone lists the talk links
    Then the response status is 200
    And every talk link has an id, a label and a url

  @APP-296
  Scenario: The talk links are served in display order from startup
    When anyone lists the talk links
    Then the talk links are exactly, in this order:
      | label                  | url                                         |
      | OpenSpec documentation | https://github.com/Fission-AI/OpenSpec      |
      | The demo repository    | https://github.com/vballada/parisjug-demo   |
      | The slides             | https://vballada.github.io/parisjug-slides/ |
