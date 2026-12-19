"""The library chart's fresh / offer-for-sale split (scripts/export_static_site.py)."""

import importlib.util
from decimal import Decimal
from pathlib import Path

import pytest

pytest.importorskip("httpx")

ROOT = Path(__file__).resolve().parents[2]
_spec = importlib.util.spec_from_file_location(
    "export_static_site", ROOT / "scripts" / "export_static_site.py"
)
assert _spec is not None
assert _spec.loader is not None
site = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(site)

TITLE = "INITIAL PUBLIC OFFER OF 100 EQUITY SHARES AGGREGATING TO ₹ 10 MILLION "


@pytest.mark.parametrize(
    ("title", "pct"),
    [
        (TITLE + "(THE ISSUE)", Decimal(100)),
        (TITLE + "THROUGH AN OFFER FOR SALE", Decimal(0)),
        (TITLE + "COMPRISING A FRESH ISSUE AND AN OFFER FOR SALE", None),
        ("no title here", None),
    ],
)
def test_cover_fresh_pct(title: str, pct: Decimal | None) -> None:
    assert site.cover_fresh_pct(title) == pct


def test_printed_amounts_win() -> None:
    assert site.offer_split("10", "6", "4", "10", TITLE)["fresh_inr"] == "6"


def test_total_is_the_sum_of_printed_parts() -> None:
    assert site.offer_split(None, "6", "4", None, "")["issue_size_inr"] == "10"


def test_check_result_splits_the_total_exactly() -> None:
    out = site.offer_split("4557160000.00", None, None, "77.9", "")
    assert Decimal(out["fresh_inr"]) + Decimal(out["ofs_inr"]) == Decimal("4557160000")


def test_unknown_split_stays_unknown() -> None:
    assert site.offer_split("10", None, None, None, "")["fresh_inr"] is None
    assert site.offer_split(None, None, None, "50", TITLE)["fresh_inr"] is None
