# MissAI TraceGraph

MissAI TraceGraph is a synthetic evidence and provenance workbench. It uses native Relate to trace seven apparently separate Aurora reports to three original sources. The case library includes twelve fictional scenarios, five parameterized Cypher queries, human review, and a portable Relate database.

## Run the native app

From the repository root, enter `native`. Use Python 3.11 or later.

```powershell
cd native
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e '.[test]'
$env:MISSAI_STORAGE = 'relate'
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Open [the local app](http://127.0.0.1:8000/). It creates `native/data/missai-demo.rl` on first run. Native mode requires no model API key. Use only synthetic evidence.

From `native`, run `python scripts/verify_relate.py` and `python -m pytest -q` in the virtual environment. See the [full setup guide](native/README.md), [verification ledger](native/docs/NATIVE_QA_RUN.md), and [reuse disclosure](native/REUSED_CODE.md).

## Lovable demo page

The TypeScript project at the repository root builds the Lovable demo page, which plays a recording of the native app. For a local preview of that page, run `bun install --frozen-lockfile` and `npm run dev` from the root. The native Python app is run separately using the commands above.
