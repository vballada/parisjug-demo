"""Fill a personal Jira Cloud site for the demo.

  python3 scripts/jira_seed.py baseline   # the past: story APP-42 (Done) + its Xray Tests APP-43..46
  python3 scripts/jira_seed.py epic       # the talk: Epic APP-60 "Talk page" + 2 stories (back, front)

Keys are aligned on the slides (APP-42, APP-60) by burning issue numbers: the script creates and deletes
placeholder issues until the next key is the expected one. Use --no-align to keep Jira's next numbers,
e.g. for an extra rehearsal Epic.

Environment: JIRA_BASE_URL, JIRA_EMAIL, JIRA_API_TOKEN (see jira_client.py), JIRA_PROJECT_KEY (default APP),
XRAY_CLIENT_ID / XRAY_CLIENT_SECRET (baseline only: Cucumber Tests are created through the Xray API).
"""
import argparse
import json
import os
import pathlib
import re
import sys
import urllib.request

from jira_client import Jira, adf

PROJECT = os.environ.get("JIRA_PROJECT_KEY", "APP")
ROOT = pathlib.Path(__file__).resolve().parent.parent


def create(jira, issuetype, summary, description=None, parent=None):
    fields = {"project": {"key": PROJECT}, "issuetype": {"name": issuetype}, "summary": summary}
    if description:
        fields["description"] = adf(description)
    if parent:
        fields["parent"] = {"key": parent}
    return jira.post("/rest/api/3/issue", {"fields": fields})["key"]


def number(key):
    return int(key.split("-")[1])


def align(jira, target):
    """Burn issue numbers so that the next created issue gets PROJECT-<target>."""
    while True:
        key = create(jira, "Task", "placeholder (deleted by jira_seed.py)")
        jira.request("DELETE", f"/rest/api/3/issue/{key}")
        n = number(key)
        if n == target - 1:
            return
        if n >= target:
            sys.exit(f"Jira is already past {PROJECT}-{target} (last number: {n}). Use --no-align.")


def move_to_done(jira, key):
    for t in jira.get(f"/rest/api/3/issue/{key}/transitions")["transitions"]:
        if t["to"]["statusCategory"]["key"] == "done":
            jira.post(f"/rest/api/3/issue/{key}/transitions", {"transition": {"id": t["id"]}})
            return


def link_test(jira, test, requirement):
    """Xray coverage link: '<requirement> is tested by <test>'. Checks the direction and fixes it if needed."""
    jira.post("/rest/api/3/issueLink", {"type": {"name": "Test"},
                                         "inwardIssue": {"key": test}, "outwardIssue": {"key": requirement}})
    links = jira.get(f"/rest/api/3/issue/{requirement}?fields=issuelinks")["fields"]["issuelinks"]
    for link in links:
        if link.get("outwardIssue", {}).get("key") == test:  # reads "<requirement> tests <test>": wrong way
            jira.request("DELETE", f"/rest/api/3/issueLink/{link['id']}")
            jira.post("/rest/api/3/issueLink", {"type": {"name": "Test"},
                                                 "inwardIssue": {"key": requirement}, "outwardIssue": {"key": test}})


