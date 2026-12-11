"""After a successful deployment: comment on the demo Epic and move it to Done.

Usage: python3 scripts/jira_deployed.py --commit abc1234
Needs JIRA_* (see jira_client.py), DEMO_EPIC_KEY and APP_URL.
"""
import argparse
import datetime as dt
import os

from jira_client import Jira, adf

ap = argparse.ArgumentParser()
ap.add_argument("--commit", required=True)
a = ap.parse_args()

jira = Jira()
epic = os.environ["DEMO_EPIC_KEY"]
url = os.environ.get("APP_URL", "").rstrip("/")
now = dt.datetime.now(dt.timezone.utc).strftime("%H:%M UTC")
jira.post(f"/rest/api/3/issue/{epic}/comment",
          {"body": adf(f"🚀 Deployed to production at {now} — commit {a.commit} — {url}/links")})
transitions = jira.get(f"/rest/api/3/issue/{epic}/transitions")["transitions"]
done = next((t for t in transitions if t["to"]["statusCategory"]["key"] == "done"), None)
if done:
    jira.post(f"/rest/api/3/issue/{epic}/transitions", {"transition": {"id": done["id"]}})
    print(f"{epic}: commented and moved to {done['to']['name']}")
else:
    print(f"{epic}: commented (no transition to a done status available)")
