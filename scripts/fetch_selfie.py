"""Download the most recent image attached to the demo Epic into <out_dir>/selfie.<ext>.

Usage: python3 scripts/fetch_selfie.py run/
Needs JIRA_* (see jira_client.py) and DEMO_EPIC_KEY. Does nothing if no image is attached.
"""
import os
import pathlib
import sys

from jira_client import Jira

out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "run")
out.mkdir(parents=True, exist_ok=True)
jira = Jira()
epic = os.environ["DEMO_EPIC_KEY"]
attachments = jira.get(f"/rest/api/3/issue/{epic}?fields=attachment")["fields"].get("attachment", [])
images = sorted((a for a in attachments if a.get("mimeType", "").startswith("image/")), key=lambda a: a["created"])
if not images:
    print(f"No image attached to {epic}: the page will show the receipt without a photo.")
    sys.exit(0)
latest = images[-1]
ext = {"image/png": "png", "image/webp": "webp"}.get(latest["mimeType"], "jpg")
target = out / f"selfie.{ext}"
target.write_bytes(jira.request("GET", latest["content"], raw=True))
(out / "selfie.json").write_text(f'{{"file": "selfie.{ext}", "takenAt": "{latest["created"]}"}}\n')
print(f"Selfie: {latest['filename']} attached at {latest['created']} -> {target}")
