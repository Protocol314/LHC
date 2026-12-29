# Twelve dimuon events, sample v1

`events.json` holds twelve events of CMS from 2010, two muons each. `manifest.json` records where they come from and how they were chosen.

- **Source:** Thomas McCauley (2014), [Dimuon event information derived from the Run2010B public Mu dataset](https://opendata.cern.ch/record/700), CERN Open Data Portal, DOI [10.7483/OPENDATA.CMS.CB8H.MFFA](https://doi.org/10.7483/OPENDATA.CMS.CB8H.MFFA), [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). The [MIT licence](../../../LICENSE) of this repository covers the code, not these data.
- **Units:** energies and masses in GeV, momenta in GeV/c, `phiRad` in radians, with c = 1. `sourceRow` 1 is the first row below the header of the CSV file.
- **Types:** `G` is a global muon, `T` a tracker muon. At least one of the two is global. Pairs of equal charge are kept.

## Make the files again

1. Download `MuRun2010B.csv` (15.2 MB) from the record. Do not use the ten files with an underscore, they repeat its rows. Keep the file outside this repository.
2. Run this in the root of the repository:

```sh
python tools/cms/prepare_dimuons.py --input "/path/to/MuRun2010B.csv" --out CMS/data/dimuons-v1
node --test tests/m7-dimuons.test.mjs
```

The program compares size, Adler-32 (as given by the portal) and SHA-256 with `tools/cms/record-700.json`, then the columns and the number of rows. If anything differs, it writes nothing. The same input gives the same bytes. `--excluded list.csv` also writes the reason for every row that was left out.

## How the events were chosen

The first four usable events of each range of the published mass, in the order of the file: 2 to below 5 GeV, 8 to below 12 GeV, and 60 to 110 GeV. This is a choice for teaching. It says nothing about how often such events happen.

A row is usable if both muons have valid values, `pt` fits `px` and `py` within 0.001 GeV/c or 0.1 %, and the mass from the components fits the published mass within 0.005 GeV or 0.1 %, whichever is larger. Of 100,000 rows, 233 fail the last check. In all of them the two energies add up to more than 90 GeV, where six digits are too few for a small mass. They are left out, not corrected.

If the events change, copy their ids to `CMS/js/events/ids.js`. The tests compare the two lists.
