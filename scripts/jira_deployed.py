"""After a successful deployment: move the delivered stories to Done, and the Epic once all its stories are.

Usage: python3 scripts/jira_deployed.py --commit abc1234 --range <live-before>..<after> [--dry-run]
The delivered stories are the Epic's children, not Done yet, whose key appears in the messages of the deployed
commits (branch names and pull request titles start with the key, e.g. "Merge pull request #12 from you/APP-61-…").
The CI starts the range at the commit that was live before the deploy (scripts/deploy_range.sh), so a deploy
cancelled by a newer merge has its stories moved by the next one; stories already Done are left alone.
--dry-run reads Jira but only prints the comments and transitions it would make.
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
ap.add_argument("--dry-run", action="store_true", help="read Jira, print what would change, change nothing")
a = ap.parse_args()

jira = Jira()
epic = os.environ["DEMO_EPIC_KEY"]
project = epic.split("-")[0]
url = os.environ.get("APP_URL", "").rstrip("/")
now = dt.datetime.now(dt.timezone.utc).strftime("%H:%M UTC")
deployed = f"🚀 Deployed to production at {now} — commit {a.commit} — {url}"


def is_done(issue):
    return issue["fields"]["status"]["statusCategory"]["key"] == "done"


def comment(key, body):
    if a.dry_run:
        print(f"[dry run] would comment on {key}: {body!r}")
    else:
        jira.post(f"/rest/api/3/issue/{key}/comment", {"body": body})


def move_to_done(key):
    transitions = jira.get(f"/rest/api/3/issue/{key}/transitions")["transitions"]
    done = next((t for t in transitions if t["to"]["statusCategory"]["key"] == "done"), None)
    if done and a.dry_run:
        print(f"[dry run] would move {key} to {done['to']['name']}")
    elif done:
        jira.post(f"/rest/api/3/issue/{key}/transitions", {"transition": {"id": done["id"]}})
    return done["to"]["name"] if done else None


messages = ""
if a.range:
    messages = subprocess.run(["git", "log", "--format=%B", a.range],
                              capture_output=True, text=True, check=True).stdout
mentioned = set(re.findall(rf"\b{re.escape(project)}-\d+\b", messages))

stories = jira.search(f"parent = {epic}", fields="summary,status")
already = [s["key"] for s in stories if s["key"] in mentioned and is_done(s)]
if already:
    print(f"Already done, left alone: {', '.join(already)}")
delivered = [s["key"] for s in stories if s["key"] in mentioned and not is_done(s)]
if not delivered:
    # A deploy that delivers no story of the Epic (a chore, a fix) says nothing in Jira and never closes it:
    # an Epic with no story yet would otherwise look "all done".
    print(f"No story of {epic} in the deployed commits: nothing to tell Jira.")
    raise SystemExit(0)
for key in delivered:
    comment(key, adf(deployed))
    status = move_to_done(key)
    print(f"{key}: commented" + (f" and moved to {status}" if status else " (no transition to a done status)"))

# Statuses after the moves above.
stories = jira.search(f"parent = {epic}", fields="summary,status")
# (In a dry run nothing moved: count the delivered stories as done.)
remaining = [s["key"] for s in stories if not is_done(s) and not (a.dry_run and s["key"] in delivered)]
summary = f"Delivered: {', '.join(delivered) or 'no story of this Epic'}."
if remaining:
    summary += f" Remaining: {', '.join(remaining)}."
comment(epic, adf(f"{deployed}/links", summary))

if remaining:
    print(f"{epic}: commented, stays open (left: {', '.join(remaining)})")
elif jira.get(f"/rest/api/3/issue/{epic}?fields=status")["fields"]["status"]["statusCategory"]["key"] == "done":
    print(f"{epic}: commented (already done)")
else:
    status = move_to_done(epic)
    print(f"{epic}: commented" + (f" and moved to {status}" if status else " (no transition to a done status)"))
