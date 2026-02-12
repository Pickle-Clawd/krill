"use client";

import { useState, useCallback, useMemo } from "react";
import { JsonEditor } from "@/components/JsonEditor";
import { DiffViewer } from "@/components/DiffViewer";
import { parseJSON, computeDiff, DiffResult } from "@/lib/json-diff";

export default function Home() {
  const [leftJson, setLeftJson] = useState("");
  const [rightJson, setRightJson] = useState("");
  const [diffs, setDiffs] = useState<DiffResult[] | null>(null);
  const [hasCompared, setHasCompared] = useState(false);

  const leftParsed = useMemo(() => parseJSON(leftJson), [leftJson]);
  const rightParsed = useMemo(() => parseJSON(rightJson), [rightJson]);

  const canCompare = leftParsed.valid && rightParsed.valid;

  const handleCompare = useCallback(() => {
    if (!canCompare) return;
    const differences = computeDiff(leftParsed.data, rightParsed.data);
    setDiffs(differences);
    setHasCompared(true);
  }, [canCompare, leftParsed.data, rightParsed.data]);

  const handleSwap = useCallback(() => {
    const temp = leftJson;
    setLeftJson(rightJson);
    setRightJson(temp);
    setDiffs(null);
    setHasCompared(false);
  }, [leftJson, rightJson]);

  const handleClear = useCallback(() => {
    setLeftJson("");
    setRightJson("");
    setDiffs(null);
    setHasCompared(false);
  }, []);

  const handleLoadSample = useCallback(() => {
    setLeftJson(JSON.stringify({
      name: "krill",
      version: "1.0.0",
      features: ["diff", "highlight"],
      config: {
        theme: "ocean",
        darkMode: true
      }
    }, null, 2));

    setRightJson(JSON.stringify({
      name: "krill",
      version: "1.1.0",
      features: ["diff", "highlight", "export"],
      config: {
        theme: "deep-sea",
        darkMode: true,
        animations: true
      },
      author: "Claude"
    }, null, 2));

    setDiffs(null);
    setHasCompared(false);
  }, []);

  return (
    <div className="min-h-screen relative z-10">
      {/* Header */}
      <header className="border-b border-[var(--border)] bg-[var(--surface)]/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-3xl animate-float">🦐</span>
              <div>
                <h1 className="text-2xl font-bold text-[var(--biolum-cyan)] text-glow">
                  krill
                </h1>
                <p className="text-xs text-[var(--foreground)]/50">
                  minimal json diff viewer
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleLoadSample}
                className="px-3 py-1.5 text-sm rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors"
              >
                Load Sample
              </button>
              <a
                href="https://github.com/Pickle-Clawd/krill"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[var(--foreground)]/60 hover:text-[var(--foreground)] transition-colors"
              >
                <GitHubIcon />
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Editor Section */}
        <section className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4">
            <JsonEditor
              value={leftJson}
              onChange={(v) => {
                setLeftJson(v);
                setHasCompared(false);
              }}
              placeholder='Paste your original JSON here...\n\n{\n  "example": "data"\n}'
              label="Original JSON"
              error={leftJson && !leftParsed.valid ? leftParsed.error : undefined}
            />

            <div className="flex lg:flex-col items-center justify-center gap-2 py-2">
              <button
                onClick={handleSwap}
                className="p-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors"
                title="Swap JSON"
              >
                <SwapIcon />
              </button>
            </div>

            <JsonEditor
              value={rightJson}
              onChange={(v) => {
                setRightJson(v);
                setHasCompared(false);
              }}
              placeholder='Paste your modified JSON here...\n\n{\n  "example": "updated"\n}'
              label="Modified JSON"
              error={rightJson && !rightParsed.valid ? rightParsed.error : undefined}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-center gap-4 mt-6">
            <button
              onClick={handleCompare}
              disabled={!canCompare}
              className={`
                px-8 py-3 text-lg font-medium rounded-lg transition-all duration-200
                ${canCompare
                  ? "bg-[var(--biolum-cyan)] text-[var(--ocean-deep)] hover:bg-[var(--biolum-cyan)]/90 glow-cyan"
                  : "bg-[var(--ocean-mid)] text-[var(--foreground)]/40 cursor-not-allowed"
                }
              `}
            >
              Compare
            </button>
            <button
              onClick={handleClear}
              className="px-6 py-3 text-lg font-medium rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors"
            >
              Clear All
            </button>
          </div>
        </section>

        {/* Results Section */}
        {hasCompared && diffs !== null && (
          <section className="glow-cyan-strong rounded-xl p-1">
            <div className="bg-[var(--ocean-dark)] rounded-lg p-6">
              <h2 className="text-xl font-semibold text-[var(--biolum-cyan)] mb-4">
                Differences
              </h2>
              <DiffViewer diffs={diffs} />
            </div>
          </section>
        )}

        {/* Empty State */}
        {!hasCompared && (
          <section className="text-center py-16">
            <div className="text-6xl mb-4 opacity-30">🌊</div>
            <p className="text-[var(--foreground)]/40 text-lg">
              Paste your JSON objects above and click Compare
            </p>
            <p className="text-[var(--foreground)]/30 text-sm mt-2">
              Differences will be highlighted in green, red, and yellow
            </p>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]/50 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-[var(--foreground)]/40">
            Built with care from the depths of the ocean. 100% client-side, no data leaves your browser.
          </p>
        </div>
      </footer>
    </div>
  );
}

function SwapIcon() {
  return (
    <svg
      className="w-5 h-5"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg
      className="w-6 h-6"
      fill="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
      />
    </svg>
  );
}
