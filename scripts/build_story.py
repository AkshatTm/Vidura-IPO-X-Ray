"""Write the numbers behind the "How I built it" and "Models" pages from ``eval_results/``.

Outputs ``frontend/lib/content/buildStats.json`` (read by the web app) and the generated blocks of
``docs/how-it-was-built.md``. Nothing on those pages is typed by hand: change the result file and run
this again. ``--check`` exits 1 when an output is stale.

Usage: ``uv run python scripts/build_story.py [--check]``
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
RESULTS = ROOT / "eval_results"
OUT_JSON = ROOT / "frontend" / "lib" / "content" / "buildStats.json"
OUT_DOC = ROOT / "docs" / "how-it-was-built.md"
README = ROOT / "README.md"


def _load(rel: str) -> Any:
    return json.loads((RESULTS / rel).read_text(encoding="utf-8"))


def _log() -> list[dict[str, Any]]:
    text = (RESULTS / "c" / "compute_log.jsonl").read_text(encoding="utf-8")
    return [json.loads(line) for line in text.splitlines() if line.strip()]


def compute_ledger() -> dict[str, Any]:
    """Colab compute units per job, from the balance Akshat read before and after each session.

    The G4 speed check and the teacher run have no "after" reading of their own, so their cost is the
    drop in balance up to the next job's "before" reading. The teacher row therefore also contains the
    gold-set pre-fill that ran in the same session.
    """
    rows = _log()
    l4 = next(
        r for r in rows if r["job"] == "rate_check" and "units_used" in r and r["gpu_class"] == "L4"
    )
    bake = next(r for r in rows if r["job"] == "bakeoff")
    s4 = next(r for r in rows if r["job"] == "student_c2_5")
    s8 = next(r for r in rows if r["job"] == "student_8b")
    large = next(r for r in rows if r["job"] == "classifier_large")
    jobs = [
        ("setup", "GPU speed checks", l4["units_before"] - bake["units_before"], "setup"),
        (
            "bakeoff",
            "Teacher bake-off, 3 models",
            bake["units_before"] - bake["units_after"],
            "decision",
        ),
        (
            "teacher",
            "Gemma labels 12,000 risks",
            bake["units_after"] - s4["units_before"],
            "shipped",
        ),
        ("student", "Qwen3-4B student", s4["units_before"] - s4["units_after"], "shipped"),
        ("student_8b", "Qwen3-8B student", s8["units_before"] - s8["units_after"], "rejected"),
        (
            "large",
            "DeBERTa-v3-large, 3 seeds",
            large["units_before"] - large["units_after"],
            "rejected",
        ),
    ]
    start, end = l4["units_before"], large["units_after"]
    out = [
        {"key": k, "label": label, "units": round(u, 2), "outcome": o} for k, label, u, o in jobs
    ]
    used = round(start - end, 2)
    if abs(sum(r["units"] for r in out) - used) > 0.011:
        raise ValueError("compute ledger does not add up to the balance")
    return {"start": start, "end": end, "used": used, "jobs": out}


def extractor() -> dict[str, Any]:
    """Test-split scores of the extractor ladder (gold v1), full document and cover hidden."""
    ladder = _load("ladder_table.json")["ladder"]
    return {
        rung: {
            "full": round(v["test"]["full"]["nvm"], 3),
            "body": round(v["test"]["body_only"]["nvm"], 3),
        }
        for rung, v in ladder.items()
    }


def other() -> dict[str, Any]:
    """Scores of the smaller models and methods around the three fine-tuned ones."""
    methods = _load("retrieval.json")["methods"]
    guard = _load("guard_compare.json")
    nov = _load("b/novelty.json")
    return {
        "recall1": {k: round(v["test"]["all"]["recall@1"]["mean"], 3) for k, v in methods.items()},
        "guard": {
            "n": guard["n_test"],
            "train": _load("guard_clf.json")["seeds"]["42"]["n_train"],
            **{
                k: {
                    "blocked": guard[k]["overall"]["block_rate"]["hits"],
                    "advice": guard[k]["overall"]["block_rate"]["n"],
                    "falseBlocks": guard[k]["overall"]["false_block_rate"]["hits"],
                    "facts": guard[k]["overall"]["false_block_rate"]["n"],
                }
                for k in ("keyword", "muril")
            },
        },
        "noveltyRated": nov["n_rated"],
        "bilstmParams": _load("bilstm_metrics-42.json")["n_params"],
    }


def stats() -> dict[str, Any]:
    """Every number the two pages show."""
    filt = _load("c/teacher_full_filter_report.json")
    clean = _load("c/teacher_cleanup_report.json")
    base = _load("b/classifier_base.json")["category"]
    tfidf = _load("b/classifier_tfidf.json")
    large = _load("c/classifier_large.json")["category"]
    train = _load("c/student_train_metrics.json")
    gold = _load("c/student_vs_base_gold50.json")["systems"]
    eight = _load("c/student_8b_vs_4b_gold50.json")["systems"]["student_8b"]
    weak = _load("weaklabel_stats.json")
    return {
        "compute": compute_ledger(),
        "teacher": {
            "total": filt["total"],
            "kept": filt["kept"],
            "dropped": filt["dropped"],
            "categories": clean["category_counts_after"],
        },
        "extractor": {"train": weak["train"]["examples"], "ladder": extractor()},
        "classifier": {
            "train": base["n_train"],
            "dev": base["n_dev"],
            "f1": base["dev_macro_f1_mean"],
            "sd": base["dev_macro_f1_sd"],
            "gold": base["test_macro_f1_mean"],
            "largeF1": large["dev_macro_f1_mean"],
            "largeGold": large["test_macro_f1_mean"],
            "tfidf": round(tfidf["dev"]["macro_f1"], 4),
        },
        "other": other(),
        "student": {
            "train": train["n_train"],
            "dev": train["n_dev"],
            "steps": train["steps"],
            "ggufMb": train["gguf_mb"],
            "gold50": {
                "base": _passed(gold, "base"),
                "student": _passed(gold, "student"),
                "student8b": eight["passed"],
            },
            "human": _human(),
        },
    }


def _passed(systems: dict[str, Any], prefix: str) -> int:
    return int(next(v["passed"] for k, v in systems.items() if k.startswith(prefix)))


def _human() -> dict[str, Any]:
    data = _load("c/simplify_gold50.json")
    return {
        k: {"faithful": v["faithful_yes_share"], "plain": v["plain_english_mean"]}
        for k, v in data["systems"].items()
    }


def _table(data: dict[str, Any]) -> str:
    c = data["compute"]
    words = {
        "setup": "setup",
        "decision": "picked the teacher",
        "shipped": "in the product",
        "rejected": "measured, not shipped",
    }
    rows = [f"| {j['label']} | {j['units']:.2f} | {words[j['outcome']]} |" for j in c["jobs"]]
    return "\n".join(
        [
            "| Job | Compute units | Outcome |",
            "| --- | --- | --- |",
            *rows,
            f"| **Total** | **{c['used']:.2f}** | balance {c['start']:.2f} to {c['end']:.2f} |",
        ]
    )


def render_doc(text: str, data: dict[str, Any]) -> str:
    """Replace the generated compute table inside the Markdown page."""
    start, end = "<!-- generated:compute start -->", "<!-- generated:compute end -->"
    head, rest = text.split(start)
    _, tail = rest.split(end)
    return f"{head}{start}\n\n{_table(data)}\n\n{end}{tail}"


def main() -> int:
    """Write or check every output."""
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    data = stats()
    wanted = {OUT_JSON: json.dumps(data, indent=2) + "\n"}
    for page in (OUT_DOC, README):
        wanted[page] = render_doc(page.read_text(encoding="utf-8"), data)
    stale = [
        p for p, text in wanted.items() if not p.exists() or p.read_text(encoding="utf-8") != text
    ]
    if args.check:
        for p in stale:
            print(f"stale: {p.relative_to(ROOT).as_posix()} (run scripts/build_story.py)")
        return 1 if stale else 0
    for p in stale:
        p.write_text(wanted[p], encoding="utf-8", newline="\n")
        print(f"wrote {p.relative_to(ROOT).as_posix()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
