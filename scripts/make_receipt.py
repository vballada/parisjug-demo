"""Build run/receipt.json: the proof, shown on the /links page, that the feature was shipped during the talk.

Usage: python3 scripts/make_receipt.py run/receipt.json --cucumber <cucumber.json> --junit <junit.xml> --run-url <url>
Reads (all optional): JIRA_* + DEMO_EPIC_KEY for the start time and the change's Jira keys.
The diff is measured against the git tag "demo-baseline" (the app as it was before the talk).
"""
import argparse
import datetime as dt
import json
import os
import pathlib
import re
import subprocess
import xml.etree.ElementTree as ET


def git(*args):
    return subprocess.run(["git", *args], capture_output=True, text=True).stdout.strip()


def cucumber_counts(path):
    try:
        features = json.loads(pathlib.Path(path).read_text())
    except (OSError, ValueError):
        return None
    total = passed = 0
    for f in features:
        for scenario in f.get("elements", []):
            if scenario.get("type") == "background":
                continue
            total += 1
            steps = scenario.get("steps", [])
            passed += all(s["result"]["status"] == "passed" for s in steps)
    return {"passed": passed, "total": total}


def junit_counts(path):
    try:
        root = ET.parse(path).getroot()
    except (OSError, ET.ParseError):
        return None
    cases = root.iter("testcase")
    total = passed = 0
    for c in cases:
        total += 1
        passed += not any(child.tag in ("failure", "error", "skipped") for child in c)
    return {"passed": passed, "total": total}


def started_at(jira, epic):
    """When the Epic went to 'In Progress' (the orchestrator does it at 'ship epic'), else when it was created."""
    issue = jira.get(f"/rest/api/3/issue/{epic}?expand=changelog&fields=created")
    for history in issue.get("changelog", {}).get("histories", []):
        for item in history["items"]:
            if item["field"] == "status" and item.get("toString", "").lower() in ("in progress", "en cours"):
                return history["created"]
    return issue["fields"]["created"]


def tasks_for(keys):
    """Ticked / total checkboxes in the tasks.md of the OpenSpec changes that mention one of the keys."""
    done = total = 0
    roots = ("openspec", "backend/openspec", "frontend/openspec")  # Epic, back story, front story
    for tasks in (t for r in roots for t in pathlib.Path(r, "changes").rglob("tasks.md")):
        proposal = tasks.parent / "proposal.md"
        text = proposal.read_text() if proposal.exists() else ""
        if keys and not any(k in text for k in keys):
            continue
        for line in tasks.read_text().splitlines():
            m = re.match(r"\s*- \[( |x|X)\]", line)
            if m:
                total += 1
                done += m.group(1).lower() == "x"
    return {"done": done, "total": total}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("out")
    ap.add_argument("--cucumber")
    ap.add_argument("--junit")
    ap.add_argument("--run-url")
    a = ap.parse_args()

    epic = os.environ.get("DEMO_EPIC_KEY", "")
    keys, start = [epic] if epic else [], None
    if epic and os.environ.get("JIRA_API_TOKEN"):
        from jira_client import Jira
        jira = Jira()
        keys = jira.family(epic)
        start = started_at(jira, epic)

    base = "demo-baseline" if git("tag", "--list", "demo-baseline") else ""
    stat = git("diff", "--shortstat", f"{base}..HEAD") if base else ""
    nums = {k: int(v) for v, k in re.findall(r"(\d+) (file|insertion|deletion)", stat)}
    prs = sorted(set(re.findall(r"#(\d+)", git("log", "--merges", "--format=%s", f"{base}..HEAD") if base else "")), key=int)

    receipt = {
        "epic": epic or None,
        "jiraKeys": keys,
        "startedAt": start,
        "builtAt": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "commit": git("rev-parse", "--short=7", "HEAD"),
        "pullRequests": [int(p) for p in prs],
        "runUrl": a.run_url,
        "tests": {"back": cucumber_counts(a.cucumber) if a.cucumber else None,
                  "front": junit_counts(a.junit) if a.junit else None},
        "tasks": tasks_for(keys),
        "diff": {"files": nums.get("file", 0), "insertions": nums.get("insertion", 0),
                 "deletions": nums.get("deletion", 0)} if base else None,
    }
    out = pathlib.Path(a.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(receipt, indent=2) + "\n")


if __name__ == "__main__":
    main()