def xray_token():
    body = json.dumps({"client_id": os.environ["XRAY_CLIENT_ID"],
                       "client_secret": os.environ["XRAY_CLIENT_SECRET"]}).encode()
    req = urllib.request.Request("https://xray.cloud.getxray.app/api/v2/authenticate", data=body,
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def xray_create_test(token, summary, test_type, definition):
    """Creates a Test through the Xray GraphQL API (Cucumber Tests need their Gherkin there)."""
    field = "gherkin" if test_type == "Cucumber" else "unstructured"
    query = ("mutation($summary: String!, $definition: String!, $project: String!) {"
             f' createTest(testType: {{name: "{test_type}"}}, {field}: $definition,'
             '  jira: {fields: {summary: $summary, project: {key: $project}}})'
             ' { test { jira(fields: ["key"]) } warnings } }')
    body = json.dumps({"query": query, "variables": {"summary": summary, "definition": definition,
                                                       "project": PROJECT}}).encode()
    req = urllib.request.Request("https://xray.cloud.getxray.app/api/v2/graphql", data=body,
                                 headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"})
    with urllib.request.urlopen(req, timeout=60) as r:
        result = json.loads(r.read())
    if result.get("errors"):
        sys.exit(f"Xray createTest failed: {result['errors']}")
    return result["data"]["createTest"]["test"]["jira"]["key"]


def scenarios():
    """(key tag, name, gherkin steps) for each scenario of the back-end feature file."""
    text = (ROOT / "backend/src/test/resources/features/banner-messages.feature").read_text()
    out = []
    for m in re.finditer(r"@(\w+-\d+)\s*\n\s*Scenario: (.+)\n((?:\s+(?:Given|When|Then|And|But) .+\n?)+)", text):
        steps = "\n".join(line.strip() for line in m.group(3).strip().splitlines())
        out.append((m.group(1), m.group(2).strip(), steps))
    return out


def baseline(jira, do_align):
    if do_align:
        align(jira, 42)
    story = create(jira, "Story", "Implement the CRUD for information banner",
                   "Information banner on top of every page, managed by an admin.\n"
                   "Spec: openspec/specs/banner-messages/spec.md")
    print(f"Story {story}")
    token = xray_token()
    for tag, name, steps in scenarios():
        key = xray_create_test(token, name, "Cucumber", steps)
        link_test(jira, key, story)
        print(f"  Cucumber Test {key} (feature tag @{tag}) — {name}")
        if key != tag:
            print(f"  ⚠ tag mismatch: rename @{tag} to @{key} in the feature file")
    key = xray_create_test(token, "Banner shows the active messages", "Generic",
                           "Playwright: frontend/e2e/banner.spec.ts")
    link_test(jira, key, story)
    print(f"  Playwright Test {key} (test_key annotation APP-46)")
    move_to_done(jira, story)


EPIC = ("Talk page",
        "A /links page for the Paris JUG audience, shipped live during the talk.\n"
        "It shows: the useful links of the talk, the photo attached to this Epic, and the run receipt.\n"
        "Links:\n"
        "- OpenSpec documentation: https://github.com/Fission-AI/OpenSpec\n"
        "- The demo repository: <your GitHub repo URL>\n"
        "- The slides: <your slides URL>\n"
        "The receipt and the photo are produced by the CI: /run/receipt.json, /run/selfie.json "
        "(+ the image it names), and /actuator/info gives live.since.\n"
        "Contract: GET /v1/talk-links in api/openapi.yaml, written with this Epic's OpenSpec change, "
        "before the stories start.")
# One story per side, each a vertical slice with its own acceptance scenarios.
# The back-end layers (migration, repository, service, controller) are tasks of the OpenSpec change, not stories.
STORIES = [
    ("Back", "Talk links API",
     "Public GET /v1/talk-links: the links of the talk (label, url, position), ordered by position, "
     "inserted at startup by a Liquibase changeset. Implements the contract of the Epic."),
    ("Front", "Talk page",
     "Page /links with the links (GET /v1/talk-links), the photo attached to the Epic and the run receipt; "
     "add Links to the sidebar."),
]


def epic(jira, do_align):
    if do_align:
        align(jira, 60)
    key = create(jira, "Epic", *EPIC)
    print(f"Epic {key} — {EPIC[0]}")
    for side, summary, description in STORIES:
        child = create(jira, "Story", f"[{side}] {summary}", description, parent=key)
        print(f"  Story {child} — [{side}] {summary}")
    print(f"\nNext: gh variable set DEMO_EPIC_KEY --body {key}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("what", choices=["baseline", "epic"])
    ap.add_argument("--no-align", action="store_true", help="keep Jira's next issue numbers")
    a = ap.parse_args()
    jira = Jira()
    (baseline if a.what == "baseline" else epic)(jira, not a.no_align)


if __name__ == "__main__":
    main()
