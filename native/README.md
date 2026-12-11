# MissAI TraceGraph
### Evidence you can follow. Context you can carry.

**Relate by Neo4j Hackathon 2026 · New hackathon-only synthetic prototype · 12 original fictional investigations**

A local-first case intelligence workbench for authorized humanitarian case reviewers, journalists, and historical researchers. It links observations, witnesses, original evidence, copied publications, claims, agent actions, and accountable human reviews in **Relate**, an embedded graph database. It can surface an important distinction: **seven reports may represent only three original sources**.

**What it does:** open a fictional case → inspect a timeline and clickable evidence graph → trace reposts back to source → compare differing witness accounts → add a proposed observation → record a reviewer rationale → save/export → verify the single-file graph survives reopening.

**What it does not do:** search for real missing people, scrape live social media, track persons, identify faces, verify accusations, issue emergency guidance, or make autonomous factual conclusions. All demo cases are invented. It has no public authentication or real-case data security model. **Do not use with real personal or sensitive case data.**

![Live dashboard](../public/demo-assets/aurora-desktop.jpg)

## Setup: running the REAL Relate mode (hackathon requirement)

Requires Python **3.11+**, an internet-enabled development environment (to download dependencies), and current Relate-supported platform architecture. The reference implementation uses FastAPI and `relate-db` from Python, with vanilla responsive HTML/CSS/JS—no frontend build tooling or external API key.

```bash
# Mac, Linux, or Windows PowerShell (after you create and activate a virtual environment)
python -m venv .venv
# macOS/Linux: source .venv/bin/activate
# PowerShell:  .venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
python -m pip install -e '.[test]'

# On macOS/Linux:
export MISSAI_STORAGE=relate
# On PowerShell: $env:MISSAI_STORAGE = 'relate'

python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

Then open **http://127.0.0.1:8000**. The header must visibly say `RELATE .RL / LIVE`, and `GET /api/health` must return `"real_relate": true`. The app creates **`data/missai-demo.rl`**, containing synthetic case nodes, claims, sources, relationships and human reviews. Relate operates embedded; no separate graph server is required. The Python package is `relate-db`; import name `relate`.

Run the independent Relate smoke test after installing the package:

```bash
python scripts/verify_relate.py
pytest -q
node --check web/app.js    # optional if Node.js is installed
```

**Native verification:** Windows with Python 3.13.15 and `relate-db` 1.6.0 ran the five prepared Cypher queries, saved intake and review records, and reopened the actual single-file database. The baseline Aurora case has seven reports across three source roots. See the [QA run](docs/NATIVE_QA_RUN.md) for observed results and submission status.

## Local preview mode (NOT a qualifying Relate demo)

If the `relate-db` wheel is unavailable, you can inspect UI/flows in an explicitly labeled **JSON PREVIEW** mode. This is useful for initial prototyping, but is **not equivalent to Relate persistence and cannot satisfy the hackathon’s central technical requirement**.

```bash
python -m pip install fastapi uvicorn pydantic pytest httpx
# macOS/Linux:
export MISSAI_STORAGE=preview
# Windows PowerShell: $env:MISSAI_STORAGE = 'preview'
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

The preview writes to `data/preview-cases.json` and labels itself `JSON PREVIEW · NOT RELATE` in the interface. `MISSAI_STORAGE=auto` selects native Relate when installed and otherwise preview. For submission set `MISSAI_STORAGE=relate` to fail loudly instead of silently falling back.

## First judge walkthrough — under five minutes

1. Open **The Aurora Terminal**. Note **7 observations** and **3 original source lineages**. Read the short case setup.
2. Click **Compare witnesses**. Contrast the direct witness's account with another person's phone-clock caveat.
3. Open **Connection graph**, click a Source node, and inspect `REPOSTED_FROM` and `RETRIEVED_FROM` edges.
4. Open **Source audit**. Show three shared-origin clusters; a photo repost is not a new independent eyewitness. Show inspectable Cypher and rows.
5. Open **Review room**, mark one claim `DISPUTED` and supply the rationale. The old claim remains in place, linked to the new `Review` node.
6. Open **Intake desk**, add a **fictional** observation against an existing artifact, then refresh graph and audit.
7. Open **Handoff**, click **Verify persistent storage**. In real Relate mode the writer is closed, the `.rl` file is reopened read-only and queried, then writer reopens. The state should match.
8. Download the native Relate graph from **Handoff**. You can also export the selected synthetic case as JSON for inspection. For a repeatable first-run demo with the original seven observations, set `MISSAI_RELATE_PATH` to a new `.rl` path before starting the server.

## Data model

```text
(:Case)-[:HAS_OBSERVATION]->(:Observation)
(:Observation)-[:SUPPORTED_BY]->(:Evidence)-[:RETRIEVED_FROM]->(:Source)
(:Source)-[:REPOSTED_FROM]->(:Source)  // follow to true origin
(:Observation)-[:AT]->(:Place)
(:Observation)-[:REPORTED_BY]->(:Person)
(:Case)-[:HAS_CLAIM]->(:Claim)-[:ABOUT]->(:Observation)
(:Claim)-[:CONTRADICTS]->(:Claim)
(:AgentRun)-[:READ]->(:Evidence)
(:AgentRun)-[:PROPOSED]->(:Claim)
(:Review)-[:DECIDES]->(:Claim)
```

