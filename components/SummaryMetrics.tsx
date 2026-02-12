"use client";

import type { SummaryMetrics as SummaryMetricsType } from "@/lib/types";
import { formatDecimal, formatPercent, formatSignedPercent } from "@/lib/data";

interface Props {
  metrics: SummaryMetricsType;
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-bg-card px-4 py-3">
      <p className="text-xs text-text-secondary">{label}</p>
      <p className="mt-1 text-xl font-semibold">{value}</p>
    </div>
  );
}

export default function SummaryMetrics({ metrics }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <MetricCard label="Total Runs" value={String(metrics.totalRuns)} />
      <MetricCard
        label="Validation Windows"
        value={metrics.totalWindows.toLocaleString()}
      />
      <MetricCard label="Avg Sharpe" value={formatDecimal(metrics.avgSharpe)} />
      <MetricCard label="Avg Win Rate" value={formatPercent(metrics.avgWinRate)} />
      <MetricCard
        label="Best Window Return"
        value={formatSignedPercent(metrics.bestReturn)}
      />
    </div>
  );
}
