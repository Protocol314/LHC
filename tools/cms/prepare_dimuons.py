"""Picks twelve events for the CMS page from the dimuon file of CERN Open Data record 700.

    python tools/cms/prepare_dimuons.py --input /path/to/MuRun2010B.csv --out CMS/data/dimuons-v1

The file has to be on this computer already. It is compared with record-700.json first. Any doubt about the file
or its columns ends the program and leaves the folder as it was. Only the standard library is used.
"""
import argparse
import csv
import hashlib
import io
import json
import os
import re
import sys
import tempfile
import zlib
from collections import Counter
from decimal import Decimal, getcontext
from pathlib import Path

VERSION = "1"
getcontext().prec = 50
COLUMNS = ["Run", "Event"] + [k + n for n in "12" for k in ("Type", "E", "px", "py", "pz", "pt", "eta", "phi", "Q")] + ["M"]
WHOLE = re.compile(r"[1-9][0-9]*")
NUMBER = re.compile(r"-?[0-9]+(\.[0-9]+)?([eE][+-]?[0-9]{1,3})?")
# Mass in GeV: [low, high, is the upper end included?]. Four events of each
RANGES = [["2", "5", False], ["8", "12", False], ["60", "110", True]]
EACH = 4
LIMIT = 64 * 1024


class Stop(Exception):
    """The file is not what it should be. Nothing is written"""


class Bad(Exception):
    """One row cannot be used"""


def read(path, record):
    """The rows of the file, after comparing it with the record"""
    data, want = Path(path).read_bytes(), record["file"]
    found = {"bytes": len(data), "adler32": f"{zlib.adler32(data):08x}", "sha256": hashlib.sha256(data).hexdigest()}
    for key, value in found.items():
        if value != want[key]:
            raise Stop(f"{key} of the file is {value}, the record says {want[key]}")
    rows = list(csv.reader(io.StringIO(data.decode("utf-8-sig"), newline=""), strict=True))
    header = [name.strip() for name in rows[0]] if rows else []
    if len(set(header)) != len(header):
        raise Stop("a column appears twice: " + ", ".join(k for k, n in Counter(header).items() if n > 1))
    if header != COLUMNS:
        raise Stop(f"other columns than expected: {header}")
    if len(rows) - 1 != want["rows"]:
        raise Stop(f"{len(rows) - 1} rows, the record says {want['rows']}")
    return rows[1:]


def number(row, key):
    text = row[key]
    if text.strip() == "":
        raise Bad(f"{key} is empty")
    if not NUMBER.fullmatch(text):
        raise Bad(f"{key} is not a number")
    value = Decimal(text)
    if Decimal(repr(float(text))) != value:  # JSON holds the number as it is in the file
        raise Bad(f"{key} has more digits than JSON keeps")
    return value


def mass(a, b):
    """Invariant mass of two particles [E, px, py, pz], with c = 1"""
    e, x, y, z = (p + q for p, q in zip(a, b))
    square = e * e - (x * x + y * y + z * z)
    if square < 0:
        raise Bad("the square of the mass is negative")
    return square.sqrt()


def event(cells, source_row):
    """Checks one row and returns (event for JSON, published mass, mass from the components)"""
    if len(cells) != len(COLUMNS):
        raise Bad(f"{len(cells)} columns")
    row = dict(zip(COLUMNS, cells))
    for key in ("Run", "Event"):
        if not WHOLE.fullmatch(row[key]):
            raise Bad(f"{key} is not a whole number")
    if any(row["Type" + n] not in ("T", "G") for n in "12"):
        raise Bad("unknown muon type")
    if row["Type1"] == row["Type2"] == "T":
        raise Bad("no global muon")
    muons, vectors = [], []
    for n in "12":
        if row["Q" + n] not in ("1", "-1"):
            raise Bad(f"Q{n} is not 1 or -1")
        e, x, y, z, pt, eta, phi = (number(row, k + n) for k in ("E", "px", "py", "pz", "pt", "eta", "phi"))
        if e <= 0:
            raise Bad(f"E{n} is not positive")
        if x == y == z == 0:
            raise Bad(f"the momentum of muon {n} is zero")
        if pt < 0:
            raise Bad(f"pt{n} is negative")
        if abs((x * x + y * y).sqrt() - pt) > max(Decimal("0.001"), pt / 1000):
            raise Bad(f"pt{n} does not fit px{n} and py{n}")
        vectors.append((e, x, y, z))
        muons.append({"type": row["Type" + n], "charge": int(row["Q" + n]), "energyGeV": float(e), "pGeVc": [float(x), float(y), float(z)],
                      "ptGeVc": float(pt), "eta": float(eta), "phiRad": float(phi)})
    published, own = number(row, "M"), mass(*vectors)
    if not Decimal(2) <= published <= Decimal(110):
        raise Bad("M is outside 2 to 110 GeV")
    if abs(own - published) > max(Decimal("0.005"), published / 1000):
        raise Bad("M does not fit the components")
    name = f"cms700-{row['Run']}-{row['Event']}"
    return {"id": name, "sourceRow": source_row, "run": row["Run"], "event": row["Event"], "muons": muons, "massPublishedGeV": float(published)}, published, own


