"""Record prepared chat answers and the pages they cite, for the static showcase site.

    uv run python scripts/export_static_chat.py [--only ipo-id ...] [--max-pages 40]

For each showcase IPO this asks the running local app its suggested questions (the chips of the Ask
pane), keeps the real event stream of each answer (``/data/chat/<ipo>.json``, replayed by
``frontend/lib/sse.ts``), the trace behind it (``/data/traces/<id>.json``), and renders the pages
that the X-Ray facts and the answers cite (``/data/pages/<ipo>/<doc>/<n>.webp`` plus the word boxes
``/data/ipos/<ipo>/pages/<n>/words[.prospectus].json``). Nothing is edited by hand: the answers are
what the models said, with their ✅/⚠️/❌ checks. Resumable: questions already recorded are kept.

Run ``export_static_site.py`` first (it writes the X-Ray files this reads), with the API up.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import httpx

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "frontend" / "public" / "data"
PAGE_WIDTH = 800  # px; the viewer scales it to the pane
DOCS = ("rhp", "prospectus")


def key(q: str) -> str:
    """The lookup key of a question (same rule as ``questionKey`` in lib/api/static.ts)."""
    out = " ".join(q.strip().lower().split())
    return out.rstrip("?.! \t\n")


def write(rel: str, obj: object) -> None:
    """Write compact UTF-8 JSON under ``public/data``."""
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        json.dumps(obj, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
        newline="\n",
    )


def record(client: httpx.Client, ipo_id: str, question: str) -> list[dict]:  # type: ignore[type-arg]
    """Ask one question through the real chat and return its events as ``{"event", "data"}``."""
    events: list[dict] = []  # type: ignore[type-arg]
    body = {
        "ipo_id": ipo_id,
        "question": question,
        "language": "en",
        "source": "chip",
        "demo": False,
    }
    with client.stream("POST", "/api/chat", json=body, timeout=900) as r:
        r.raise_for_status()
        name = ""
        for line in r.iter_lines():
            if line.startswith("event:"):
                name = line[6:].strip()
            elif line.startswith("data:") and name:
                events.append({"event": name, "data": json.loads(line[5:].strip())})
                name = ""
    return events


def cited_pages(events: list[dict]) -> set[tuple[str, int]]:  # type: ignore[type-arg]
    """(doc, page) pairs an answer cites: the kept passages and every checked number's evidence."""
    out: set[tuple[str, int]] = set()
    for ev in events:
        d = ev["data"]
        if ev["event"] == "retrieval":
            for p in d.get("passages", []):
                out.update((p["doc"], n) for n in range(p["page_start"], p["page_end"] + 1))
        elif ev["event"] == "verdict" and d.get("evidence"):
            out.add((d["evidence"]["doc"], d["evidence"]["page"]))
    return out


def xray_pages(ipo_id: str) -> list[tuple[str, int]]:
    """(doc, page) of every X-Ray fact (and its prospectus companion), in field order."""
    path = OUT / "ipos" / ipo_id / "xray.json"
    pages: list[tuple[str, int]] = []
    if not path.exists():
        return pages
    for f in json.loads(path.read_text(encoding="utf-8")).get("fields", []):
        for src in (f.get("chosen") or {}, f.get("companion") or {}):
            doc = src.get("doc_type") or src.get("doc")
            if doc in DOCS and src.get("page"):
                pages.append((doc, int(src["page"])))
    return pages


def save_page(client: httpx.Client, ipo_id: str, doc: str, n: int) -> bool:
    """Write one page image and its word boxes; False when the API has no such page."""
    img = client.get(f"/api/ipos/{ipo_id}/pages/{n}", params={"doc": doc, "w": PAGE_WIDTH})
    if img.status_code != 200:
        return False
    dest = OUT / "pages" / ipo_id / doc / f"{n}.webp"
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_bytes(img.content)
    words = client.get(f"/api/ipos/{ipo_id}/pages/{n}/words", params={"doc": doc})
    if words.status_code == 200:
        suffix = "" if doc == "rhp" else f".{doc}"
        write(f"ipos/{ipo_id}/pages/{n}/words{suffix}.json", words.json())
    return True


def main() -> int:
    """CLI entry point."""
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--api", default="http://127.0.0.1:8000")
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--max-pages", type=int, default=40, help="cited pages kept per IPO")
    a = ap.parse_args()
    client = httpx.Client(base_url=a.api, timeout=120)
    ipos = json.loads((OUT / "ipos.json").read_text(encoding="utf-8"))
    for ipo in ipos:
        ipo_id = ipo["id"]
        if ipo.get("kind") == "report" or (a.only and ipo_id not in a.only):
            continue
        qs = client.get(f"/api/ipos/{ipo_id}/suggested-questions").json()
        chat_path = OUT / "chat" / f"{ipo_id}.json"
        canned = json.loads(chat_path.read_text(encoding="utf-8")) if chat_path.exists() else {}
        cited: list[tuple[str, int]] = xray_pages(ipo_id)
        for q in [x["text"] for x in qs][:6]:
            if key(q) not in canned:
                events = record(client, ipo_id, q)
                if events and events[-1]["event"] == "final":
                    canned[key(q)] = events
                    write(f"chat/{ipo_id}.json", canned)
                    trace_id = events[-1]["data"]["trace_id"]
                    trace = client.get(f"/api/traces/{trace_id}")
                    if trace.status_code == 200:
                        write(f"traces/{trace_id}.json", trace.json())
                elif events and events[-1]["event"] in ("abstain", "guard", "answer"):
                    canned[key(q)] = (
                        events  # an abstention or a blocked question is also a real answer
                    )
                    write(f"chat/{ipo_id}.json", canned)
                print(f"{ipo_id}: {q[:60]!r} -> {len(events)} events", flush=True)
            cited += sorted(cited_pages(canned.get(key(q), [])))
        kept = 0
        done: set[tuple[str, int]] = set()
        for doc, n in [(d, 1) for d in DOCS] + cited:  # the covers first, then the cited pages
            if (doc, n) in done or kept >= a.max_pages:
                continue
            done.add((doc, n))
            kept += int(save_page(client, ipo_id, doc, n))
        print(f"{ipo_id}: {len(canned)} answers, {kept} pages", flush=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
