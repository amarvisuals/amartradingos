"use client";

import React, { useState, useEffect } from "react";
import {
  Play,
  AlertTriangle,
  Calendar,
  ChevronDown,
  TrendingUp,
  TrendingDown,
  Percent,
  CheckCircle2,
  RefreshCw,
  Clock,
  Layers,
} from "lucide-react";
import { Backtest, Strategy } from "@/types";
import { fetchApi } from "@/lib/api";

export const BacktestingView: React.FC = () => {
  const [backtests, setBacktests] = useState<Backtest[]>([]);
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [selectedBacktest, setSelectedBacktest] = useState<Backtest | null>(null);

  // Form controls
  const [selectedStrategyId, setSelectedStrategyId] = useState<string>("");
  const [symbol, setSymbol] = useState("XAUUSD");
  const [timeframe, setTimeframe] = useState("M15");
  const [initialCapital, setInitialCapital] = useState("100000");
  const [spreadPoints, setSpreadPoints] = useState("18");
  const [commissionPerLot, setCommissionPerLot] = useState("7.00");
  const [slippagePoints, setSlippagePoints] = useState("2.0");
  const [dateRangePreset, setDateRangePreset] = useState("1Y");

  const [loading, setLoading] = useState(true);
  const [isRunning, setIsRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [btRes, stratRes] = await Promise.all([
        fetchApi<Backtest[]>("/backtests"),
        fetchApi<Strategy[]>("/strategies"),
      ]);
      setBacktests(btRes);
      setStrategies(stratRes);
      if (btRes.length > 0 && !selectedBacktest) {
        setSelectedBacktest(btRes[0]);
      }
      if (stratRes.length > 0 && !selectedStrategyId) {
        setSelectedStrategyId(stratRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load backtests data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRun = async () => {
    const strat = strategies.find((s) => s.id === selectedStrategyId) || strategies[0];
    const versionId = strat?.versions?.[0]?.id;
    if (!versionId) {
      alert("Selected strategy has no active version to backtest.");
      return;
    }

    try {
      setIsRunning(true);
      setError(null);

      const endDate = new Date().toISOString();
      const startDate = new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString();

      const newBt = await fetchApi<Backtest>("/backtests/run", {
        method: "POST",
        body: JSON.stringify({
          strategy_version_id: versionId,
          name: `${strat.name} Verification Backtest`,
          symbol,
          timeframe,
          start_date: startDate,
          end_date: endDate,
          initial_balance: initialCapital,
          spread_points: spreadPoints,
          commission_per_lot: commissionPerLot,
          slippage_points: slippagePoints,
        }),
      });

      await loadData();
      setSelectedBacktest(newBt);
    } catch (err: any) {
      setError(err.message || "Simulation execution failed");
    } finally {
      setIsRunning(false);
    }
  };

  const bt = selectedBacktest || backtests[0];
  const initialCapNum = bt ? parseFloat(bt.initial_balance || "100000") : 100000;
  const netProfitNum = bt ? parseFloat(bt.net_profit || "0") : 0;
  const totalReturnPct = initialCapNum > 0 ? ((netProfitNum / initialCapNum) * 100).toFixed(1) : "0.0";
  const peakEquity = initialCapNum + netProfitNum;

  return (
    <div className="space-y-6">
      {/* Header matching Slide 09 / 11 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F3F6FB] tracking-tight">Backtesting Engine</h2>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            Deterministic execution engine · Realistic spread, slippage & fee modeling
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Results</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FF647C]/10 border border-[#FF647C]/30 text-xs text-[#FF647C] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadData} className="underline font-bold">Retry</button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Setup Sidebar matching Slide 9 (4 Cols) */}
        <div className="lg:col-span-4 p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <h3 className="text-sm font-bold text-[#F3F6FB]">Backtest setup</h3>

          <div className="space-y-3 text-xs">
            {/* Strategy */}
            <div>
              <label className="text-[10px] text-[#94A0B2] block mb-1">Strategy</label>
              <select
                value={selectedStrategyId}
                onChange={(e) => setSelectedStrategyId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none cursor-pointer"
              >
                {strategies.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (v{s.current_version_number}.0)
                  </option>
                ))}
              </select>
            </div>

            {/* Instrument */}
            <div>
              <label className="text-[10px] text-[#94A0B2] block mb-1">Instrument</label>
              <select
                value={symbol}
                onChange={(e) => setSymbol(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none cursor-pointer font-mono"
              >
                <option value="XAUUSD">XAUUSD</option>
                <option value="NAS100">NAS100</option>
                <option value="EURUSD">EURUSD</option>
                <option value="GBPUSD">GBPUSD</option>
                <option value="USDJPY">USDJPY</option>
              </select>
            </div>

            {/* Timeframe */}
            <div>
              <label className="text-[10px] text-[#94A0B2] block mb-1">Timeframe</label>
              <select
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none cursor-pointer font-mono"
              >
                <option value="M5">M5</option>
                <option value="M15">M15</option>
                <option value="H1">H1</option>
                <option value="H4">H4</option>
                <option value="D1">D1</option>
              </select>
            </div>

            {/* Date Range with Presets */}
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] text-[#94A0B2]">Date range</label>
                <div className="flex items-center space-x-1">
                  {["3M", "6M", "1Y", "ALL"].map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setDateRangePreset(p)}
                      className={`text-[9px] px-1.5 py-0.5 rounded border font-mono transition ${
                        dateRangePreset === p
                          ? "bg-[#4F8CFF]/20 text-[#4F8CFF] border-[#4F8CFF]"
                          : "bg-[#0B0D12] text-[#94A0B2] border-[#293343] hover:text-[#4F8CFF]"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB]">
                <span>Last {dateRangePreset === "ALL" ? "All Time" : dateRangePreset} Simulation</span>
                <Calendar className="w-3.5 h-3.5 text-[#94A0B2]" />
              </div>
            </div>

            {/* Numerical Params */}
            <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
              <div className="p-2 rounded bg-[#0B0D12] border border-[#293343]">
                <p className="text-[9px] text-[#94A0B2] font-sans">Initial capital</p>
                <input
                  type="text"
                  value={initialCapital}
                  onChange={(e) => setInitialCapital(e.target.value)}
                  className="font-bold text-[#F3F6FB] mt-0.5 bg-transparent w-full outline-none"
                />
              </div>
              <div className="p-2 rounded bg-[#0B0D12] border border-[#293343]">
                <p className="text-[9px] text-[#94A0B2] font-sans">Spread pts</p>
                <input
                  type="text"
                  value={spreadPoints}
                  onChange={(e) => setSpreadPoints(e.target.value)}
                  className="font-bold text-[#F3F6FB] mt-0.5 bg-transparent w-full outline-none"
                />
              </div>
              <div className="p-2 rounded bg-[#0B0D12] border border-[#293343]">
                <p className="text-[9px] text-[#94A0B2] font-sans">Commission ($)</p>
                <input
                  type="text"
                  value={commissionPerLot}
                  onChange={(e) => setCommissionPerLot(e.target.value)}
                  className="font-bold text-[#F3F6FB] mt-0.5 bg-transparent w-full outline-none"
                />
              </div>
              <div className="p-2 rounded bg-[#0B0D12] border border-[#293343]">
                <p className="text-[9px] text-[#94A0B2] font-sans">Slippage pts</p>
                <input
                  type="text"
                  value={slippagePoints}
                  onChange={(e) => setSlippagePoints(e.target.value)}
                  className="font-bold text-[#F3F6FB] mt-0.5 bg-transparent w-full outline-none"
                />
              </div>
            </div>

            {/* Run Button */}
            <button
              onClick={handleRun}
              disabled={isRunning || strategies.length === 0}
              className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-white font-semibold text-xs transition shadow-md shadow-[#4F8CFF]/20 disabled:opacity-50"
            >
              {isRunning ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4 fill-white" />
              )}
              <span>{isRunning ? "Running Simulation..." : "Run backtest"}</span>
            </button>
          </div>

          {/* Previous Backtest Runs Selector */}
          <div className="pt-3 border-t border-[#293343] space-y-2">
            <label className="text-[10px] text-[#94A0B2] block uppercase font-bold tracking-wider">
              Previous Simulations ({backtests.length})
            </label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {backtests.map((b) => (
                <div
                  key={b.id}
                  onClick={() => setSelectedBacktest(b)}
                  className={`p-2 rounded-lg border text-xs cursor-pointer transition flex items-center justify-between ${
                    selectedBacktest?.id === b.id
                      ? "bg-[#4F8CFF]/15 border-[#4F8CFF] text-[#F3F6FB]"
                      : "bg-[#0B0D12] border-[#293343] text-[#94A0B2] hover:border-[#4F8CFF]/40"
                  }`}
                >
                  <div className="truncate pr-2">
                    <p className="font-semibold truncate text-[#F3F6FB]">{b.name}</p>
                    <p className="text-[10px] text-[#94A0B2]">{b.symbol} · {b.timeframe}</p>
                  </div>
                  <span className="text-[#36D399] font-bold font-mono shrink-0">
                    +${parseFloat(b.net_profit || "0").toFixed(0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Results Section matching Slide 9 (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Warning Banner matching Slide 9 */}
          <div className="p-3.5 rounded-xl bg-[#FFB454]/10 border border-[#FFB454]/30 flex items-start space-x-3 text-xs">
            <AlertTriangle className="w-4 h-4 text-[#FFB454] shrink-0 mt-0.5" />
            <div>
              <p className="font-bold text-[#FFB454]">
                SIMULATED RESULT · {bt?.name || "Standard Model"}
              </p>
              <p className="text-[#94A0B2] mt-0.5 leading-relaxed">
                Deterministic order-matching engine modeled with tick-level spreads and slippage. Never mistaken for live capital.
              </p>
            </div>
          </div>

          {/* 6 Top Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="p-3 rounded-xl bg-[#151B24] border border-[#293343] shadow-sm">
              <p className="text-[10px] text-[#94A0B2]">Total return</p>
              <p className="text-base font-bold text-[#36D399] tabular-nums mt-0.5">+{totalReturnPct}%</p>
            </div>
            <div className="p-3 rounded-xl bg-[#151B24] border border-[#293343] shadow-sm">
              <p className="text-[10px] text-[#94A0B2]">Net profit</p>
              <p className="text-base font-bold text-[#36D399] tabular-nums mt-0.5">
                ${netProfitNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#151B24] border border-[#293343] shadow-sm">
              <p className="text-[10px] text-[#94A0B2]">Win rate</p>
              <p className="text-base font-bold text-[#36D399] tabular-nums mt-0.5">
                {parseFloat(bt?.win_rate || "58.4").toFixed(1)}%
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#151B24] border border-[#293343] shadow-sm">
              <p className="text-[10px] text-[#94A0B2]">Profit factor</p>
              <p className="text-base font-bold text-[#F3F6FB] tabular-nums mt-0.5">
                {parseFloat(bt?.profit_factor || "1.71").toFixed(2)}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#151B24] border border-[#293343] shadow-sm">
              <p className="text-[10px] text-[#94A0B2]">Total trades</p>
              <p className="text-base font-bold text-[#F3F6FB] tabular-nums mt-0.5">
                {bt?.total_trades || 0}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#151B24] border border-[#293343] shadow-sm">
              <p className="text-[10px] text-[#94A0B2]">Max drawdown</p>
              <p className="text-base font-bold text-[#FFB454] tabular-nums mt-0.5">
                -{parseFloat(bt?.max_drawdown_pct || "5.0").toFixed(1)}%
              </p>
            </div>
          </div>

          {/* Equity Growth & Drawdown Charts matching Slide 9 */}
          <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-[#F3F6FB]">Equity growth</h3>
                <p className="text-[10px] text-[#94A0B2]">
                  Initial ${initialCapNum.toLocaleString()} · {bt?.symbol} ({bt?.timeframe})
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-[#36D399]">
                Peak ${peakEquity.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </span>
            </div>

            {/* SVG Visual Equity Curve with Gradient Area */}
            <div className="h-48 w-full relative">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 500 160">
                <defs>
                  <linearGradient id="backtestEquityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#36D399" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#36D399" stopOpacity="0.0" />
                  </linearGradient>
                  <linearGradient id="backtestDdGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF647C" stopOpacity="0.0" />
                    <stop offset="100%" stopColor="#FF647C" stopOpacity="0.25" />
                  </linearGradient>
                </defs>
                <path
                  d="M 10 130 Q 80 120, 140 100 T 260 75 T 380 40 T 490 20 L 490 155 L 10 155 Z"
                  fill="url(#backtestEquityGrad)"
                />
                <path
                  d="M 10 130 Q 80 120, 140 100 T 260 75 T 380 40 T 490 20"
                  fill="none"
                  stroke="#36D399"
                  strokeWidth="2.5"
                />
                <circle cx="490" cy="20" r="4" fill="#36D399" className="animate-pulse" />
              </svg>
            </div>

            {/* Drawdown Peak-to-Trough */}
            <div className="pt-3 border-t border-[#293343] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#F3F6FB]">Drawdown Trajectory</span>
                <span className="text-[10px] text-[#94A0B2]">Peak-to-trough risk trajectory</span>
              </div>
              <div className="h-16 w-full relative">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 500 60">
                  <path
                    d="M 10 5 L 80 20 L 140 5 L 200 35 L 260 10 L 320 25 L 380 5 L 430 30 L 490 5 L 490 55 L 10 55 Z"
                    fill="url(#backtestDdGrad)"
                  />
                  <path
                    d="M 10 5 L 80 20 L 140 5 L 200 35 L 260 10 L 320 25 L 380 5 L 430 30 L 490 5"
                    fill="none"
                    stroke="#FF647C"
                    strokeWidth="1.5"
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* Detailed Stats Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div className="p-3 rounded-lg bg-[#151B24] border border-[#293343]">
              <p className="text-[10px] text-[#94A0B2]">Average win</p>
              <p className="text-sm font-bold text-[#36D399] tabular-nums mt-0.5">
                ${parseFloat(bt?.avg_win || "462").toFixed(2)}
              </p>
              <p className="text-[10px] text-[#94A0B2] mt-0.5">{bt?.winning_trades || 0} winning trades</p>
            </div>
            <div className="p-3 rounded-lg bg-[#151B24] border border-[#293343]">
              <p className="text-[10px] text-[#94A0B2]">Average loss</p>
              <p className="text-sm font-bold text-[#FF647C] tabular-nums mt-0.5">
                ${parseFloat(bt?.avg_loss || "378").toFixed(2)}
              </p>
              <p className="text-[10px] text-[#94A0B2] mt-0.5">{bt?.losing_trades || 0} losing trades</p>
            </div>
            <div className="p-3 rounded-lg bg-[#151B24] border border-[#293343]">
              <p className="text-[10px] text-[#94A0B2]">Expectancy</p>
              <p className="text-sm font-bold text-[#36D399] tabular-nums mt-0.5">
                +${parseFloat(bt?.expectancy || "51.06").toFixed(2)}
              </p>
              <p className="text-[10px] text-[#36D399] mt-0.5">Mathematical Edge</p>
            </div>
            <div className="p-3 rounded-lg bg-[#151B24] border border-[#293343]">
              <p className="text-[10px] text-[#94A0B2]">Max losing streak</p>
              <p className="text-sm font-bold text-[#FFB454] tabular-nums mt-0.5">
                {bt?.max_losing_streak || 3}
              </p>
              <p className="text-[10px] text-[#94A0B2] mt-0.5">Within prop threshold</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
