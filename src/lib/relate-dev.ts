import type { Plugin } from "vite";
import { QUERIES, type QueryId } from "./case-logic";
import { parseCaseGraph, RELATE_TARGET_PATH } from "./case-persistence";

export function relateDev(): Plugin {
  return {
    name: "missai-relate",
    apply: (_, { mode }) => mode === "relate",
    async configureServer(server) {
      if (server.config.server.host !== "127.0.0.1") {
        throw new Error("Run the local Relate mode on 127.0.0.1.");
      }
      const { createRelateStore } = await import("./relate-store");
      const store = createRelateStore(RELATE_TARGET_PATH);
      server.middlewares.use("/__missai/relate", async (req, res) => {
        function send(status: number, body: unknown) {
          res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
          res.end(JSON.stringify(body));
        }

        try {
          if (!/^127\.0\.0\.1:\d+$/.test(req.headers.host ?? "")) return send(403, { error: "Local requests only." });
          if (req.method === "GET") {
            const id = new URL(req.url ?? "/", "http://127.0.0.1").searchParams.get("query");
            if (id === null) return send(200, store.read());
            if (!Object.hasOwn(QUERIES, id)) return send(400, { error: "Unknown case query." });
            return send(200, store.query(id as QueryId));
          }
          if (req.method !== "PUT") return send(405, { error: "Method unavailable." });
          if (req.headers.origin !== `http://${req.headers.host}` || req.headers["content-type"] !== "application/json") {
            return send(403, { error: "Use the local MissAI workspace to save this case." });
          }
          let raw = "";
          for await (const chunk of req) {
            raw += chunk;
            if (raw.length > 2_000_000) return send(413, { error: "The case export is too large." });
          }
          const { graph, revision } = JSON.parse(raw);
          const saved = store.save(parseCaseGraph(JSON.stringify(graph)), Number(revision));
          return saved ? send(200, saved) : send(409, { error: "This case changed in another tab. Reopen it and try again." });
        } catch (error) {
          server.config.logger.error(String(error));
          return send(500, { error: "Relate could not complete the request. Check the local server log." });
        }
      });
    },
  };
}
