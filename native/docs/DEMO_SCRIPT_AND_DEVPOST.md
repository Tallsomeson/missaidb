# MISSAI TRACEGRAPH — HACKATHON DEMO, DEVPOST ENTRY & JUDGING STORY
**v1.0 · Deadline: December 11, 2026 6:00 p.m. PST = December 12, 4:00 a.m. Botswana. Verify current rules before submission.**

## Submission objective

Judges should see that **Relate actually matters**: if the relationships between observation, evidence, original source, claim, agent and reviewer disappeared, MissAI could no longer tell one original photograph from three separate witnesses or preserve the exact reasoning behind a human decision. A generic RAG chatbot wouldn't capture this reliably. The app must demonstrate the graph query and the `.rl` source of truth live. Do not present static mocked visuals as native Relate proof.

## One hundred and twenty second demo storyboard

| Time | Video | Spoken words (adapt naturally) | Proof |
|---|---|---|---|
| 0–12s | MissAI wordmark and Aurora case overview | “Seven reports. Five witness and reporter roles. But how much of it is independent evidence?” | Case has 7 obs, 5 witness roles |
| 12–27s | Overview witness excerpt and source notes | “One witness saw a red jacket, not a face. A later report repeats a photograph. These are not the same kind of claim.” | Real source quotes, synthetic warning |
| 27–45s | Click Source Audit clusters | “MissAI traces each evidence artifact to its origin. Seven reports collapse into three original source lineages.” | Relate-backed provenance, visible source IDs |
| 45–62s | Graph filter, click source node | “The graph isn't decoration. Every link is persisted in Relate: observation, evidence, origin and interpretation.” | Native graph and inspectable Cypher |
| 62–76s | Compare Witnesses | “Different clocks and incomplete observation produce apparent contradictions. MissAI keeps those questions open.” | Side-by-side exact quotes |
| 76–91s | Review a Claim, reason entered | “I can dispute this interpretation without destroying the original evidence. My reason becomes a Review node.” | Actual write + Review→DECIDES |
| 91–102s | Intake add fictional observation | “A new statement creates an unreviewed claim and an auditable agent step—not an invented answer.” | Real data write to `.rl` |
| 102–113s | Handoff verify | “Close, reopen and inspect the same Relate file. The context comes with the case.” | Native persisted=true, file exists |
| 113–120s | Return to hero and open 12-case rail | “The missing link wasn't a person. It was between the evidence.” | Twelve invented contexts, no fake live tracking |

**Fallback if 120 seconds is too dense:** omit the new intake and secondary cases; focus on case, source origin, graph, human review and persistence in 90 seconds. Never cut the native Relate proof.

## Scripted judge click path

Open `http://127.0.0.1:8000`, verify header **RELATE .RL / LIVE**. Select **Aurora**, show 7 and 3 stats, Source audit, click original photograph source, show Cypher, Compare Witnesses, Review, Handoff; if time permits click **Paper Lantern** to show that graph reasoning is useful to investigative journalists even without missing-person scenarios. If you plan to show the 10k-word scenario anthology, mention it in a one-line caption, not a separate reading.

## Ready-to-edit Devpost entry

**Title:** MissAI TraceGraph — Evidence you can follow. Context you can carry.

**Tagline:** Seven reports. Three original sources. One connected answer about provenance—not identity.

**Problem:** Investigative reviewers are handed disconnected witness statements, photos, screenshots, press reports, technical logs and AI suggestions. It is easy to mistake five copies of one original for five independent sources, misread a timestamp or overwrite a disputed interpretation. These failures harm journalistic accuracy, humanitarian review and reproducibility.

**Solution:** MissAI TraceGraph keeps a connected, case-specific evidence memory in **Relate by Neo4j**. Every observation links to its artifact and original source; every agent proposal links to what it read; every human decision links to the claim it reviewed. The dashboard shows a chronological case, an interactive source graph, witness comparison, shared-origin detector, inspectable Cypher, real review workflow and portable handoff.

**Why Relate:** Our case graph is embedded in a single `.rl` store. Five parameterized Cypher queries expose timelines, provenance, shared source origins, contradictions and the agent audit. The Windows native smoke test verified that the review and intake survived a close and read-only reopen. The demo runs without a remote graph server or model key.

**Tools:** Embedded Relate 1.6.0, FastAPI, Uvicorn, Pydantic, and a handwritten HTML/CSS/JavaScript interface. Codex assisted with implementation and verification. Intake uses deterministic structured input.

**Demo:** The fictional Aurora case has seven reports and five witness/reporter roles. The graph reveals just three original source lineages. A reviewer disputes a proposed identity claim with rationale, adds a new observation, and carries the graph forward in the portable file. Eleven other fictional cases explore journalism, document errors, oral histories, humanitarian logistics and research integrity.

**Safety:** All testimony and records are synthetic. MissAI does not identify faces, locate real people, scrape personal information, publish real case records or make autonomous emergency/law-enforcement decisions. It is a training prototype rather than a deployed humanitarian case management system.

**Open source & reproducibility:** The package includes the MIT license, editable-install instructions and a reuse disclosure. Verification used Python 3.13.15 on Windows with Relate 1.6.0. The team must attach the public tagged repository and a publicly accessible link to the recorded demo before submission.

## Competition rule checklist (verify against current Devpost)

- [ ] Entrant registered, eligibility and prior code conflict resolved.
- [ ] Public source repository with appropriate open-source LICENSE and `relate` topic.
- [ ] Project started/eligible under rule dates, preexisting code/idea use disclosed in `REUSED_CODE.md`.
- [ ] README includes actual commands, schema, `.rl` location, examples and explicit requirements.
- [ ] Demo uses native Relate and five graph questions; inspectable source path.
- [ ] Single-file persistence or store availability demonstrated and actual CLI/Python inspection documented.
- [ ] Twelve original scenarios all clearly fictional.
- [ ] Privacy/safety notes in README; no real case PII submitted.
- [ ] Actual test command and observed results included (preview and native separately).
- [ ] 1–2-minute narrated or silent screen recording uploaded and accessible.
- [ ] Devpost form completed **before 11 Dec 2026 6:00 p.m. PST**.
- [ ] Submission verified in entrant account; no success claimed based solely on form load.

## Five judging criteria to lead with

1. **Creativity:** evidence-source independence as a memorable graph insight, original editorial interface.
2. **Connected context / Relate:** real typed relationships and persistent `.rl`, not decorative graph.
3. **Functionality:** 12 cases, new observation, review mutation, source audit and reopen.
4. **Usefulness:** journalists, humanitarians and researchers can challenge false corroboration and preserve corrections.
5. **Reproducibility:** code, setup, no-key synthetic fixtures, automated tests and exact expected outputs.

## Final production considerations

The role of MissAI in a future authorized newsroom or NGO workflow would require source protection, legal review, consent, access controls and incident response. That is a roadmap, not a hackathon capability. No commercial claims or judges' results are promised.
