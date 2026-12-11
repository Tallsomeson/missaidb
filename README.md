# MissaiDB

Implement exactly the screenshot and nothing else

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/4c4a7895-e912-404c-8a91-c88ec7dbc164).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Run locally with Relate

Install Node.js 24 and Bun, then run from the repository root.

```sh
bun install --frozen-lockfile
npm run dev:relate
```

Open the loopback URL printed by Vite. The Case Workspace seeds Case Aurora on first open and saves edits in `data/missai-demo.rl`. Search covers observations and their evidence and sources. Use **Add observation** to enter synthetic data, and **Review** to record a decision and its reason. The inspector runs its five prepared Cypher queries on the embedded engine.

Use **Handoff** to reopen and compare all case records or export a portable JSON file. Import replaces the open case with the selected synthetic Case Aurora export. To migrate work from the browser preview, export the JSON there and import it into the local Relate workspace.

### Check the installation and inspect the file

```sh
node --version
bun --version
node -e "const r = require('@relate/relate'); console.log(require('@relate/relate/package.json').version); console.log(r.Database.open(':memory:').connect().query('RETURN 1 AS ok').single())"
npm test
```

The app uses the native [Relate Node.js client](https://relatedb.ai/docs/get-started/node/). The optional [Relate CLI](https://relatedb.ai/docs/get-started/install/) can independently inspect a saved file. Close the app if the CLI reports a writer lock.

```sh
relate --version
relate --database ./data/missai-demo.rl --read-only "MATCH (n) RETURN labels(n) AS labels, count(*) AS total"
```

`npm run dev` starts the browser-storage preview. The local Relate mode serves the database only on loopback. Intake is deterministic and uses synthetic data without a live model or API key.
