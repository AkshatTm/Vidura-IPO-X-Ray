"""Export the analysed documents as static JSON for the Vercel showcase (``frontend/public/data/``).

    uv run python scripts/export_static_site.py [--final-dir data/raw/final] [--api http://127.0.0.1:8000]

The running local API is the source, so the files are exactly what the live app returns (the
frontend maps ``/api/x`` to ``/data/x.json`` in static mode, ``frontend/lib/api/static.ts``). Nothing
is edited by hand. Written files:

- ``ipos.json``: the showcase IPOs plus one row per analysed offer document (document type and the
  date printed on its cover), the library list.
- ``docs/<id>.json`` and ``docs/<id>/{report,risks,risk-level,compare,redflags}.json`` per document.
- ``ipos/<id>.json``, ``ipos/<id>/xray.json``, ``ipos/<id>/suggested-questions.json`` per showcase IPO.
- ``glossary.json``, ``lab/*.json``, ``meta.json`` (thresholds), ``manifest.json`` (what was exported,
  pipeline version, time).

Documents that are not ``ready`` and ``complete`` are skipped and listed at the end. Only gzip-sized
JSON goes to git; PDFs and page images never do.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from datetime import UTC, datetime
from decimal import Decimal
from pathlib import Path

import httpx
import yaml

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from vidura.core.config import get_settings  # noqa: E402
from vidura.core.ids import make_doc_id  # noqa: E402

OUT = ROOT / "frontend" / "public" / "data"
STORE = ROOT / "data" / "store" / "docs"
MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
]
DATE_RES = [
    re.compile(r"[Dd]ated[:\s]+([A-Z][a-z]+)\s+(\d{1,2}),?\s+(\d{4})"),  # November 7, 2025
    re.compile(
        r"[Dd]ated[:\s]+(\d{1,2})(?:st|nd|rd|th)?\s+([A-Z][a-z]+),?\s+(\d{4})"
    ),  # 7 November 2025
]
LAB_GET = ["ladder", "fields", "verifier", "weaklabels", "frontier", "retrieval"]
LAB_B = ["segmentation", "summary", "redflags", "classifier", "seriousness", "simplify",
         "readability", "novelty", "risklevel", "latency", "cost"]  # fmt: skip


def write(rel: str, obj: object) -> None:
    """Write compact UTF-8 JSON under ``public/data``."""
    path = OUT / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(obj, ensure_ascii=False, separators=(",", ":"))
    # A fixed "not found" message in reports stored before the project was renamed.
    text = text.replace("FinSight couldn't find this", "Vidura couldn't find this")
    path.write_text(
        text + "\n",
        encoding="utf-8",
        newline="\n",
    )


def fetch(client: httpx.Client, path: str) -> object | None:
    """GET JSON, or None on 404 (a section that was not run simply is not exported)."""
    r = client.get(path)
    if r.status_code == 404:
        return None
    r.raise_for_status()
    body: object = r.json()
    return body


def cover_date(doc_id: str) -> str | None:
    """The first ``Dated: <date>`` on the cover pages of the stored parse, as an ISO date."""
    parsed = STORE / doc_id / "parsed.json"
    if not parsed.exists():
        return None
    pages = json.loads(parsed.read_text(encoding="utf-8")).get("pages", [])
    for page in pages[:3]:
        text = page.get("text", "")
        for rx in DATE_RES:
            m = rx.search(text)
            if not m:
                continue
            a, b, year = m.groups()
            month, day = (a, b) if a in MONTHS else (b, a)
            if month in MONTHS:
                return f"{int(year):04d}-{MONTHS.index(month) + 1:02d}-{int(day):02d}"
    return None


def field_inr(xray: dict | None, field_id: str) -> str | None:  # type: ignore[type-arg]
    """The rupee value of one X-Ray field when it is a real number (not a [●] placeholder)."""
    for f in (xray or {}).get("fields", []):
        if f.get("field_id") == field_id:
            v = ((f.get("chosen") or {}).get("value")) or {}
            if v.get("kind") == "money":
                return v.get("value_inr")
    return None


def cover_fresh_pct(text: str) -> Decimal | None:
    """Share of new money from the IPO's title on the cover: 100, 0, or None when it has both parts.

    The title names every part of the offer, so no "offer for sale" means only new shares, and an
    "offer for sale" without a "fresh issue" means only existing shares.
    """
    flat = " ".join(text.split())
    m = re.search(r"INITIAL PUBLIC (OFFER|ISSUE)(ING)?\b.{0,40}?\bOF\b", flat)
    if not m:
        return None
    title = flat[m.start() : m.start() + 1500].upper()
    if "OFFER FOR SALE" not in title:
        return Decimal(100)
    return None if "FRESH ISSUE" in title else Decimal(0)


def offer_split(
    total: str | None, fresh: str | None, ofs: str | None, rf04_pct: str | None, cover: str
) -> dict[str, str | None]:
    """Issue size, fresh issue and offer for sale in rupees, filled in only from stated facts.

    Printed amounts win. Otherwise the total is split by the "Who gets the IPO money" check (RF04,
    one decimal), or by the cover title when that check had no amounts.
    """
    if fresh and ofs and not total:
        total = str(Decimal(fresh) + Decimal(ofs))
    if total and not fresh and not ofs:
        pct = Decimal(rf04_pct) if rf04_pct is not None else cover_fresh_pct(cover)
        if pct is not None:
            new = (Decimal(total) * pct / 100).quantize(Decimal(1))
            fresh, ofs = str(new), str(Decimal(total).quantize(Decimal(1)) - new)
    return {"issue_size_inr": total, "fresh_inr": fresh, "ofs_inr": ofs}


def rf04_fresh_pct(doc_id: str) -> str | None:
    """The fresh-issue percentage the red-flag check RF04 worked out, if it could."""
    path = OUT / "docs" / doc_id / "redflags.json"
    if not path.exists():
        return None
    body = json.loads(path.read_text(encoding="utf-8"))
    flags = body if isinstance(body, list) else body.get("flags") or body.get("checks") or []
    for flag in flags:
        if flag.get("id") == "RF04":
            pct = (flag.get("numbers_used") or {}).get("fresh_pct")
            return str(pct) if pct is not None else None
    return None


def cover_text(doc_id: str) -> str:
    """Text of the first pages of the stored parse."""
    parsed = STORE / doc_id / "parsed.json"
    if not parsed.exists():
        return ""
    pages = json.loads(parsed.read_text(encoding="utf-8")).get("pages", [])
    return "\n".join(page.get("text", "") for page in pages[:4])


def display_name(final_dir: Path, pdf: Path) -> str:
    """The company name as the offer document's file is named, with sensible capitals.

    The pipeline title-cases what it finds on the cover ("Bls Polymers"); the file name keeps acronyms
    ("BLS Polymers"). An all-capitals name becomes Title Case, keeping a short first word (an acronym)
    as it is. This is a label only: no analysis result depends on it.
    """
    manifest = final_dir / "_manifest.json"
    name = pdf.stem.rsplit("--", 1)[0].replace("-", " ").title()
    if manifest.exists():
        for row in json.loads(manifest.read_text(encoding="utf-8")):
            if row["file"] == pdf.name:
                name = row["company_file_name"].strip()
    name = re.sub(r"\bLimite$", "Limited", name)
    name = re.sub(r"\bLtd\.?$", "Limited", name)
    if name.isupper():
        words = name.split()
        name = " ".join(
            w if i == 0 and len(w) <= 5 and w.isalpha() else w.title() for i, w in enumerate(words)
        )
    return name


def export_doc(client: httpx.Client, doc_id: str, name: str | None = None) -> dict | None:  # type: ignore[type-arg]
    """Write one document's endpoints; None when it is not a finished, complete report."""
    detail = fetch(client, f"/api/docs/{doc_id}")
    d = (detail or {}).get("doc") if isinstance(detail, dict) else None
    if not d or d.get("status") != "ready" or d.get("analysis_status") != "complete":
        return None
    if name:
        d["company"] = name
    write(f"docs/{doc_id}.json", detail)
    for endpoint in ("report", "risk-level", "compare", "redflags"):
        body = fetch(client, f"/api/docs/{doc_id}/{endpoint}")
        if body is not None:
            if (
                endpoint == "report"
                and name
                and isinstance(body, dict)
                and isinstance(body.get("doc"), dict)
            ):
                body["doc"]["company"] = name
            write(f"docs/{doc_id}/{endpoint}.json", body)
    risks = fetch(client, f"/api/docs/{doc_id}/risks?sort=importance")
    if risks is not None:
        write(f"docs/{doc_id}/risks.json", risks)
    out: dict = d  # type: ignore[type-arg]
    return out


