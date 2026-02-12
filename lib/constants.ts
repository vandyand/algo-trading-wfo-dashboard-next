export const STRATEGY_COLORS: Record<string, string> = {
  "TCN Action (NQ)": "#4A90D9",
  "TCN Classifier": "#50C878",
  "MLP Classifier": "#FF6B6B",
};

export const STRATEGY_LABELS: Record<string, string> = {
  "tcn-action-nq": "TCN Action (NQ)",
  "tcn-action-classifier": "TCN Classifier",
  "mlp-action-classifier": "MLP Classifier",
};

export const METRIC_COLUMNS = [
  "cum_return",
  "sharpe",
  "sortino",
  "max_dd",
  "trades",
  "win_rate",
  "profit_factor",
  "equity_r2",
] as const;
