# One scenario per OpenSpec scenario (backend/openspec/specs/banner-messages/spec.md),
# tagged with the key of its Xray Test so CI results land on the right test in Jira.
Feature: Banner messages

  @APP-43
  Scenario: Admin creates a message
    When an admin creates the message "Deploy tonight at 22:00"
    Then the message is created
    And the active messages contain "Deploy tonight at 22:00"

  @APP-44
  Scenario: Non-admin is rejected
    When a non-admin creates the message "Free pizza for everyone"
    Then the request is refused with status 403
    And the active messages do not contain "Free pizza for everyone"

  @APP-45
  Scenario: Expired message is hidden
    Given an active message "Still valid"
    And an expired message "Old news"
    When anyone lists the active messages
    Then the active messages contain "Still valid"
    And the active messages do not contain "Old news"