def range_of(m):
    """Number of the mass range, or None between the ranges"""
    for i, (low, high, closed) in enumerate(RANGES):
        if Decimal(low) <= m < Decimal(high) or (closed and m == Decimal(high)):
            return i
    return None


def choose(rows):
    """The first four usable events of each range in the order of the file, and why other rows cannot be used"""
    keys = Counter((r[0], r[1]) for r in rows if len(r) > 1)
    chosen, excluded, usable = [[] for _ in RANGES], [], 0
    for i, cells in enumerate(rows, 1):
        try:
            found = event(cells, i)
            if keys[cells[0], cells[1]] > 1:
                raise Bad("run and event appear more than once")
        except Bad as why:
            excluded.append((i, str(why)))
            continue
        usable += 1
        k = range_of(found[1])
        if k is not None and len(chosen[k]) < EACH:
            chosen[k].append(found)
    for (low, high, _), events in zip(RANGES, chosen):
        if len(events) < EACH:
            raise Stop(f"only {len(events)} usable events from {low} to {high} GeV")
    return [e for events in chosen for e in events], excluded, usable


def text(value):
    return (json.dumps(value, ensure_ascii=False, indent=1) + "\n").encode()


def prepare(source, out, record):
    rows = read(source, record)
    chosen, excluded, usable = choose(rows)
    events = text({"sample": "dimuons-v1", "record": record["record"], "events": [e for e, _, _ in chosen]})
    manifest = text({
        "sample": "dimuons-v1", "source": record, "columns": COLUMNS,
        "converter": {"file": "tools/cms/prepare_dimuons.py", "version": VERSION},
        "sourceRow": "1 is the first row below the header",
        "rule": {"text": "The first usable events of each range of the published mass M, in the order of the file", "each": EACH,
                 "rangesGeV": [{"from": low, "to": high, "upperEndIncluded": closed} for low, high, closed in RANGES]},
        "counts": {"rows": len(rows), "usable": usable, "excluded": len(excluded), "reasons": dict(sorted(Counter(w for _, w in excluded).items())), "chosen": len(chosen)},
        "excludedRows": {why: " ".join(str(i) for i, w in excluded if w == why) for why in sorted({w for _, w in excluded})},
        "check": [{"id": e["id"], "massFromComponentsGeV": str(round(own, 12)), "differenceGeV": str(round(own - published, 12))} for e, published, own in chosen],
        "output": {"file": "events.json", "bytes": len(events), "sha256": hashlib.sha256(events).hexdigest()},
    })
    if len(events) + len(manifest) > LIMIT:
        raise Stop(f"the two files hold {len(events) + len(manifest)} bytes, more than {LIMIT}")
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=out) as part:  # both files are complete before the first one is replaced
        for name, data in (("events.json", events), ("manifest.json", manifest)):
            Path(part, name).write_bytes(data)
        for name in ("events.json", "manifest.json"):
            os.replace(Path(part, name), out / name)
    return excluded, usable, chosen


def main():
    p = argparse.ArgumentParser(description="Picks twelve events for the CMS page from the dimuon file of CERN Open Data record 700")
    p.add_argument("--input", required=True, help="the complete file MuRun2010B.csv")
    p.add_argument("--out", required=True, help="folder for events.json and manifest.json")
    p.add_argument("--record", default=Path(__file__).with_name("record-700.json"), help="what is known about the file")
    p.add_argument("--excluded", help="write the number and the reason of every row that cannot be used to this file")
    a = p.parse_args()
    try:
        excluded, usable, chosen = prepare(a.input, a.out, json.loads(Path(a.record).read_text("utf-8")))
    except (Stop, OSError, UnicodeDecodeError, csv.Error) as why:
        print(f"Nothing was written: {why}", file=sys.stderr)
        return 1
    if a.excluded:
        Path(a.excluded).write_text("sourceRow,reason\n" + "".join(f"{i},{w}\n" for i, w in excluded), "utf-8", newline="\n")
    print(f"{usable} usable rows, {len(excluded)} excluded, {len(chosen)} chosen")
    return 0


if __name__ == "__main__":
    sys.exit(main())
