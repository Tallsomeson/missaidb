# MissAI TraceGraph — Seven Reports, Three Sources

## Inspiration

Seven reports can look like seven independent leads. But what if three are
recirculating the same photograph? When notes, images and reposts arrive
separately, reviewers can mistake repetition for corroboration. MissAI
TraceGraph makes the source chain visible before someone draws a conclusion.

## What it does

- **Source independence.** In the fictional Aurora case, seven reports trace
  to three original sources. Each cluster shows which observation IDs share
  an origin and lets a reviewer inspect the evidence and source behind them.
- **Witness and evidence review.** Reviewers can compare exact fictional
  witness quotes, inspect the graph and timeline, and dispute a claim with
  a written reason that stays attached to the claim.
- **Traceable intake.** A submitted fictional observation is linked to an
  existing artifact. The deterministic intake process records what it read
  and the unreviewed claim it proposed.
- **Portable handoff.** The workbench closes the writer, reopens the actual
  Relate file read-only, and verifies that the case survived. Reviewers can
  download the database, which contains all twelve fictional cases.

## How we built it

We embedded Relate 1.6.0 in a FastAPI application using its Python client.
Five parameterized Cypher queries cover timeline, evidence provenance,
shared origins, contradictions, and agent/reviewer audit. The shared-origins
query follows `REPOSTED_FROM` from the retrieved source to its origin. The
review trail links a human decision to the claim, while the agent audit links
the extraction run to the evidence it read and the claim it proposed. A
single `.rl` file holds the native graph.

The local workbench uses Python, FastAPI, Uvicorn, Pydantic, HTML, CSS, and
JavaScript. The Lovable demo page uses React, TypeScript, and Tailwind CSS.
We used pytest and Playwright to verify the app. Lovable and OpenAI Codex
assisted development, and browser automation assisted the screen capture.
The judge workflow requires no external LLM, API key, or paid service.

## Challenges and results

We had to keep evidence lineage and human decisions queryable while making
the case portable. Native writes are transactional, and the query console
shows actual Relate rows. The Windows verification run passed 68 pytest
tests. We opened evidence from all twelve cases in the browser and verified
that review and intake records survived reopening the native file. An
independent CLI also opened the exported database.

## Try it

Use the [installation guide](../../README.md#run-the-native-app) to run the
same workbench shown in the [45-second recording](https://raw.githubusercontent.com/Tallsomeson/missaidb/lovable-demo/public/demo-assets/missai-native-demo.webm).
Start with **The Aurora Terminal → Source audit → Shared origins**.

## Reuse and scope

The MissAI concept predates this prototype. See the [reuse disclosure](../REUSED_CODE.md)
for source history. All people, observations, and artifacts in the demo are
fictional. The tool preserves evidence and human reasoning for review.
