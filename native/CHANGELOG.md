# MISSAI TRACEGRAPH — CHANGELOG

## Native verification — 11 December 2026

- Fixed editable-package discovery and UTF-8 fixture loading on Windows.
- Exercised the actual Python Relate 1.6.0 wheel. Seed, review and intake writes are transactional, and failed edge creation rolls back the write.
- Added bounded native origin traversal, typed audit queries, and a downloadable native graph. The query console displays the executed Relate rows in native mode.
- Added searchable case evidence and guards against stale case and graph requests.
- Recorded native pytest, browser, and independent CLI evidence in [the QA run](docs/NATIVE_QA_RUN.md).

## 1.0.0 — 11 December 2026

- Preserved the entire user-uploaded MissAI TraceGraph updated hackathon brief unmodified under `source_materials/`.
- Implemented a local FastAPI application and original responsive editorial web UI with nine workbench views: overview, connection graph, evidence inbox, witness comparison, timeline, source audit, review room, intake desk and handoff.
- Implemented source-origin traversal, shared publication roots, cycle detection, claim review statuses, persisted preview review and synthetic intake/AgentRun links.
- Wrote a Relate `.rl` file adapter using `relate-db` public Python API with typed allowlisted Cypher and read-only reopen sequence; **native runtime unverified in authoring environment** because PyPI was unreachable. Strict mode fails closed when package unavailable.
- Added 12 full synthetic scenario JSON files, five witness/reporter roles and seven reports in Aurora, along with three actual root source lineages.
- Added the separate 10k+ word `MULTI_SCENARIO_CASE_FILES.md` anthology and 120-row `SCENARIO_EVALUATION_MATRIX.csv` with all scenario rows marked NOT RUN IN RELATE.
- Added 26-section Master PRD, 27 user flows, actual sitemap vs future screens, graph/data/API architecture, agent prompts, witness contradiction guidance, security/ethics and a full design system.
- Added the Devpost 120-second script, eligibility/reuse disclosure, 20 staged prompts, Codex master handoff, build roadmap, QA and traceability.
- Executed 54 pytest cases successfully in preview/domain mode and Node.js JS syntax check; rendered offline mocked design screenshots in Chromium for desktop and mobile with no page errors.
- **No** native Relate `.rl` file created or validated here; **no** GitHub repository pushed, hackathon registration performed, live AI provider invoked, public project deployed, real case data obtained, or Devpost submission completed.

### Next version 1.0.1 (not yet done)

- Install `relate-db` on supported internet-enabled developer machine; run `scripts/verify_relate.py` and repair native Cypher compatibility if needed.
- Add actual native integration tests and real browser end-to-end automation, stricter transaction rollback, finer source timestamps and source-lineage root Cypher performance.
- Save actual installation command and Relate version; test .rl restart and read-only query; add GitHub repo topic, real demo video and Devpost submission evidence.
