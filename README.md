# MissAI TraceGraph

Seven reports can look like seven independent leads. In The Aurora Terminal, three reports trace back to one photograph, and all seven trace to only three original sources. MissAI TraceGraph lets a reviewer follow those links, compare witness accounts, and preserve the reasons for a decision in a portable Relate graph. The app includes twelve fictional cases and five parameterized Cypher queries.

[Watch the 45-second demo](https://raw.githubusercontent.com/Tallsomeson/missaidb/lovable-demo/public/demo-assets/missai-native-demo.webm) · [Try the demo locally](#run-the-native-app) · [Submission and disclosures](native/docs/DEVPOST_SUBMISSION.md)

## Run the native app

Install Git and Python 3.11 or later on a platform supported by the `relate-db` wheel. Setup and native verification were tested on Windows x64 with Python 3.13.15 and Relate 1.6.0. No Node.js, Docker, account, or API key is required to run the Python workbench.

### Windows PowerShell

```powershell
git clone https://github.com/Tallsomeson/missaidb.git
cd missaidb/native
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -e '.[test]'
$env:MISSAI_STORAGE = 'relate'
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### macOS and Linux

```bash
git clone https://github.com/Tallsomeson/missaidb.git
cd missaidb/native
python3 -m venv .venv
.venv/bin/python -m pip install -e '.[test]'
export MISSAI_STORAGE=relate
.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

### What to try

Open [the local app](http://127.0.0.1:8000/) and look for **RELATE .RL / LIVE**. The first run creates `native/data/missai-demo.rl`. Use only synthetic evidence.

1. Open **The Aurora Terminal → Source audit → Shared origins**. The fresh case displays seven observations and three source roots. The console shows the actual Cypher rows.
2. Open **Compare witnesses**, then go to **Review room** and record a dispute with a reason.
3. In **Intake desk**, add a fictional observation against an existing artifact. In **Handoff**, click **Verify persistent storage** and download the native graph if you want to inspect it independently.

From `native`, run `python scripts/verify_relate.py` and `python -m pytest -q` using the virtual environment’s Python executable shown above. If port 8000 is occupied, choose a different port in the Uvicorn command. For a fresh Aurora baseline after editing the case, set `MISSAI_RELATE_PATH` to a new `.rl` filename before restarting. See the [verification ledger](native/docs/NATIVE_QA_RUN.md) and [reuse disclosure](native/REUSED_CODE.md).

## Lovable demo page

The TypeScript project at the repository root builds the Lovable demo page, which plays a recording of the native app. For a local preview of that page, run `bun install --frozen-lockfile` and `npm run dev` from the root. The native Python app is run separately using the commands above.
