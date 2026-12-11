import { createFileRoute } from "@tanstack/react-router";
import { GitBranch } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "MissAI TraceGraph | Native Relate demo" },
      { name: "description", content: "Trace seven fictional reports to three original sources in the MissAI TraceGraph demo." },
    ],
  }),
  component: DemoPage,
});

function DemoPage() {
  const demoVideo = "/demo-assets/missai-native-demo.webm?v=trimmed";

  return (
    <main className="min-h-screen bg-[#f1efe9] text-[#18232c]">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-16">
        <header className="flex items-center gap-3 border-b border-[#18232c]/20 pb-5 text-sm font-semibold">
          <GitBranch className="size-5 text-[#a23828]" aria-hidden="true" />
          MissAI TraceGraph
        </header>
        <section aria-labelledby="demo-title" className="py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#854035]">Fictional case study · Relate by Neo4j</p>
          <h1 id="demo-title" className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">Seven reports. Three original sources.</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#44515c]">
            Follow evidence to its origin, compare conflicting witness accounts, and see a human review survive reopening the Relate database.
          </p>
          <figure className="mt-8">
            <video controls playsInline preload="none" poster="/demo-assets/aurora-desktop.jpg" className="aspect-video w-full rounded-lg bg-[#18232c]" aria-label="Silent walkthrough of the native Relate app">
              <source src={demoVideo} type="video/webm" />
              <a href={demoVideo}>Download the demo video</a>
            </video>
            <figcaption className="mt-3 text-sm text-[#44515c]">45-second captioned walkthrough of the 12-case app running on native Relate.</figcaption>
          </figure>
          <a
            href="https://github.com/Tallsomeson/missaidb#run-the-native-app"
            className="mt-7 inline-flex rounded-md bg-[#18232c] px-4 py-3 text-sm font-semibold text-white hover:bg-[#33424e]"
          >
            Try the demo locally · GitHub
          </a>
          <details className="mt-6 border-t border-[#18232c]/20 pt-4">
            <summary className="cursor-pointer font-semibold">Run the 12-case native app locally</summary>
            <p className="mt-3 text-sm text-[#44515c]">
              With Python 3.11 or later, run these PowerShell commands from the MissaiDB checkout.
            </p>
            <pre className="mt-3 overflow-x-auto rounded-md bg-[#18232c] p-4 text-sm text-white"><code>{`cd native
python -m venv .venv
.\\.venv\\Scripts\\python.exe -m pip install -e '.[test]'
$env:MISSAI_STORAGE = 'relate'
.\\.venv\\Scripts\\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000`}</code></pre>
            <p className="mt-3 text-sm text-[#44515c]">Then open <code>http://127.0.0.1:8000/</code> on your machine.</p>
          </details>
        </section>
      </div>
    </main>
  );
}
