import type {
  WindowRecord,
  StrategyAgg,
  EquityPoint,
  SummaryMetrics,
} from "./types";

function mean(values: (number | null)[]): number | null {
  const valid = values.filter((v): v is number => v !== null);
  if (valid.length === 0) return null;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

export function computeEquityCurves(
  windows: WindowRecord[],
  selectedRunIds: string[]
): EquityPoint[] {
  // Group windows by runId
  const byRun = new Map<string, WindowRecord[]>();
  for (const w of windows) {
    if (!selectedRunIds.includes(w.runId)) continue;
    const arr = byRun.get(w.runId) || [];
    arr.push(w);
    byRun.set(w.runId, arr);
  }

  // Find max window count
  let maxWindows = 0;
  for (const ws of byRun.values()) {
    maxWindows = Math.max(maxWindows, ws.length);
  }

  // Build equity curves
  const equitySeries = new Map<string, number[]>();
  for (const [runId, ws] of byRun) {
    const sorted = [...ws].sort((a, b) => a.window - b.window);
    const equity = [1.0];
    for (const w of sorted) {
      const ret = w.cumReturn ?? 0;
      equity.push(equity[equity.length - 1] * (1 + ret));
    }
    equitySeries.set(sorted[0]?.displayName ?? runId, equity);
  }

  // Merge into EquityPoint array
  const points: EquityPoint[] = [];
  for (let i = 0; i <= maxWindows; i++) {
    const point: EquityPoint = { window: i };
    for (const [name, equity] of equitySeries) {
      if (i < equity.length) {
        point[name] = equity[i];
      }
    }
    points.push(point);
  }

  return points;
}

export function aggregateByStrategy(windows: WindowRecord[]): StrategyAgg[] {
  const groups = new Map<
    string,
    { runIds: Set<string>; windows: WindowRecord[] }
  >();

  for (const w of windows) {
    const g = groups.get(w.strategy) || {
      runIds: new Set(),
      windows: [],
    };
    g.runIds.add(w.runId);
    g.windows.push(w);
    groups.set(w.strategy, g);
  }

  const result: StrategyAgg[] = [];
  for (const [strategy, g] of groups) {
    result.push({
      strategy,
      runs: g.runIds.size,
      windowCount: g.windows.length,
      meanSharpe: mean(g.windows.map((w) => w.sharpe)),
      meanWinRate: mean(g.windows.map((w) => w.winRate)),
      meanProfitFactor: mean(g.windows.map((w) => w.profitFactor)),
      meanMaxDd: mean(g.windows.map((w) => w.maxDd)),
      totalTrades: g.windows.reduce((s, w) => s + (w.trades ?? 0), 0),
    });
  }

  return result;
}

export function computeSummary(windows: WindowRecord[]): SummaryMetrics {
  const runIds = new Set(windows.map((w) => w.runId));
  return {
    totalRuns: runIds.size,
    totalWindows: windows.length,
    avgSharpe: mean(windows.map((w) => w.sharpe)),
    avgWinRate: mean(windows.map((w) => w.winRate)),
    bestReturn: windows.reduce<number | null>((best, w) => {
      if (w.cumReturn === null) return best;
      return best === null ? w.cumReturn : Math.max(best, w.cumReturn);
    }, null),
  };
}

export function formatDecimal(v: number | null, digits = 2): string {
  return v === null ? "N/A" : v.toFixed(digits);
}

export function formatPercent(v: number | null): string {
  return v === null ? "N/A" : `${(v * 100).toFixed(0)}%`;
}

export function formatSignedPercent(v: number | null): string {
  if (v === null) return "N/A";
  const sign = v >= 0 ? "+" : "";
  return `${sign}${(v * 100).toFixed(2)}%`;
}

export function formatInteger(v: number | null): string {
  return v === null ? "N/A" : Math.round(v).toLocaleString();
}
