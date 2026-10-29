# Historical Market Data Directory

Place your real MT5 exported CSV files in this directory to backtest against genuine market data.

### Supported File Naming
- `{SYMBOL}_{TIMEFRAME}.csv` (e.g. `XAUUSD_H1.csv`, `EURUSD_M15.csv`, `US30_H1.csv`, `BTCUSD_H1.csv`)

### Supported CSV Format
Standard MT5 / MetaQuotes CSV export with headers:
```csv
Date,Time,Open,High,Low,Close,Volume
2026.01.02,00:00,2685.20,2692.40,2681.10,2689.50,1420
```
Or single `Datetime` column:
```csv
time,open,high,low,close,volume
2026-01-02 00:00:00,2685.20,2692.40,2681.10,2689.50,1420
```

When present, the Strategy Lab backtester will automatically use real historical data instead of synthetic simulation!

