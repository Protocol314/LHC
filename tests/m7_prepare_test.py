"""Tests of tools/cms/prepare_dimuons.py with made-up rows. Run by m7-dimuons.test.mjs, or alone: python tests/m7_prepare_test.py"""
import hashlib
import importlib.util
import json
import tempfile
import unittest
import zlib
from decimal import Decimal
from pathlib import Path

spec = importlib.util.spec_from_file_location("prepare", Path(__file__).parents[1] / "tools/cms/prepare_dimuons.py")
prepare = importlib.util.module_from_spec(spec)
spec.loader.exec_module(prepare)
HEAD = "Run,Event,Type1,E1,px1 ,py1,pz1,pt1,eta1,phi1,Q1,Type2,E2,px2,py2,pz2,pt2,eta2,phi2,Q2,M"


def row(n, m="10", **change):
    """Two muons back to back, so that the mass is the sum of the energies"""
    half = str(Decimal(m) / 2)
    cells = dict(zip(prepare.COLUMNS, ["1", str(n), "G", half, half, "0", "0", half, "0", "0", "1", "T", half, "-" + half, "0", "0", half, "0", "3.14159", "-1", m]))
    # massless particles: E = |p|, so the square of the mass is (2E)^2
    cells.update(change)
    return ",".join(cells.values())


GOOD = [row(i, m) for i, m in enumerate(["3", "9", "70"] * 5, 1)]


class Prepare(unittest.TestCase):
    def setUp(self):
        self.box = tempfile.TemporaryDirectory()
        self.addCleanup(self.box.cleanup)
        self.dir = Path(self.box.name)

    def run_with(self, rows, out="out", head=HEAD, front=b"", count=None, **known):
        data = front + "\n".join([head, *rows, ""]).encode()
        (self.dir / "in.csv").write_bytes(data)
        file = {"bytes": len(data), "adler32": f"{zlib.adler32(data):08x}", "sha256": hashlib.sha256(data).hexdigest(), "rows": len(rows) if count is None else count, **known}
        return prepare.prepare(self.dir / "in.csv", self.dir / out, {"record": 0, "file": file})

    def test_a_good_file(self):
        excluded, usable, chosen = self.run_with(GOOD, front=b"\xef\xbb\xbf")
        self.assertEqual((excluded, usable, len(chosen)), ([], 15, 12))
        self.assertEqual([e["sourceRow"] for e, _, _ in chosen], [1, 4, 7, 10, 2, 5, 8, 11, 3, 6, 9, 12])

    def test_doubts_about_the_file_stop_everything_and_keep_the_earlier_sample(self):
        self.run_with(GOOD)
        before = {f.name: f.read_bytes() for f in (self.dir / "out").iterdir()}
        self.assertEqual(sorted(before), ["events.json", "manifest.json"])
        twice, missing = HEAD.replace("px2", "px1"), HEAD.replace(",M", "")
        for case in ({"adler32": "0"}, {"sha256": "0"}, {"bytes": 1}, {"count": 14}, {"head": twice}, {"head": missing}, {"head": HEAD.replace("eta1", "etaX")}):
            with self.subTest(case), self.assertRaises(prepare.Stop):
                self.run_with(GOOD, **case)
        with self.assertRaises(prepare.Stop):  # a part of the file put in twice: the number of rows is wrong
            self.run_with(GOOD + GOOD, count=15)
        with self.assertRaisesRegex(prepare.Stop, "only 3 usable events from 60"):  # too few are not filled up
            self.run_with(GOOD[:11])
        self.assertEqual({f.name: f.read_bytes() for f in (self.dir / "out").iterdir()}, before)

    def test_rows_that_cannot_be_used(self):
        cases = [("Q1 is not 1 or -1", {"Q1": "0"}), ("Q2 is not 1 or -1", {"Q2": "2"}), ("no global muon", {"Type1": "T"}), ("unknown muon type", {"Type2": "X"}), ("E1 is empty", {"E1": ""}), ("px1 is empty", {"px1": " "}),
                 ("E1 is not a number", {"E1": "nan"}), ("pz2 is not a number", {"pz2": "inf"}), ("E2 is not positive", {"E2": "0"}), ("the momentum of muon 1 is zero", {"px1": "0", "pt1": "0"}), ("pt1 is negative", {"pt1": "-5"}),
                 ("pt2 does not fit px2 and py2", {"pt2": "5.1"}), ("M does not fit the components", {"M": "10.02"}), ("the square of the mass is negative", {"pz1": "50", "pz2": "50"}), ("Run is not a whole number", {"Run": "1.5"}), ("M is outside 2 to 110 GeV", {"M": "1.9"}),
                 ("eta1 has more digits than JSON keeps", {"eta1": "0.12345678901234567890"})]
        bad = [row(100 + i, **change) for i, (_, change) in enumerate(cases)] + ["1,999,3"] + [row(900), row(900)]
        excluded, usable, _ = self.run_with(bad + GOOD)
        self.assertEqual(excluded, [(i, why) for i, (why, _) in enumerate(cases, 1)] + [(len(cases) + 1, "3 columns"), (len(cases) + 2, "run and event appear more than once"), (len(cases) + 3, "run and event appear more than once")])
        self.assertEqual(usable, 15)

    def test_equal_charges_are_fine_and_zero_is_not_empty(self):
        self.assertEqual(prepare.event(row(1, Q2="1").split(","), 1)[0]["muons"][1]["charge"], 1)

    def test_limits_of_the_ranges(self):
        self.assertEqual([prepare.range_of(Decimal(m)) for m in ("2", "5", "8", "12", "60", "110")], [0, None, 1, None, 2, 2])

    def test_the_same_input_gives_the_same_bytes(self):
        for out in ("a", "b"):
            self.run_with(GOOD, out)
        for name in ("events.json", "manifest.json"):
            self.assertEqual((self.dir / "a" / name).read_bytes(), (self.dir / "b" / name).read_bytes())


if __name__ == "__main__":
    unittest.main()
