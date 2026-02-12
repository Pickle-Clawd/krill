"use client";

import { useState, useMemo } from "react";
import { DiffResult, formatPath, formatValue, summarizeDiff, generateDiffText } from "@/lib/json-diff";

interface DiffViewerProps {
  diffs: DiffResult[];
}

type ViewMode = "tree" | "line";

export function DiffViewer({ diffs }: DiffViewerProps) {
  const [viewMode, setViewMode] = useState<ViewMode>("tree");
  const [copied, setCopied] = useState(false);

  const summary = useMemo(() => summarizeDiff(diffs), [diffs]);

  const handleCopy = async () => {
    const text = generateDiffText(diffs);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      console.error("Failed to copy");
    }
  };

  if (diffs.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <div className="text-4xl mb-4">🦐</div>
        <p className="text-[var(--biolum-green)] font-medium">
          No differences found
        </p>
        <p className="text-sm text-[var(--foreground)]/60 mt-1">
          The JSON objects are identical
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Summary Bar */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4 text-sm">
          <span className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded bg-[var(--diff-add-border)]"></span>
            <span className="text-[var(--biolum-green)]">+{summary.additions} added</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded bg-[var(--diff-remove-border)]"></span>
            <span className="text-[var(--coral-pink)]">-{summary.deletions} removed</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="inline-block w-3 h-3 rounded bg-[var(--diff-change-border)]"></span>
            <span className="text-[var(--warning-amber)]">~{summary.modifications} modified</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg overflow-hidden border border-[var(--border)]">
            <button
              onClick={() => setViewMode("tree")}
              className={`px-3 py-1.5 text-sm transition-colors ${
                viewMode === "tree"
                  ? "bg-[var(--biolum-cyan)]/20 text-[var(--biolum-cyan)]"
                  : "bg-[var(--surface)] text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
              }`}
            >
              Tree
            </button>
            <button
              onClick={() => setViewMode("line")}
              className={`px-3 py-1.5 text-sm transition-colors ${
                viewMode === "line"
                  ? "bg-[var(--biolum-cyan)]/20 text-[var(--biolum-cyan)]"
                  : "bg-[var(--surface)] text-[var(--foreground)]/60 hover:text-[var(--foreground)]"
              }`}
            >
              Line
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-1.5 text-sm rounded-lg border border-[var(--border)] bg-[var(--surface)] hover:bg-[var(--surface-hover)] transition-colors"
          >
            {copied ? (
              <>
                <CheckIcon />
                <span className="text-[var(--biolum-green)]">Copied!</span>
              </>
            ) : (
              <>
                <CopyIcon />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Diff Content */}
      <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        {viewMode === "tree" ? (
          <TreeView diffs={diffs} />
        ) : (
          <LineView diffs={diffs} />
        )}
      </div>
    </div>
  );
}

function TreeView({ diffs }: { diffs: DiffResult[] }) {
  return (
    <div className="divide-y divide-[var(--border)]">
      {diffs.map((d, i) => (
        <DiffTreeItem key={i} diff={d} />
      ))}
    </div>
  );
}

function DiffTreeItem({ diff }: { diff: DiffResult }) {
  const path = formatPath(diff.path);

  const getKindStyles = () => {
    switch (diff.kind) {
      case "N":
        return {
          bg: "bg-[var(--diff-add-bg)]",
          border: "border-l-[var(--diff-add-border)]",
          icon: "+",
          label: "Added",
        };
      case "D":
        return {
          bg: "bg-[var(--diff-remove-bg)]",
          border: "border-l-[var(--diff-remove-border)]",
          icon: "-",
          label: "Removed",
        };
      case "E":
        return {
          bg: "bg-[var(--diff-change-bg)]",
          border: "border-l-[var(--diff-change-border)]",
          icon: "~",
          label: "Modified",
        };
      case "A":
        if (diff.item?.kind === "N") {
          return {
            bg: "bg-[var(--diff-add-bg)]",
            border: "border-l-[var(--diff-add-border)]",
            icon: "+",
            label: "Array item added",
          };
        } else if (diff.item?.kind === "D") {
          return {
            bg: "bg-[var(--diff-remove-bg)]",
            border: "border-l-[var(--diff-remove-border)]",
            icon: "-",
            label: "Array item removed",
          };
        }
        return {
          bg: "bg-[var(--diff-change-bg)]",
          border: "border-l-[var(--diff-change-border)]",
          icon: "~",
          label: "Array modified",
        };
    }
  };

  const styles = getKindStyles();
  const arrayPath = diff.kind === "A" ? `${path}[${diff.index}]` : path;

  return (
    <div className={`p-4 border-l-4 ${styles.bg} ${styles.border}`}>
      <div className="flex items-start gap-3">
        <span className="font-mono text-lg font-bold opacity-60">{styles.icon}</span>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <code className="text-sm font-mono text-[var(--biolum-cyan)]">{arrayPath}</code>
            <span className="text-xs px-2 py-0.5 rounded bg-[var(--ocean-mid)] text-[var(--foreground)]/60">
              {styles.label}
            </span>
          </div>

          {diff.kind === "E" && (
            <div className="flex flex-col gap-1 text-sm font-mono">
              <div className="flex items-start gap-2">
                <span className="text-[var(--coral-pink)]">-</span>
                <pre className="whitespace-pre-wrap break-all text-[var(--coral-pink)]/80">
                  {formatValue(diff.lhs)}
                </pre>
              </div>
              <div className="flex items-start gap-2">
                <span className="text-[var(--biolum-green)]">+</span>
                <pre className="whitespace-pre-wrap break-all text-[var(--biolum-green)]/80">
                  {formatValue(diff.rhs)}
                </pre>
              </div>
            </div>
          )}

          {diff.kind === "N" && (
            <pre className="text-sm font-mono whitespace-pre-wrap break-all text-[var(--biolum-green)]/80">
              {formatValue(diff.rhs)}
            </pre>
          )}

          {diff.kind === "D" && (
            <pre className="text-sm font-mono whitespace-pre-wrap break-all text-[var(--coral-pink)]/80">
              {formatValue(diff.lhs)}
            </pre>
          )}

          {diff.kind === "A" && diff.item && (
            <pre className="text-sm font-mono whitespace-pre-wrap break-all opacity-80">
              {formatValue(diff.item.kind === "N" ? diff.item.rhs : diff.item.lhs)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

function LineView({ diffs }: { diffs: DiffResult[] }) {
  const text = generateDiffText(diffs);

  return (
    <pre className="p-4 text-sm font-mono whitespace-pre-wrap overflow-x-auto">
      {text.split("\n").map((line, i) => {
        let className = "";
        if (line.startsWith("+")) {
          className = "text-[var(--biolum-green)] bg-[var(--diff-add-bg)]";
        } else if (line.startsWith("-")) {
          className = "text-[var(--coral-pink)] bg-[var(--diff-remove-bg)]";
        } else if (line.startsWith("~")) {
          className = "text-[var(--warning-amber)] bg-[var(--diff-change-bg)]";
        } else if (line.startsWith("===")) {
          className = "text-[var(--biolum-cyan)] font-bold";
        }

        return (
          <div key={i} className={`px-2 -mx-2 ${className}`}>
            {line || "\u00A0"}
          </div>
        );
      })}
    </pre>
  );
}

function CopyIcon() {
  return (
    <svg
      className="w-4 h-4"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      className="w-4 h-4 text-[var(--biolum-green)]"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M5 13l4 4L19 7"
      />
    </svg>
  );
}