def main() -> int:
    """CLI entry point."""
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--api", default="http://127.0.0.1:8000")
    ap.add_argument("--final-dir", type=Path, default=ROOT / "data" / "raw" / "final")
    a = ap.parse_args()
    client = httpx.Client(base_url=a.api, timeout=120)
    OUT.mkdir(parents=True, exist_ok=True)

    # 1. showcase IPOs (the curated library) and their documents
    showcase = fetch(client, "/api/ipos") or []
    assert isinstance(showcase, list)
    rows: list[dict] = []  # type: ignore[type-arg]
    for ipo in showcase:
        ipo_id = ipo["id"]
        detail = fetch(client, f"/api/ipos/{ipo_id}")
        xray = fetch(client, f"/api/ipos/{ipo_id}/xray")
        if detail is None or xray is None:
            continue
        write(f"ipos/{ipo_id}.json", detail)
        write(f"ipos/{ipo_id}/xray.json", xray)
        sq = fetch(client, f"/api/ipos/{ipo_id}/suggested-questions")
        if sq is not None:
            write(f"ipos/{ipo_id}/suggested-questions.json", sq)
        if ipo.get("report_doc_id") and not export_doc(client, ipo["report_doc_id"]):
            ipo = {**ipo, "report_doc_id": None}
        rows.append(ipo)

    # 2. one row per analysed offer document of data/raw/final
    kinds = {"drhp": "drhp", "udrhp": "udrhp", "rhp": "rhp", "prospectus": "prospectus"}
    skipped: list[str] = []
    exported: list[str] = []
    for pdf in sorted(a.final_dir.glob("*.pdf")):
        doc_id = make_doc_id(hashlib.sha256(pdf.read_bytes()).hexdigest())
        kind = kinds[pdf.stem.rsplit("--", 1)[-1]]
        name = display_name(a.final_dir, pdf)
        d = export_doc(client, doc_id, name)
        if not d:
            skipped.append(pdf.name)
            continue
        xray_path = STORE / doc_id / "xray.json"
        xray = json.loads(xray_path.read_text(encoding="utf-8")) if xray_path.exists() else None
        rows.append(
            {
                "id": doc_id,
                "company": d.get("company")
                or pdf.stem.rsplit("--", 1)[0].replace("-", " ").title(),
                "sector": None,
                "listing_date": None,
                "rhp_pages": d.get("pages") or 0,
                **offer_split(
                    field_inr(xray, "total_issue_size"),
                    field_inr(xray, "fresh_issue_size"),
                    field_inr(xray, "ofs_amount"),
                    rf04_fresh_pct(doc_id),
                    cover_text(doc_id),
                ),
                "xray_status": "ready",
                "report_doc_id": doc_id,
                "kind": "report",
                "doc_type": kind,
                "doc_date": cover_date(doc_id),
            }
        )
        exported.append(doc_id)
    write("ipos.json", rows)

    # 3. static content, Model Lab results, thresholds
    for key, path in [("glossary", "/api/glossary"), *[(f"lab/{n}", f"/api/lab/{n}") for n in LAB_GET],
                      *[(f"lab/b/{n}", f"/api/lab/b/{n}") for n in LAB_B], ("lab/c/bench", "/api/lab/c/bench")]:  # fmt: skip
        body = fetch(client, path)
        if body is not None:
            write(f"{key}.json", body)
    write(
        "uploads/limits.json",
        {"enabled": False, "max_mb": 50, "max_pages": 1500, "per_user_per_day": 0},
    )
    risks_cfg = yaml.safe_load((ROOT / "configs" / "risks.yaml").read_text(encoding="utf-8"))
    write("meta.json", {"unusual_below": float(risks_cfg["novelty"]["unusual_below"])})
    write(
        "manifest.json",
        {
            "exported_at": datetime.now(UTC).isoformat(timespec="seconds"),
            "pipeline_version": get_settings().pipeline_version,
            "showcase_ipos": len(showcase),
            "documents": len(exported),
            "skipped": skipped,
        },
    )
    size = sum(p.stat().st_size for p in OUT.rglob("*.json")) / 1e6
    print(
        f"exported {len(rows)} rows ({len(exported)} documents, {len(showcase)} showcase IPOs), {size:.1f} MB"
    )
    for name in skipped:
        print(f"  skipped (not ready/complete): {name}")
    return 1 if skipped else 0


if __name__ == "__main__":
    sys.exit(main())
