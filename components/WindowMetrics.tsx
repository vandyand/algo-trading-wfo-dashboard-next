"use client";

import { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import type { WindowRecord, RunMeta } from "@/lib/types";
import { STRATEGY_COLORS } from "@/lib/constants";
import { formatDecimal, formatPercent, formatSignedPercent } from "@/lib/data";

interface Props {
  runs: RunMeta[];
  windows: WindowRecord[];
}

type MetricKey = "cumReturn" | "sharpe" | "winRate";

const METRIC_OPTIONS: { key: MetricKey; label: string }[] = [
  { key: "cumReturn", label: "Cumulative Return" },
  { key: "sharpe", label: "Sharpe Ratio" },
  { key: "winRate", label: "Win Rate" },
];

function BarTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ value: number; fill: string }>;
  label?: number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-bg-card px-3 py-2 text-sm shadow-lg">
      <p className="text-text-secondary">Window {label}</p>
      <p style={{ color: payload[0].fill }}>{payload[0].value.toFixed(4)}</p>
    </div>
  );
}

export default function WindowMetrics({ runs, windows }: Props) {
  const [selectedRunId, setSelectedRunId] = useState(runs[0]?.runId ?? "");
  const [metric, setMetric] = useState<MetricKey>("cumReturn");

  const run = runs.find((r) => r.runId === selectedRunId);
  const runWindows = windows
    .filter((w) => w.runId === selectedRunId)
    .sort((a, b) => a.window - b.window);

  const color = STRATEGY_COLORS[run?.strategy ?? ""] ?? "#888888";

  const chartData = runWindows.map((w) => ({
    window: w.window,
    value: w[metric] ?? 0,
  }));

  return (
    <div>
      {/* Controls */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <select
          value={selectedRunId}
          onChange={(e) => setSelectedRunId(e.target.value)}
          className="rounded-lg border border-border bg-bg-secondary px-3 py-2 text-sm text-text-primary outline-none focus:border-accent"
        >
          {runs.map((r) => (
            <option key={r.runId} value={r.runId}>
              {r.displayName}
            </option>
          ))}
        </select>

        <div className="flex gap-1">
          {METRIC_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              onClick={() => setMetric(opt.key)}
              className={`rounded-lg px-3 py-1.5 text-sm transition-colors ${
                metric === opt.key
                  ? "bg-accent text-white"
                  : "bg-bg-secondary text-text-secondary hover:text-text-primary"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bar Chart */}
      <ResponsiveContainer width="100%" height={350}>
        <BarChart
          data={chartData}
          margin={{ left: 0, right: 10, top: 5, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#333344" />
          <XAxis
            dataKey="window"
            label={{
              value: "Validation Window",
              position: "insideBottom",
              offset: -3,
              fill: "#A0A0B0",
            }}
            tick={{ fill: "#A0A0B0", fontSize: 12 }}
            stroke="#333344"
          />
          <YAxis
            tick={{ fill: "#A0A0B0", fontSize: 12 }}
            stroke="#333344"
          />
          <Tooltip content={<BarTooltip />} />
          <Bar dataKey="value" fill={color} radius={[2, 2, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>

      {/* Raw Data */}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm text-text-secondary hover:text-text-primary">
          Raw Window Data
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left text-text-secondary">
                <th className="px-2 py-1">Window</th>
                <th className="px-2 py-1">Cum Return</th>
                <th className="px-2 py-1">Sharpe</th>
                <th className="px-2 py-1">Sortino</th>
                <th className="px-2 py-1">Max DD</th>
                <th className="px-2 py-1">Trades</th>
                <th className="px-2 py-1">Win Rate</th>
                <th className="px-2 py-1">Profit Factor</th>
              </tr>
            </thead>
            <tbody>
              {runWindows.map((w) => (
                <tr
                  key={w.window}
                  className="border-b border-border/30 hover:bg-bg-secondary/30"
                >
                  <td className="px-2 py-1">{w.window}</td>
                  <td className="px-2 py-1">{formatSignedPercent(w.cumReturn)}</td>
                  <td className="px-2 py-1">{formatDecimal(w.sharpe)}</td>
                  <td className="px-2 py-1">{formatDecimal(w.sortino)}</td>
                  <td className="px-2 py-1">{formatSignedPercent(w.maxDd)}</td>
                  <td className="px-2 py-1">{formatDecimal(w.trades, 0)}</td>
                  <td className="px-2 py-1">{formatPercent(w.winRate)}</td>
                  <td className="px-2 py-1">{formatDecimal(w.profitFactor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
