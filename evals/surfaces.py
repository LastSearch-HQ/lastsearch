"""The three ways to call verify: REST, the Python SDK and the MCP server.

Each returns the same plain dict (the API's `result` object) so results can be
compared field by field across surfaces.
"""
from __future__ import annotations

import json
import os
import subprocess
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_BASE = "https://lastsearch.ai/api"


class SurfaceError(RuntimeError):
    pass


class Rest:
    name = "rest"

    def __init__(self, base: str, key: str | None):
        self.base, self.key = base.rstrip("/"), key

    def verify(self, request: dict) -> dict:
        req = urllib.request.Request(
            f"{self.base}/verify",
            data=json.dumps(request).encode(),
            headers={"content-type": "application/json", "user-agent": "lastsearch-evals", **({"x-api-key": self.key} if self.key else {})},
        )
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                data = json.load(r)
        except urllib.error.HTTPError as e:
            raise SurfaceError(f"HTTP {e.code}: {e.read().decode(errors='replace')[:300]}") from e
        if not data.get("success"):
            raise SurfaceError(data.get("error", "request failed"))
        return data["result"]

    def close(self) -> None:
        pass


class Sdk:
    name = "sdk"

    def __init__(self, base: str, key: str | None):
        try:
            from lastsearch import LastSearch
        except ImportError as e:  # pragma: no cover
            raise SurfaceError("the Python SDK is not installed: pip install -e packages/python-sdk") from e
        self.client = LastSearch(api_key=key or "ls_local", base_url=base)

    def verify(self, request: dict) -> dict:
        r = self.client.verify(
            request.get("text"), claims=request.get("claims"), sources=request.get("sources"), web=request.get("web"),
            context=request.get("context"), policy=request.get("policy"), depth=request.get("depth"),
        )
        return r.model_dump(exclude_none=True, exclude={"disclaimer"})

    def close(self) -> None:
        self.client.close()


class Mcp:
    """Drives the built MCP server over stdio, the way an agent host does."""

    name = "mcp"

    def __init__(self, base: str, key: str | None):
        entry = ROOT / "apps" / "mcp" / "dist" / "index.js"
        if not entry.exists():
            raise SurfaceError("MCP server is not built: npx pnpm --filter lastsearch build")
        env = {**os.environ, "LASTSEARCH_API_KEY": key or "ls_local", "LASTSEARCH_API_URL": base}
        self.proc = subprocess.Popen(["node", str(entry)], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, env=env, text=True, bufsize=1)
        self._id = 0
        self._rpc("initialize", {"protocolVersion": "2025-03-26", "capabilities": {}, "clientInfo": {"name": "lastsearch-evals", "version": "1"}})
        self._send({"jsonrpc": "2.0", "method": "notifications/initialized"})

    def _send(self, msg: dict) -> None:
        assert self.proc.stdin
        self.proc.stdin.write(json.dumps(msg) + "\n")
        self.proc.stdin.flush()

    def _rpc(self, method: str, params: dict) -> dict:
        self._id += 1
        self._send({"jsonrpc": "2.0", "id": self._id, "method": method, "params": params})
        assert self.proc.stdout
        while True:
            line = self.proc.stdout.readline()
            if not line:
                raise SurfaceError("the MCP server closed the connection")
            try:
                msg = json.loads(line)
            except json.JSONDecodeError:
                continue
            if msg.get("id") == self._id:
                if "error" in msg:
                    raise SurfaceError(str(msg["error"].get("message", msg["error"])))
                return msg["result"]

    def verify(self, request: dict) -> dict:
        res = self._rpc("tools/call", {"name": "verify", "arguments": request})
        text = res["content"][0]["text"]
        if res.get("isError"):
            raise SurfaceError(text[:300])
        body = json.loads(text[text.index("{"):])
        body.pop("disclaimer", None)
        return body

    def close(self) -> None:
        try:
            self.proc.terminate()
            self.proc.wait(timeout=5)
        except Exception:
            self.proc.kill()


SURFACES = {"rest": Rest, "sdk": Sdk, "mcp": Mcp}


def comparable(result: dict) -> dict:
    """What must be identical across surfaces: the decision and, per claim, the verdict, the correction and the quotes."""
    return {
        "decision": result.get("decision"),
        "claims": [
            {
                "verdict": c.get("verdict"),
                "correct_value": c.get("correct_value"),
                "confidence": c.get("confidence"),
                "quotes": [[s.get("url_or_doc_id"), s.get("locator"), s.get("quote")] for s in c.get("sources", [])],
            }
            for c in result.get("claims", [])
        ],
    }
