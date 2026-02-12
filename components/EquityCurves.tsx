"use client";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ReferenceLine,
  CartesianGrid,
} from "recharts";
import type { EquityPoint, RunMeta } from "@/lib/types";
import { STRATEGY_COLORS } from "@/lib/constants";

interface Props {
  data: EquityPoint[];
  runs: RunMeta[];
}

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: number;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-border bg-bg-card px-3 py-2 text-sm shadow-lg">
      <p className="mb-1 text-text-secondary">Window {label}</p>
      {payload.map((entry) => (
        <p key={entry.name} style={{ color: entry.color }}>
          {entry.name}: {entry.value.toFixed(4)}
        </p>
      ))}
    </div>
  );
}

export default function EquityCurves({ data, runs }: Props) {
  // Get the display names that exist as keys in the data
  const lineNames = runs.map((r) => r.displayName);

  return (
    <ResponsiveContainer width="100%" height={400}>
      <LineChart data={data} margin={{ left: 0, right: 10, top: 5, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#333344" />
        <XAxis
          dataKey="window"
          label={{ value: "Validation Window", position: "insideBottom", offset: -3, fill: "#A0A0B0" }}
          tick={{ fill: "#A0A0B0", fontSize: 12 }}
          stroke="#333344"
        />
        <YAxis
          label={{
            value: "Cumulative Equity",
            angle: -90,
            position: "insideLeft",
            offset: 10,
            fill: "#A0A0B0",
          }}
          tick={{ fill: "#A0A0B0", fontSize: 12 }}
          stroke="#333344"
        />
        <Tooltip content={<CustomTooltip />} />
        <Legend
          wrapperStyle={{ paddingTop: 10, fontSize: 12 }}
        />
        <ReferenceLine y={1.0} stroke="#666" strokeDasharray="6 3" />
        {lineNames.map((name) => {
          const run = runs.find((r) => r.displayName === name);
          const color =
            STRATEGY_COLORS[run?.strategy ?? ""] ?? "#888888";
          return (
            <Line
              key={name}
              type="monotone"
              dataKey={name}
              stroke={color}
              strokeWidth={2}
              dot={{ r: 2, fill: color }}
              activeDot={{ r: 4 }}
              connectNulls
            />
          );
        })}
      </LineChart>
    </ResponsiveContainer>
  );
}
