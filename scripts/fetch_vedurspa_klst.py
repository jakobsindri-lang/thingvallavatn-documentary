#!/usr/bin/env python3
"""Fetch Blika's hourly forecast for Vatnskot and write a small JSON file.

Same unofficial API as fetch_vedurspa.py, hourly instead of daily. Each run of
the model only covers hours after it was issued, so hours already passed today
are kept from the previous file. Otherwise the start of "Í dag" would disappear.
"""

import json
import os
import sys
import urllib.request
from datetime import datetime, timedelta, timezone

URL = "https://api.blika.is/GetCorrdiffForecast1klst/8553/"
OUT_PATH = "site/assets/data/vedurspa-klst.json"
DAYS = 3


def slim(row):
    """Keep what the page uses. Cloud cover can exceed 100 in the source."""
    return {
        "t": row["dags_spar"][:13] + ":00Z",
        "w": round(float(row["f10"]), 1),
        "d": round(float(row["d10"])) % 360,
        "c": max(0, min(100, round(float(row["tcc"])))),
        "h": round(float(row["t2"]), 1),
        "r": max(0, round(float(row["r"]), 2)),
    }


def merge(old, new, now):
    """New values win. Past hours of today survive. Window: today 00:00 + DAYS."""
    start = now.replace(hour=0, minute=0, second=0, microsecond=0)
    lo, hi = (d.strftime("%Y-%m-%dT%H:00Z") for d in (start, start + timedelta(days=DAYS)))
    hours = {h["t"]: h for h in [*old, *new]}
    return [hours[t] for t in sorted(hours) if lo <= t <= hi]


def main():
    req = urllib.request.Request(URL, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=30) as resp:
        rows = json.loads(resp.read().decode("utf-8"))
    if len(rows) < 48:
        sys.exit(f"Only {len(rows)} hour(s) returned; keeping the old file.")

    old = []
    if os.path.exists(OUT_PATH):
        with open(OUT_PATH, encoding="utf-8") as f:
            old = json.load(f).get("klst", [])

    now = datetime.now(timezone.utc)
    out = {
        "fetched": now.isoformat().replace("+00:00", "Z"),
        "source": URL,
        "klst": merge(old, [slim(r) for r in rows], now),
    }
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(out, f, ensure_ascii=False, separators=(",", ":"))
        f.write("\n")
    print(f"Wrote {len(out['klst'])} hour(s).")


if __name__ == "__main__":
    main()
