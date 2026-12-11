# Windows native Relate verification

Run date: 11 December 2026 (Gaborone). Windows x64, Python 3.13.15, `relate-db` 1.6.0. Parent checkout SHA `0df3e96e449908e88e46830e7e44105e8cc6dd31`. That commit contains the earlier TypeScript prototype. The Python package was tested from the local supplied source and a clean source copy.

## Stage ledger

Paths below are relative to the Python package.

| Prompt | Changed paths | Executed evidence | Open items |
|---|---|---|---|
| 00 | `REUSED_CODE.md`, `docs/AS_BUILT_MATRIX.md` | Inspected the parent Git status and SHA, supplied files, MIT license, and twelve fixtures. Prior GitHub inspection showed private visibility and no topics. | Entrant must verify source rights and eligibility before publication. |
| 01 | `pyproject.toml`, `.gitignore`, `scripts/verify_relate.py` | Initial editable install failed setuptools discovery. Explicit package list fixed it. Native smoke passed with version 1.6.0. Strict server health returned `real_relate:true`. | Windows verified. macOS and Linux not run. |
| 02 | `app/storage.py`, `app/core.py`, `tests/test_native.py` | Twelve actual cases loaded; native tests compared fixture nodes and typed edges. A broken intake edge rolled back the entire write. | Malformed seed-fixture recovery was not separately exercised. |
| 03 | `tests/test_native.py`, `SCENARIO_EVALUATION_MATRIX.csv` | 108 native scenario assertions across nine check types plus 12 browser inspector checks. Fixture texts retained. | The broader 197-item plan is a separate set of checks. |
| 04 | `app/core.py`, `app/storage.py` | Aurora native Cypher returned roots AT-SRC-01, AT-SRC-02, AT-SRC-04 with counts 2, 3, 2. Existing Python cycle test passed. | Malformed native imports are outside the current UI. |
| 05 | `app/core.py`, `app/storage.py`, `web/app.js`, `scripts/verify_relate.py`, `tests/test_native.py` | All five parameterized intents returned native rows in all twelve cases; the browser displayed the native origins rows. Unknown query and case returned 404. | Full browser parity per query and viewport was not asserted. |
| 06 | `app/main.py`, `app/storage.py`, `tests/test_native.py` | Exercised real review, intake, export and reopen via FastAPI TestClient. Invalid decisions and missing evidence are covered by suite checks. | No multi-user authentication; synthetic loopback only. |
| 15 | `app/main.py`, `app/storage.py`, `web/app.js`, `scripts/verify_relate.py`, `tests/test_native.py` | Handoff closed the writer, reopened read-only and restored the writer. Standalone CLI opened the downloaded file, returned 12 cases and read Aurora review `REV-F892B248968E`. | Live endpoint uses the supplied app's single-writer loopback model. |
| 07 | `web/app.js` | Live editorial UI inspected at 1440, 768 and 375 px; mobile and desktop captured. | Full keyboard and assistive-technology audit not run. |
| 08 | `web/app.js` | Twelve case controls; switched through all cases and visited their graphs. Reload restored the selected Aurora route and edited counts. | Rapid switching is guarded by a request generation check; no standalone race test. |
| 09 | `web/app.js` | Searched Aurora for AT-EVD-03, opened the artifact and verified its source path. Archive Echo evidence opened from graph. | Full metadata display was not separately tested for every artifact. |
| 10 | `web/app.js` | Graph-to-evidence keyboard navigation in all twelve scenarios. | All node kinds and filters were not independently tested at mobile size. |
| 11 | `web/app.js`, `app/core.py` | Aurora rendered Nadia and Oren side by side; timeline rows expose separate reported timestamps. | Detailed manual walkthroughs for all conflict types were not completed. |
| 12 | `app/core.py`, `web/app.js` | Browser rendered three native query rows with source IDs and Cypher. API and smoke confirmed the seven-to-three baseline. | None for the baseline reveal. |
| 13 | `app/storage.py`, `app/main.py`, `tests/test_native.py` | Browser saved a dispute. Tests applied two decisions per case and confirmed both persisted, with the latest status displayed by the API. | No production identity system. |
| 14 | `app/storage.py`, `app/main.py`, `tests/test_native.py` | Browser added a fictional observation; reload preserved it. Native audit tests verified AgentRun READ and PROPOSED links and unreviewed status. | Intake uses existing evidence; extraction is deterministic. |
| 16 | None | Optional LLM integration deferred. | No live model or paid key needed. |
| 17 | `app/core.py`, `app/storage.py`, `tests/test_native.py` | Bounded origin traversal, case-scoped links and fixed query intents. Existing suite verified unsupported tracking and arbitrary write endpoints return 404. | No production security certification. |
| 18 | `tests/test_native.py`, `SCENARIO_EVALUATION_MATRIX.csv`, this ledger and README | Fresh environment in a clean source copy passed editable install, native smoke and all 68 tests. Local native and browser checks passed. | Public fresh clone unavailable because this candidate has no published repository. |
| 19 | `docs/DEMO_SCRIPT_AND_DEVPOST.md`, `docs/native-evidence/` | Recorded a 69.7-second local walkthrough with a fresh native sample store. Captured desktop, mobile and live Cypher screens. | Publication and actual Devpost submission require entrant approval and access. |

## Commands and observed output

- `python -m pip install -e '.[test]'` succeeded after packaging fix. `python -m pip check` reported no broken requirements.
- `python -m pytest -q` reported `68 passed, 1 warning` in the clean source copy (16.02 s) and on the final workspace source (9.84 s). The warning concerns Starlette's deprecated HTTPX test-client compatibility.
- `node --check web/app.js` exited zero.
- `MISSAI_STORAGE=relate` with Uvicorn at 127.0.0.1:8000 served a native store. Browser handoff after review and intake reported 8 observations and 1 review. The database and its independently inspected copy were each 331,776 bytes.

```text
relate-db version: 1.6.0
Cases in native Relate: 12
Aurora loaded from Relate: {'observations': 7, 'evidence': 7, 'sources': 7, 'original_sources_used': 3, 'claims': 3, 'unreviewed': 3, 'reviews': 0}
Native Cypher rows: {'timeline': 7, 'provenance': 7, 'origins': 3, 'contradictions': 3, 'audit': 3}
Aurora origin groups: [('AT-SRC-01', 2), ('AT-SRC-02', 3), ('AT-SRC-04', 2)]
Closed/reopened read-only Relate: persisted True, real_relate True, 8 observations, 1 review
Parameterized provenance Cypher returned rows: 8
Native file bytes: 331776
PASS: real Relate file, five graph queries, human review, intake and restart persistence
```

To reproduce a clean baseline without replacing the current database, set
`MISSAI_RELATE_PATH` to a new filename under `data/`. The earlier TypeScript
checkout remains available independently. No public upload, push or submission
was performed in this run.
