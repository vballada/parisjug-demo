"""Create one Xray Cloud Test and print its key (used by the openspec-acceptance-tests skill).

  python3 scripts/xray_create_test.py --type Cucumber --summary "Admin creates a message" \
      --definition $'When an admin creates the message "Hi"\nThen the message is created'
  python3 scripts/xray_create_test.py --type Generic --summary "Banner shows the active messages" \
      --definition "Playwright: frontend/e2e/banner.spec.ts > Banner shows the active messages"

Xray Cloud sets the Test type and its Gherkin only through its own API, not through Jira fields: that is
why this goes through GraphQL. The "tests" link to the story is created afterwards with the Jira MCP.

Environment: XRAY_CLIENT_ID / XRAY_CLIENT_SECRET, read from the environment or from the .env of the main
checkout (also found from a git worktree). JIRA_PROJECT_KEY (default APP). Prints only the key.
"""
import argparse
import json
import os
import pathlib
import subprocess
import sys
import urllib.error
import urllib.request

XRAY = "https://xray.cloud.getxray.app/api/v2"


def load_dotenv():
    """XRAY_* from <main checkout>/.env, without overriding the environment."""
    try:
        common = subprocess.run(["git", "rev-parse", "--path-format=absolute", "--git-common-dir"],
                                capture_output=True, text=True, check=True).stdout.strip()
    except (OSError, subprocess.CalledProcessError):
        return
    env = pathlib.Path(common).parent / ".env"
    if not env.is_file():
        return
    for line in env.read_text().splitlines():
        key, sep, value = line.strip().partition("=")
        if sep and key.startswith("XRAY_") and key not in os.environ:
            os.environ[key] = value.strip().strip("'\"")


def post(url, body, token=None):
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(url, data=json.dumps(body).encode(), headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        sys.exit(f"Xray {url.rsplit('/', 1)[-1]} failed: {e.code} {e.read().decode(errors='replace')[:300]}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--type", required=True, choices=["Cucumber", "Generic"])
    ap.add_argument("--summary", required=True, help="the scenario title")
    ap.add_argument("--definition", required=True,
                    help="Cucumber: the Given/When/Then steps; Generic: where the automated test lives")
    ap.add_argument("--project", default=os.environ.get("JIRA_PROJECT_KEY", "APP"))
    a = ap.parse_args()

    load_dotenv()
    if not os.environ.get("XRAY_CLIENT_ID") or not os.environ.get("XRAY_CLIENT_SECRET"):
        sys.exit("XRAY_CLIENT_ID / XRAY_CLIENT_SECRET missing (environment or .env of the main checkout)")
    token = post(f"{XRAY}/authenticate", {"client_id": os.environ["XRAY_CLIENT_ID"],
                                         "client_secret": os.environ["XRAY_CLIENT_SECRET"]})

    field = "gherkin" if a.type == "Cucumber" else "unstructured"
    query = ("mutation($summary: String!, $definition: String!, $project: String!) {"
             f' createTest(testType: {{name: "{a.type}"}}, {field}: $definition,'
             "  jira: {fields: {summary: $summary, project: {key: $project}}})"
             " { test { jira(fields: [\"key\"]) } warnings } }")
    result = post(f"{XRAY}/graphql", {"query": query, "variables": {
        "summary": a.summary, "definition": a.definition, "project": a.project}}, token)
    if result.get("errors"):
        sys.exit(f"Xray createTest failed: {result['errors']}")
    created = result["data"]["createTest"]
    for warning in created.get("warnings") or []:
        print(f"warning: {warning}", file=sys.stderr)
    print(created["test"]["jira"]["key"])


if __name__ == "__main__":
    main()
