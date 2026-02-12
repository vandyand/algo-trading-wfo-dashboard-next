"use client";

import { useState } from "react";
import type { WfoData } from "@/lib/types";
import {
  computeEquityCurves,
  aggregateByStrategy,
  computeSummary,
} from "@/lib/data";
import Sidebar from "./Sidebar";
import SummaryMetrics from "./SummaryMetrics";
import EquityCurves from "./EquityCurves";
import StrategyTable from "./StrategyTable";
import WindowMetrics from "./WindowMetrics";

interface Props {
  data: WfoData;
}

export default function Dashboard({ data }: Props) {
  const [selectedRunIds, setSelectedRunIds] = useState(
    data.runs.map((r) => r.runId)
  );

  const filteredWindows = data.windows.filter((w) =>
    selectedRunIds.includes(w.runId)
  );
  const selectedRuns = data.runs.filter((r) =>
    selectedRunIds.includes(r.runId)
  );

  const summary = computeSummary(filteredWindows);
  const equityData = computeEquityCurves(data.windows, selectedRunIds);
  const strategyAgg = aggregateByStrategy(filteredWindows);

  return (
    <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
      {/* Sidebar */}
      <div className="border-b border-border px-4 py-4 lg:border-b-0 lg:border-r">
        <Sidebar
          runs={data.runs}
          selectedRunIds={selectedRunIds}
          onSelectionChange={setSelectedRunIds}
        />
      </div>

      {/* Main Content */}
      <main className="flex flex-col gap-8 px-4 py-6 lg:px-8">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-bold">Walk-Forward Optimization Dashboard</h1>
          <p className="mt-1 text-sm text-text-secondary">
            Out-of-sample backtesting results from an algorithmic trading
            research system. Each validation window shows performance on data
            the model never saw during training.
          </p>
        </div>

        {/* Summary Metrics */}
        <SummaryMetrics metrics={summary} />

        {/* Equity Curves */}
        <section>
          <h2 className="mb-3 text-lg font-semibold">
            Equity Curves — Out-of-Sample Performance
          </h2>
          <div className="rounded-lg bg-bg-secondary p-4">
            <EquityCurves data={equityData} runs={selectedRuns} />
          </div>
        </section>

        {/* Strategy Comparison */}
        <section>
          <h2 className="mb-3 text-lg font-semibold">Strategy Comparison</h2>
          <div className="rounded-lg bg-bg-secondary p-4">
            <StrategyTable data={strategyAgg} />
          </div>
        </section>

        {/* Per-Window Metrics */}
        <section>
          <h2 className="mb-3 text-lg font-semibold">
            Per-Window Performance
          </h2>
          <div className="rounded-lg bg-bg-secondary p-4">
            {selectedRuns.length > 0 ? (
              <WindowMetrics runs={selectedRuns} windows={filteredWindows} />
            ) : (
              <p className="text-sm text-text-secondary">
                Select at least one run to view per-window metrics.
              </p>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
