import { diff, Diff } from "deep-diff";

export type DiffKind = "N" | "D" | "E" | "A";

export interface DiffResult {
  kind: DiffKind;
  path: string[];
  lhs?: unknown;
  rhs?: unknown;
  index?: number;
  item?: {
    kind: DiffKind;
    lhs?: unknown;
    rhs?: unknown;
  };
}

export interface DiffSummary {
  additions: number;
  deletions: number;
  modifications: number;
  total: number;
}

export interface ParsedJSON {
  valid: boolean;
  data?: unknown;
  error?: string;
}

export function parseJSON(input: string): ParsedJSON {
  if (!input.trim()) {
    return { valid: false, error: "Empty input" };
  }
  try {
    const data = JSON.parse(input);
    return { valid: true, data };
  } catch (e) {
    const error = e instanceof Error ? e.message : "Invalid JSON";
    return { valid: false, error };
  }
}

export function computeDiff(left: unknown, right: unknown): DiffResult[] {
  const differences = diff(left, right);
  if (!differences) return [];
  return differences.map((d: Diff<unknown>) => ({
    kind: d.kind,
    path: d.path ?? [],
    lhs: "lhs" in d ? d.lhs : undefined,
    rhs: "rhs" in d ? d.rhs : undefined,
    index: "index" in d ? d.index : undefined,
    item: "item" in d ? d.item : undefined,
  }));
}

export function summarizeDiff(diffs: DiffResult[]): DiffSummary {
  const summary: DiffSummary = {
    additions: 0,
    deletions: 0,
    modifications: 0,
    total: diffs.length,
  };

  for (const d of diffs) {
    switch (d.kind) {
      case "N":
        summary.additions++;
        break;
      case "D":
        summary.deletions++;
        break;
      case "E":
        summary.modifications++;
        break;
      case "A":
        if (d.item?.kind === "N") summary.additions++;
        else if (d.item?.kind === "D") summary.deletions++;
        else summary.modifications++;
        break;
    }
  }

  return summary;
}

export function formatPath(path: string[]): string {
  if (path.length === 0) return "root";
  return path.map((p, i) => {
    if (typeof p === "number" || /^\d+$/.test(p)) {
      return `[${p}]`;
    }
    return i === 0 ? p : `.${p}`;
  }).join("");
}

export function formatValue(value: unknown): string {
  if (value === undefined) return "undefined";
  if (value === null) return "null";
  if (typeof value === "string") return `"${value}"`;
  if (typeof value === "object") {
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  }
  return String(value);
}

export function generateDiffText(diffs: DiffResult[]): string {
  if (diffs.length === 0) {
    return "No differences found. The JSON objects are identical.";
  }

  const lines: string[] = [];
  const summary = summarizeDiff(diffs);

  lines.push(`=== JSON Diff Summary ===`);
  lines.push(`Additions: ${summary.additions}`);
  lines.push(`Deletions: ${summary.deletions}`);
  lines.push(`Modifications: ${summary.modifications}`);
  lines.push(`Total changes: ${summary.total}`);
  lines.push("");
  lines.push("=== Changes ===");
  lines.push("");

  for (const d of diffs) {
    const path = formatPath(d.path);

    switch (d.kind) {
      case "N":
        lines.push(`+ ${path}: ${formatValue(d.rhs)}`);
        break;
      case "D":
        lines.push(`- ${path}: ${formatValue(d.lhs)}`);
        break;
      case "E":
        lines.push(`~ ${path}:`);
        lines.push(`  - ${formatValue(d.lhs)}`);
        lines.push(`  + ${formatValue(d.rhs)}`);
        break;
      case "A":
        const arrayPath = `${path}[${d.index}]`;
        if (d.item?.kind === "N") {
          lines.push(`+ ${arrayPath}: ${formatValue(d.item.rhs)}`);
        } else if (d.item?.kind === "D") {
          lines.push(`- ${arrayPath}: ${formatValue(d.item.lhs)}`);
        }
        break;
    }
    lines.push("");
  }

  return lines.join("\n");
}
