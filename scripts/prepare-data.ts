/**
 * Converts raw WFO run data (meta.json + windows.jsonl) into a single runs.json file.
 * Run with: npx tsx scripts/prepare-data.ts
 */
import * as fs from "fs";
import * as path from "path";

const STRATEGY_LABELS: Record<string, string> = {
  "tcn-action-nq": "TCN Action (NQ)",
  "tcn-action-classifier": "TCN Classifier",
  "mlp-action-classifier": "MLP Classifier",
};

const METRIC_COLS = [
  "cum_return",
  "sharpe",
  "sortino",
  "max_dd",
  "trades",
  "win_rate",
  "profit_factor",
  "equity_r2",
];

const RAW_DIR = path.join(__dirname, "..", "data", "raw");
const OUT_FILE = path.join(__dirname, "..", "data", "runs.json");

interface RawWindow {
  win?: number;
  [key: string]: unknown;
}

function parseMetricValue(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const n = Number(v);
  if (!isFinite(n)) return null;
  return n;
}

function main() {
  const runs: Array<{
    runId: string;
    adapter: string;
    strategy: string;
    displayName: string;
  }> = [];

  const windows: Array<Record<string, unknown>> = [];

  const runDirs = fs
    .readdirSync(RAW_DIR)
    .filter((d) => fs.statSync(path.join(RAW_DIR, d)).isDirectory())
    .sort();

  // Count runs per strategy for display names
  const counters: Record<string, number> = {};
  const runWindowCounts: Record<string, number> = {};

  // First pass: count windows per run
  for (const dir of runDirs) {
    const windowsPath = path.join(RAW_DIR, dir, "windows.jsonl");
    if (!fs.existsSync(windowsPath)) continue;
    const lines = fs
      .readFileSync(windowsPath, "utf-8")
      .split("\n")
      .filter((l) => l.trim());
    runWindowCounts[dir] = lines.length;
  }

  // Second pass: build output
  for (const dir of runDirs) {
    const metaPath = path.join(RAW_DIR, dir, "meta.json");
    const windowsPath = path.join(RAW_DIR, dir, "windows.jsonl");

    if (!fs.existsSync(metaPath) || !fs.existsSync(windowsPath)) continue;

    const meta = JSON.parse(fs.readFileSync(metaPath, "utf-8"));
    const adapter = meta.adapter || "unknown";
    const strategy = STRATEGY_LABELS[adapter] || adapter;

    counters[strategy] = (counters[strategy] || 0) + 1;
    const nWindows = runWindowCounts[dir] || 0;
    const displayName = `${strategy} #${counters[strategy]} (${nWindows}w)`;

    runs.push({ runId: dir, adapter, strategy, displayName });

    // Parse windows
    const rawLines = fs.readFileSync(windowsPath, "utf-8").split("\n");
    for (const line of rawLines) {
      let cleaned = line.trim();
      if (!cleaned) continue;

      // Handle Infinity values (invalid JSON)
      cleaned = cleaned.replace(/:\s*Infinity/g, ": null");
      cleaned = cleaned.replace(/:\s*-Infinity/g, ": null");

      const record: RawWindow = JSON.parse(cleaned);

      const row: Record<string, unknown> = {
        runId: dir,
        strategy,
        displayName,
        window: record.win ?? 0,
      };

      for (const col of METRIC_COLS) {
        // Convert snake_case metric to camelCase
        const camel = col.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
        row[camel] = parseMetricValue(record[col]);
      }

      windows.push(row);
    }
  }

  // Sort by runId then window
  windows.sort((a, b) => {
    const runCmp = String(a.runId).localeCompare(String(b.runId));
    if (runCmp !== 0) return runCmp;
    return (a.window as number) - (b.window as number);
  });

  const output = { runs, windows };
  fs.writeFileSync(OUT_FILE, JSON.stringify(output, null, 2));

  console.log(
    `Generated ${OUT_FILE}: ${runs.length} runs, ${windows.length} windows`
  );
}

main();
