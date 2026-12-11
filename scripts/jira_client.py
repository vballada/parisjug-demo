"""Tiny Jira Cloud REST client (standard library only).

Configuration (environment):
  JIRA_BASE_URL   https://<your-site>.atlassian.net
  JIRA_EMAIL      the Atlassian account email
  JIRA_API_TOKEN  an API token from https://id.atlassian.com/manage-profile/security/api-tokens
"""
import base64
import json
import os
import urllib.error
import urllib.parse
import urllib.request


class Jira:
    def __init__(self):
        self.base = os.environ["JIRA_BASE_URL"].rstrip("/")
        creds = f'{os.environ["JIRA_EMAIL"]}:{os.environ["JIRA_API_TOKEN"]}'.encode()
        self.auth = "Basic " + base64.b64encode(creds).decode()

    def request(self, method, path, body=None, raw=False):
        url = path if path.startswith("http") else self.base + path
        data = json.dumps(body).encode() if body is not None else None
        req = urllib.request.Request(url, data=data, method=method)
        req.add_header("Authorization", self.auth)
        req.add_header("Accept", "application/json")
        if data is not None:
            req.add_header("Content-Type", "application/json")
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                payload = resp.read()
        except urllib.error.HTTPError as e:
            raise SystemExit(f"Jira {method} {path} failed: {e.code} {e.read().decode(errors='replace')[:500]}")
        if raw:
            return payload
        return json.loads(payload) if payload else None

    def get(self, path):
        return self.request("GET", path)

    def post(self, path, body):
        return self.request("POST", path, body)

    def search(self, jql, fields="summary,status"):
        q = urllib.parse.urlencode({"jql": jql, "fields": fields, "maxResults": 100})
        return self.get(f"/rest/api/3/search/jql?{q}").get("issues", [])

    def family(self, epic_key):
        """The Epic key and the keys of its child issues."""
        return [epic_key] + [i["key"] for i in self.search(f"parent = {epic_key}")]


def adf(*paragraphs):
    """Atlassian Document Format from plain-text paragraphs (lines starting with '- ' become a bullet list)."""
    content, bullets = [], []

    def flush():
        if bullets:
            content.append({"type": "bulletList", "content": [
                {"type": "listItem", "content": [{"type": "paragraph", "content": [{"type": "text", "text": b}]}]}
                for b in bullets]})
            bullets.clear()

    for p in paragraphs:
        for line in p.split("\n"):
            if line.startswith("- "):
                bullets.append(line[2:])
            else:
                flush()
                if line.strip():
                    content.append({"type": "paragraph", "content": [{"type": "text", "text": line}]})
    flush()
    return {"type": "doc", "version": 1, "content": content}
