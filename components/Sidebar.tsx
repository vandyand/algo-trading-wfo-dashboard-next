"use client";

import type { RunMeta } from "@/lib/types";
import { STRATEGY_COLORS } from "@/lib/constants";

interface Props {
  runs: RunMeta[];
  selectedRunIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

export default function Sidebar({
  runs,
  selectedRunIds,
  onSelectionChange,
}: Props) {
  const allSelected = selectedRunIds.length === runs.length;

  function toggleRun(runId: string) {
    if (selectedRunIds.includes(runId)) {
      onSelectionChange(selectedRunIds.filter((id) => id !== runId));
    } else {
      onSelectionChange([...selectedRunIds, runId]);
    }
  }

  function toggleAll() {
    if (allSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(runs.map((r) => r.runId));
    }
  }

  const strategies = [...new Set(runs.map((r) => r.strategy))];

  return (
    <aside className="flex flex-col gap-5 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto lg:py-6 lg:pr-6">
      <h1 className="text-lg font-bold">WFO Dashboard</h1>

      {/* Run Selection */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-medium text-text-secondary">Select Runs</p>
          <button
            onClick={toggleAll}
            className="text-xs text-accent hover:underline"
          >
            {allSelected ? "Clear" : "Select All"}
          </button>
        </div>
        <div className="flex flex-col gap-1">
          {runs.map((run) => (
            <label
              key={run.runId}
              className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-sm hover:bg-bg-secondary/50"
            >
              <input
                type="checkbox"
                checked={selectedRunIds.includes(run.runId)}
                onChange={() => toggleRun(run.runId)}
                className="accent-accent"
              />
              <span
                className="inline-block h-2 w-2 rounded-full"
                style={{
                  backgroundColor:
                    STRATEGY_COLORS[run.strategy] ?? "#888",
                }}
              />
              <span className="truncate">{run.displayName}</span>
            </label>
          ))}
        </div>
      </div>

      <hr className="border-border" />

      {/* Strategy Legend */}
      <div>
        <p className="mb-2 text-xs font-medium text-text-secondary">
          Strategy Types
        </p>
        <div className="flex flex-col gap-1">
          {strategies.map((s) => (
            <span key={s} className="flex items-center gap-2 text-sm">
              <span
                className="inline-block h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: STRATEGY_COLORS[s] ?? "#888" }}
              />
              {s}
            </span>
          ))}
        </div>
      </div>

      <hr className="border-border" />

      {/* Architecture Info */}
      <div>
        <p className="mb-1 text-xs font-medium text-text-secondary">
          Architecture
        </p>
        <p className="text-xs leading-relaxed text-text-secondary">
          Walk-forward optimization trains a model on a rolling window, then
          tests on the next unseen period. This process repeats across the
          entire dataset, producing out-of-sample results that reflect real
          trading conditions.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-text-secondary">
          <strong className="text-text-primary">Models:</strong> Temporal
          Convolutional Networks (TCN) and MLPs trained on M5 candle data with
          multi-timeframe features.
        </p>
      </div>

      <hr className="border-border" />

      <a
        href="https://github.com/vandyand/algo-trading-wfo-dashboard"
        target="_blank"
        rel="noopener noreferrer"
        className="text-sm text-accent hover:underline"
      >
        View Source on GitHub
      </a>
      <p className="text-xs text-text-secondary">
        Built with Next.js + Recharts + Tailwind
      </p>
    </aside>
  );
}
