export interface RunMeta {
  runId: string;
  adapter: string;
  strategy: string;
  displayName: string;
}

export interface WindowRecord {
  runId: string;
  strategy: string;
  displayName: string;
  window: number;
  cumReturn: number | null;
  sharpe: number | null;
  sortino: number | null;
  maxDd: number | null;
  trades: number | null;
  winRate: number | null;
  profitFactor: number | null;
  equityR2: number | null;
}

export interface WfoData {
  runs: RunMeta[];
  windows: WindowRecord[];
}

export interface StrategyAgg {
  strategy: string;
  runs: number;
  windowCount: number;
  meanSharpe: number | null;
  meanWinRate: number | null;
  meanProfitFactor: number | null;
  meanMaxDd: number | null;
  totalTrades: number;
}

export interface EquityPoint {
  window: number;
  [runDisplayName: string]: number;
}

export interface SummaryMetrics {
  totalRuns: number;
  totalWindows: number;
  avgSharpe: number | null;
  avgWinRate: number | null;
  bestReturn: number | null;
}
