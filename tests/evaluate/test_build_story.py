"""The build story's numbers and diagrams match their sources."""

import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def test_numbers_match_eval_results() -> None:
    run = subprocess.run(
        [sys.executable, str(ROOT / "scripts" / "build_story.py"), "--check"],
        capture_output=True,
        text=True,
        check=False,
    )
    assert run.returncode == 0, run.stdout + run.stderr


def test_diagrams_were_rendered_from_the_current_doc() -> None:
    doc = (ROOT / "docs" / "how-it-was-built.md").read_text(encoding="utf-8")
    found = re.findall(r"<!-- diagram: (\w+) -->\n```mermaid\n(.*?)```", doc, re.S)
    sources = [{"name": name, "src": src.strip()} for name, src in found]
    # the same bytes as JSON.stringify in frontend/scripts/render-diagrams.mjs
    text = json.dumps(sources, ensure_ascii=False, separators=(",", ":"))
    digest = hashlib.sha256(text.encode("utf-8")).hexdigest()[:16]
    rendered = json.loads(
        (ROOT / "frontend" / "lib" / "content" / "diagrams.json").read_text(encoding="utf-8")
    )
    assert rendered["hash"] == digest, "run pnpm diagrams in frontend/"
