# Publish the twelve-case workspace at the existing Lovable URL

Use the existing repository and the `lovable-demo` branch. The Lovable server
entry can serve the native app at the existing homepage by forwarding its
HTML, CSS, JavaScript, and API requests to one Python service.

1. Deploy the `native/` directory from this repository on a Python web host
   with a persistent disk. Build with `python -m pip install -e .`. Start with
   `python -m uvicorn app.main:app --host 0.0.0.0 --port $PORT --workers 1`.
   Set `MISSAI_STORAGE=relate` and `MISSAI_RELATE_PATH` to an absolute
   path ending in `missai-demo.rl` on that disk. Configure just one instance.
2. Check that the service’s `/api/health` returns `real_relate: true` and
   `/api/cases` returns 12 cases.
3. Set `MISSAI_NATIVE_ORIGIN` to the service’s HTTPS origin in the Lovable
   deployment environment. It is a server-side setting. Keep the project on
   `lovable-demo` and publish an update to the existing URL.
4. Check the existing URL from a signed-out browser. The first screen should
   be the editorial workbench with 12 selectable cases and **RELATE .RL / LIVE**.
   Open Aurora’s **Source audit** and inspect the three native result rows.
   Use the video page while the native host is being provisioned.

## A 90-second recording

Use a fresh synthetic Relate file so Aurora starts with seven observations.
Record the new editorial workbench. Start on **Source audit**, with Aurora
selected and the native badge visible. Record at desktop size and crop away
browser tabs and personal notifications. Use the source IDs on screen as
visual proof.

| Time | Show | Say |
|---|---|---|
| 0–10s | Aurora’s **7 observations** and **3 original sources** | “Seven reports came in. Only three sources were original. Would you have counted the other four as corroboration?” |
| 10–27s | Open the cellphone photo cluster. Trace one copied artifact to the original and show the native Cypher rows. | “These three reports lead back to one photograph. MissAI follows the source chain so a repost can’t pass as a new witness.” |
| 27–42s | **Compare witnesses**, switching between Nadia and Oren. | “The accounts preserve different details and different uncertainties. A red jacket and a timestamp still leave the identity unresolved.” |
| 42–60s | Dispute a claim and save this reason: “The copied photograph adds no independent corroboration.” | “I record the reason alongside the claim. The original evidence and the disagreement stay visible.” |
| 60–76s | Add a fictional report and show its AgentRun audit. | “Intake gives the new statement a source and a review status. The system records what it read and what it proposed.” |
| 76–90s | Run **Handoff → Verify persistent storage**, then show the case switcher. | “Relate reopens the file with the review intact. The same workflow is ready across twelve fictional cases.” |

Trim pauses around typing and navigation. Add captions for **7 reports → 3
sources** and **Review preserved after reopen**. End on the confirmed
persistence result.
