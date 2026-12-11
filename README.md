# MissAI TraceGraph

**Seven reports. Three original sources. Follow the evidence back to where it started.**

A local-first evidence review workbench for teams investigating fragmented reports. Built for the Relate by Neo4j Hackathon using twelve fictional cases.

[Watch the 45-second demo](https://raw.githubusercontent.com/Tallsomeson/missaidb/lovable-demo/public/demo-assets/missai-native-demo.webm) · [Try the demo locally](#run-the-native-app) · [Verify the graph](#verify-the-graph) · [Submission and disclosures](native/docs/DEVPOST_SUBMISSION.md)

![The live Aurora Terminal dashboard showing seven observations and three original sources](public/demo-assets/aurora-desktop.jpg)

## The Aurora reveal

A witness notebook, a cellphone photograph, and a clinic daybook appear across seven reports. One blog quotes the daybook. A shift summary repeats the notebook. Two posts recirculate the same photo. Counting each report as independent would make the evidence look stronger than it is.

| Original source | Reports tracing back to it |
| --- | ---: |
| Cellphone photograph | 3 |
| Witness intake notebook | 2 |
| Clinic front desk daybook | 2 |
| **3 original sources** | **7 reports** |

Reviewers can open a cluster, follow a copied report back to its artifact, and see the source IDs and query behind the count. They can then compare witness statements and dispute a claim with a reason that stays in the case.

## Relate at a glance

| | What judges can inspect |
| --- | --- |
| **Engine** | Relate embedded in Python via `relate-db`, verified with version 1.6.0. |
| **Store** | `native/data/missai-demo.rl` by default. It is created and seeded with 12 fictional cases on first run. |
| **Queries** | Five parameterized Cypher intents for timeline, evidence provenance, source origins, contradictions, and agent/reviewer audit. The interface shows executed Cypher and native results. |
| **Writes** | Intake and review changes are transactional. Intake records what it read and creates a proposed claim for human review. |
| **Handoff** | The app closes the writer, reopens the file read-only for verification, and restores the writer. The complete graph can be downloaded as one file. |
| **Requirements** | Git and Python 3.11 or later on a platform supported by the Relate wheel. No API key, Docker, or separate database server for the native demo. |

## Run the native app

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

Open [localhost:8000](http://127.0.0.1:8000/) and check for **RELATE .RL / LIVE**. The Windows setup was verified from a fresh anonymous GitHub clone with Python 3.13.15 and Relate 1.6.0.

### A two-minute judge walkthrough

1. **See the reveal.** Open **The Aurora Terminal → Source audit → Shared origins**. The fresh case shows seven reports grouped under three original sources. Open an observation ID to follow its evidence.
2. **Review a claim.** Compare two accounts in **Compare witnesses**, then open **Review room**. Dispute a claim with a written reason.
3. **Add evidence context.** In **Intake desk**, submit a fictional observation linked to an existing artifact. Open **Source audit → Agent audit** to see what intake read and proposed.
4. **Prove persistence.** Open **Handoff → Verify persistent storage**. After one intake and one review on a fresh Aurora case, expect **8 observations · 1 review**. Download the Relate graph for independent inspection.

## How the graph answers the question

```text
Case ──HAS_OBSERVATION──▶ Observation ──SUPPORTED_BY──▶ Evidence
Evidence ──RETRIEVED_FROM──▶ Source ──REPOSTED_FROM──▶ Original source
AgentRun ──READ──▶ Evidence
AgentRun ──PROPOSED──▶ Claim ◀──DECIDES── Review
Claim ──CONTRADICTS──▶ Claim
```

The source audit starts with the case’s observations, follows each artifact to its retrieved source, and traverses up to 32 repost links to a root. It counts distinct observation IDs per root. The `$case_id` parameter confines the query to the selected case.

```cypher
MATCH (c:Case {id:$case_id})-[:HAS_OBSERVATION]->(o:Observation)
      -[:SUPPORTED_BY]->(e:Evidence)-[:RETRIEVED_FROM]->(s:Source)
MATCH (s)-[:REPOSTED_FROM*0..32]->(root:Source)
WHERE root.case_id = $case_id AND root.origin_id IS NULL
  AND NOT (root)-[:REPOSTED_FROM]->(:Source)
RETURN root.id AS origin_id, collect(DISTINCT o.id) AS observations,
       count(DISTINCT o.id) AS report_count
ORDER BY report_count DESC, origin_id LIMIT 200
```

![Live source audit after adding a synthetic observation, showing shared-origin clusters and native Cypher rows](native/docs/aurora-native-cypher.jpg)

*The source audit after intake adds an eighth observation. The original three source roots remain the same.*

## Verify the graph

From `native/`, run these commands with the virtual environment’s Python executable.

```bash
python scripts/verify_relate.py
python -m pytest -q
```

The smoke test uses a fresh temporary Relate file. It checks **12 seeded cases**, Aurora’s **7 reports → 3 roots**, all **5 native queries**, and **8 observations with 1 review** after a read-only reopen. The fresh GitHub clone run finished with **68 tests passed** and one test-client deprecation warning. See the [QA ledger](native/docs/NATIVE_QA_RUN.md) and [120-case-check matrix](native/SCENARIO_EVALUATION_MATRIX.csv) for the scope of the checks.

For independent inspection with the optional Relate CLI, stop the app first so the single-file writer releases the store. From the repository root:

```sh
relate --database ./native/data/missai-demo.rl --read-only "MATCH (c:Case) RETURN count(c) AS cases"
```

Expect **12**. A downloaded handoff file can be inspected at its own path without stopping the app.

## Configuration and repository layout

| Setting | Purpose |
| --- | --- |
| `MISSAI_STORAGE=relate` | Requires the native engine at launch. |
| `MISSAI_RELATE_PATH` | Use a different `.rl` path for a clean run or to keep a previous session. |
| Uvicorn `--port` | Change the default from 8000 if that port is occupied. |

The Python workbench is in [native/app](native/app), its interface in [native/web](native/web), and its fictional datasets in [native/scenarios](native/scenarios). The TypeScript project at the repository root builds the Lovable demo page. The native app runs separately using the commands above.

## Scope, tools, and license

MissAI is a synthetic training workbench. Source lineage shows how reports are connected. It does not establish who a person is or whether a report is true. The native demo uses one local writer and has no production access controls.

Built with Relate, Cypher, Python, FastAPI, Uvicorn, Pydantic, HTML, CSS, JavaScript, pytest, and Playwright. The Lovable demo page uses React, TypeScript, and Tailwind CSS. Lovable and OpenAI Codex assisted development, and Playwright assisted browser verification and capture. Intake is deterministic and review decisions are human.

[MIT License](LICENSE) · [Reuse disclosure](native/REUSED_CODE.md)
