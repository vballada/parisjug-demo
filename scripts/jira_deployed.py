"""After a successful deployment: move the delivered stories to Done, and the Epic once all its stories are.

Usage: python3 scripts/jira_deployed.py --commit abc1234 --range <before>..<after>
The delivered stories are the Epic's children whose key appears in the messages of the deployed commits
(branch names and pull request titles start with the key, e.g. "Merge pull request #12 from you/APP-61-…").
Needs JIRA_* (see jira_client.py), DEMO_EPIC_KEY and APP_URL.
"""
import argparse
import datetime as dt
import os
import re
import subprocess

from jira_client import Jira, adf

ap = argparse.ArgumentParser()
ap.add_argument("--commit", required=True)
ap.add_argument("--range", help="git range of the deployed commits; without it, no story is matched")
a = ap.parse_args()

jira = Jira()
epic = os.environ["DEMO_EPIC_KEY"]
project = epic.split("-")[0]
url = os.environ.get("APP_URL", "").rstrip("/")
now = dt.datetime.now(dt.timezone.utc).strftime("%H:%M UTC")
deployed = f"🚀 Deployed to production at {now} — commit {a.commit} — {url}"


def is_done(issue):
    return issue["fields"]["status"]["statusCategory"]["key"] == "done"


def move_to_done(key):
    transitions = jira.get(f"/rest/api/3/issue/{key}/transitions")["transitions"]
    done = next((t for t in transitions if t["to"]["statusCategory"]["key"] == "done"), None)
    if done:
        jira.post(f"/rest/api/3/issue/{key}/transitions", {"transition": {"id": done["id"]}})
    return done["to"]["name"] if done else None


messages = ""
if a.range:
    messages = subprocess.run(["git", "log", "--format=%B", a.range],
                              capture_output=True, text=True, check=True).stdout
mentioned = set(re.findall(rf"\b{re.escape(project)}-\d+\b", messages))

stories = jira.search(f"parent = {epic}", fields="summary,status")
delivered = [s["key"] for s in stories if s["key"] in mentioned]
if not delivered:
    # A deploy that delivers no story of the Epic (a chore, a fix) says nothing in Jira and never closes it:
    # an Epic with no story yet would otherwise look "all done".
    print(f"No story of {epic} in the deployed commits: nothing to tell Jira.")
    raise SystemExit(0)
for key in delivered:
    jira.post(f"/rest/api/3/issue/{key}/comment", {"body": adf(deployed)})
    status = move_to_done(key)
    print(f"{key}: commented" + (f" and moved to {status}" if status else " (no transition to a done status)"))

# Statuses after the moves above.
stories = jira.search(f"parent = {epic}", fields="summary,status")
remaining = [s["key"] for s in stories if not is_done(s)]
summary = f"Delivered: {', '.join(delivered) or 'no story of this Epic'}."
if remaining:
    summary += f" Remaining: {', '.join(remaining)}."
jira.post(f"/rest/api/3/issue/{epic}/comment", {"body": adf(f"{deployed}/links", summary)})

if remaining:
    print(f"{epic}: commented, stays open (left: {', '.join(remaining)})")
elif jira.get(f"/rest/api/3/issue/{epic}?fields=status")["fields"]["status"]["statusCategory"]["key"] == "done":
    print(f"{epic}: commented (already done)")
else:
    status = move_to_done(epic)
    print(f"{epic}: commented" + (f" and moved to {status}" if status else " (no transition to a done status)"))
