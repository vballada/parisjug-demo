# One scenario per OpenSpec scenario (backend/openspec/specs/talk-links/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Talk links

  @APP-177
  Scenario: Fresh start serves the three links of the talk
    When anyone lists the talk links
    Then the talk links are served with status 200
    And the talk links are exactly, in this order:
      | position | label                  | url                                         |
      | 1        | OpenSpec documentation | https://github.com/Fission-AI/OpenSpec      |
      | 2        | The demo repository    | https://github.com/vballada/parisjug-demo   |
      | 3        | The slides             | https://vballada.github.io/parisjug-slides/ |

  @APP-179
  Scenario: Talk links are sorted by position
    Given only these talk links, stored in this order:
      | position | label  | url                        |
      | 3        | Third  | https://example.org/third  |
      | 1        | First  | https://example.org/first  |
      | 2        | Second | https://example.org/second |
    When anyone lists the talk links
    Then the talk links are exactly, in this order:
      | position | label  | url                        |
      | 1        | First  | https://example.org/first  |
      | 2        | Second | https://example.org/second |
      | 3        | Third  | https://example.org/third  |
