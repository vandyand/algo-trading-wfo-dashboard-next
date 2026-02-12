"use client";

import type { StrategyAgg } from "@/lib/types";
import { STRATEGY_COLORS } from "@/lib/constants";
import { formatDecimal, formatPercent, formatSignedPercent } from "@/lib/data";

interface Props {
  data: StrategyAgg[];
}

export default function StrategyTable({ data }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border text-left text-text-secondary">
            <th className="px-3 py-2 font-medium">Strategy</th>
            <th className="px-3 py-2 font-medium">Runs</th>
            <th className="px-3 py-2 font-medium">Windows</th>
            <th className="px-3 py-2 font-medium">Avg Sharpe</th>
            <th className="px-3 py-2 font-medium">Avg Win Rate</th>
            <th className="px-3 py-2 font-medium">Avg Profit Factor</th>
            <th className="px-3 py-2 font-medium">Avg Max DD</th>
            <th className="px-3 py-2 font-medium">Total Trades</th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={row.strategy}
              className="border-b border-border/50 hover:bg-bg-secondary/50"
            >
              <td className="px-3 py-2">
                <span className="flex items-center gap-2">
                  <span
                    className="inline-block h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor:
                        STRATEGY_COLORS[row.strategy] ?? "#888",
                    }}
                  />
                  {row.strategy}
                </span>
              </td>
              <td className="px-3 py-2">{row.runs}</td>
              <td className="px-3 py-2">{row.windowCount}</td>
              <td className="px-3 py-2">{formatDecimal(row.meanSharpe)}</td>
              <td className="px-3 py-2">{formatPercent(row.meanWinRate)}</td>
              <td className="px-3 py-2">{formatDecimal(row.meanProfitFactor)}</td>
              <td className="px-3 py-2">{formatSignedPercent(row.meanMaxDd)}</td>
              <td className="px-3 py-2">{Math.round(row.totalTrades).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