Every node carries `id`, `case_id`, `kind` and serialized JSON `data`. Relate graph writes and reads are implemented in `app/storage.py` using allowlisted node labels and relationship types. Cypher is parameterized; no arbitrary user-supplied Cypher write endpoint exists. The fixed source and timeline queries are in `app/core.py` and the `/api/cases/{id}/query/{intent}` endpoint.

## Repository map

```text
app/                  FastAPI API, domain logic, real Relate + explicit preview adapters
web/                  Original editorial responsive dashboard; zero external JS/CDN
scenarios/            12 case-specific JSON evidence graphs and witness statements
scripts/              Generate scenarios, generate case anthology, verify Relate
prompts/              20 detailed sequential Codex prompts plus PROMPT_INDEX.md
tests/                Domain + API + preview persistence tests
MULTI_SCENARIO_CASE_FILES.md     12 full narrative dossiers with reveals and tests
SCENARIO_EVALUATION_MATRIX.csv   120 scenario-specific planned acceptance checks
docs/                 Architecture, Master PRD, UX, risk, brand, demo, screens
REUSED_CODE.md         Competition disclosure guide
CHANGELOG.md           Actual authored vs blocked scope
```

## API overview

| Endpoint | Action |
|---|---|
| `GET /api/health` | Real Relate active? synthetic-only state |
| `GET /api/cases` | 12 cases with provenance metrics |
| `GET /api/cases/{id}` | Full synthetic case data from selected store |
| `GET /api/cases/{id}/graph` | Nodes + typed edges |
| `GET /api/cases/{id}/insights` | Timeline, independent-source clusters, provenance and review queue |
| `GET /api/cases/{id}/query/{intent}` | Five allowlisted graph questions plus Cypher text and actual Cypher rows in real mode |
| `POST /api/cases/{id}/observations` | New unreviewed fictional intake, agent-run audit + connections |
| `POST /api/cases/{id}/claims/{claim}/reviews` | Human decision and rationale appended |
| `GET /api/cases/{id}/export` | Download synthetic case JSON |
| `POST /api/cases/{id}/verify-persistence` | Close/reopen/read single-file Relate in native mode |
| `GET /api/handoff/relate` | Download the complete twelve-case native graph after releasing the writer |

## Hackathon rules and honest disclosures

The competition asks for a public GitHub repo with topic **`relate`**, setup documentation, source and demo video (1–2 minutes), a persistent Relate store and meaningful connected-context use. Official pages: https://relate.devpost.com/ and https://relate.devpost.com/rules ; official Relate docs: https://relatedb.ai/docs/get-started/python/ . Submission deadline **11 December 2026 at 6:00 p.m. PST** (**12 December at 4:00 a.m. Botswana time**).

The provided concept originated from an existing MissAI idea. **The competition rules limit what is eligible; disclose any pre-existing code, prompts, assets and idea origins according to the rules.** `REUSED_CODE.md` is supplied for completion. All source code in this package was newly drafted during this work; this statement does not independently establish the project’s eligibility or your own prior submissions.

## Operational caveats

- Local-only prototype, no authentication/multi-tenant controls, no external case intake, no live LLM. Production human-rights/casework use requires separate engineering, legal approval and security audits.
- The five graph questions include deterministic explainable analysis; a real LLM can be added **after** source-independent reasoning and rights controls are proven.
- No real missing-person photos, names, sensitive locations or identifiable witness records may be loaded as examples.
- Browser preview design screenshot files in `docs/` were rendered from an offline mock of the UI, **not** screenshots of native Relate running.

See `docs/MASTER_PRD.md`, `docs/USER_FLOWS.md`, `MULTI_SCENARIO_CASE_FILES.md`, `docs/IMPLEMENTATION_ROADMAP.md` and `prompts/` for full build and submission guidance.

## Structured build handoff and case anthology

- **Start with** [`prompts/PROMPT_INDEX.md`](prompts/PROMPT_INDEX.md) and [`prompts/00_ELIGIBILITY_AND_REPO_AUDIT.md`](prompts/00_ELIGIBILITY_AND_REPO_AUDIT.md). Prompt 01 installs/validates the native Relate runtime.
- **One-shot agent instruction:** [`ONE_SHOT_SUPERPROMPT.md`](ONE_SHOT_SUPERPROMPT.md), with detailed ongoing engineer contract in [`docs/CODEX_MASTER_HANDOFF.md`](docs/CODEX_MASTER_HANDOFF.md).
- **Narrative test dossiers:** [`MULTI_SCENARIO_CASE_FILES.md`](MULTI_SCENARIO_CASE_FILES.md) includes all 12 fictional stories, conflicting witness quotes, artifact provenance and facilitator reveals.
- **Quality matrix:** `SCENARIO_EVALUATION_MATRIX.csv` records the 120 checks from the twelve-case native run. The separate 197 planned requirement and QA entries retain their own status.
- **Visual references:** actual authored interface mock-render screenshots in `docs/dashboard_desktop.png`, `docs/graph_desktop.png`, `docs/dashboard_mobile.png`. These images were rendered against offline synthetic fixtures, not a running Relate build.

Run `scripts/verify_relate.py` after installing on a new machine. GitHub publication and Devpost entry status are tracked separately from local verification.
