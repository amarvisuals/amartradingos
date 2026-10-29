"use client";

import React, { useState, useEffect } from "react";
import {
  FlaskConical,
  Plus,
  Play,
  Lock,
  Percent,
  TrendingUp,
  TrendingDown,
  Layers,
  Calendar,
  X,
  RefreshCw,
  Info,
  ShieldAlert,
} from "lucide-react";
import { Strategy, Backtest } from "@/types";
import { fetchApi } from "@/lib/api";

export const StrategyLabView: React.FC = () => {
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [backtests, setBacktests] = useState<Backtest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Active tabs
  const [activeTab, setActiveTab] = useState<"strategies" | "backtests">("strategies");
  const [selectedBacktest, setSelectedBacktest] = useState<Backtest | null>(null);

  // New Strategy Modal
  const [isNewStrategyOpen, setIsNewStrategyOpen] = useState(false);
  const [stratName, setStratName] = useState("");
  const [stratDesc, setStratDesc] = useState("");
  const [stratEntry, setStratEntry] = useState("Asian high/low liquidity sweep + 5m Fair Value Gap market structure shift.");
  const [stratExit, setStratExit] = useState("Opposite session extreme or 1:2.5 Risk-to-Reward ratio.");
  const [stratRisk, setStratRisk] = useState("1% risk per position. Stop loss 2 pips beyond sweep wick.");
  const [stratParams, setStratParams] = useState('{"sweep_lookback_bars": 24, "rr_ratio": 2.5, "max_risk_pct": 1.0}');
  const [stratLoading, setStratLoading] = useState(false);

  // Run Backtest Modal
  const [isRunBacktestOpen, setIsRunBacktestOpen] = useState(false);
  const [btVersionId, setBtVersionId] = useState("");
  const [btName, setBtName] = useState("Gold Liquidity Sweep 60-Day Benchmark");
  const [btSymbol, setBtSymbol] = useState("XAUUSD");
  const [btTimeframe, setBtTimeframe] = useState("H1");
  const [btSpread, setBtSpread] = useState("20.0");
  const [btComm, setBtComm] = useState("7.0");
  const [btSlippage, setBtSlippage] = useState("5.0");
  const [btRiskModel, setBtRiskModel] = useState("fixed_lot");
  const [btRunning, setBtRunning] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [sRes, bRes] = await Promise.all([
        fetchApi<Strategy[]>("/strategies"),
        fetchApi<Backtest[]>("/backtests"),
      ]);
      setStrategies(sRes);
      setBacktests(bRes);
      if (sRes.length > 0 && sRes[0].versions.length > 0) {
        setBtVersionId(sRes[0].versions[0].id);
      }
      if (bRes.length > 0) {
        setSelectedBacktest(bRes[0]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load strategy lab");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateStrategy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setStratLoading(true);
      await fetchApi("/strategies", {
        method: "POST",
        body: JSON.stringify({
          name: stratName,
          description: stratDesc,
          entry_rules: stratEntry,
          exit_rules: stratExit,
          risk_rules: stratRisk,
          parameters_json: stratParams,
        }),
      });
      setIsNewStrategyOpen(false);
      setStratName("");
      setStratDesc("");
      loadData();
    } catch (err: any) {
      alert(`Error creating strategy: ${err.message}`);
    } finally {
      setStratLoading(false);
    }
  };

  const handleRunBacktest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setBtRunning(true);
      const now = new Date();
      const startDate = new Date(now.getTime() - 60 * 24 * 3600 * 1000); // 60 days back
      const res = await fetchApi<Backtest>("/backtests/run", {
        method: "POST",
        body: JSON.stringify({
          strategy_version_id: btVersionId,
          name: btName,
          symbol: btSymbol,
          timeframe: btTimeframe,
          start_date: startDate.toISOString(),
          end_date: now.toISOString(),
          initial_balance: 100000,
          spread_points: parseFloat(btSpread),
          commission_per_lot: parseFloat(btComm),
          slippage_points: parseFloat(btSlippage),
          custom_parameters: {
            risk_model: btRiskModel,
          },
        }),
      });
      setIsRunBacktestOpen(false);
      setSelectedBacktest(res);
      setActiveTab("backtests");
      loadData();
    } catch (err: any) {
      alert(`Error running backtest: ${err.message}`);
    } finally {
      setBtRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-terminal-surface border border-terminal-border">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <FlaskConical className="w-5 h-5 text-terminal-purple" />
            Strategy Lab & Offline Backtesting
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Immutable strategy versioning, realistic tick/bar simulation with commissions, spread, and slippage.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsNewStrategyOpen(true)}
            className="px-3.5 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border text-terminal-primary rounded text-xs font-medium flex items-center space-x-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Strategy</span>
          </button>
          <button
            onClick={() => setIsRunBacktestOpen(true)}
            className="px-3.5 py-1.5 bg-terminal-purple hover:bg-terminal-purple/90 text-white rounded text-xs font-medium flex items-center space-x-1.5 transition"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Run Backtest</span>
          </button>
        </div>
      </div>

      {/* Navigation Subtabs */}
      <div className="flex space-x-2 border-b border-terminal-border pb-2 text-xs font-mono">
        <button
          onClick={() => setActiveTab("strategies")}
          className={`px-3 py-1.5 rounded transition ${
            activeTab === "strategies"
              ? "bg-terminal-surface border border-terminal-border text-terminal-blue font-semibold"
              : "text-terminal-muted hover:text-terminal-primary"
          }`}
        >
          Strategy Repository ({strategies.length})
        </button>
        <button
          onClick={() => setActiveTab("backtests")}
          className={`px-3 py-1.5 rounded transition ${
            activeTab === "backtests"
              ? "bg-terminal-surface border border-terminal-border text-terminal-blue font-semibold"
              : "text-terminal-muted hover:text-terminal-primary"
          }`}
        >
          Completed Simulations ({backtests.length})
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
        </div>
      ) : activeTab === "strategies" ? (
        /* Strategies List */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {strategies.map((strat) => (
            <div
              key={strat.id}
              className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-3"
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-terminal-primary">{strat.name}</h3>
                  <p className="text-xs text-terminal-muted mt-0.5">{strat.description || "No description provided."}</p>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-purple/20 text-terminal-purple border border-terminal-purple/40">
                  v{strat.current_version_number}
                </span>
              </div>

              {/* Version History Box */}
              <div className="space-y-2 pt-2 border-t border-terminal-borderSubtle">
                <div className="text-[11px] font-semibold text-terminal-muted uppercase font-mono">Strategy Versions</div>
                {strat.versions.map((ver) => (
                  <div
                    key={ver.id}
                    className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle text-xs space-y-1.5 font-mono"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-terminal-blue font-bold">Version {ver.version_number}</span>
                      {ver.is_locked ? (
                        <span className="text-[9px] flex items-center gap-1 text-terminal-amber">
                          <Lock className="w-3 h-3" /> IMMUTABLE (Backtested)
                        </span>
                      ) : (
                        <span className="text-[9px] text-terminal-emerald">Draft (Unlocked)</span>
                      )}
                    </div>
                    {ver.entry_rules && (
                      <div className="text-[11px] text-terminal-muted">
                        <strong className="text-terminal-primary">Entry:</strong> {ver.entry_rules}
                      </div>
                    )}
                    {ver.exit_rules && (
                      <div className="text-[11px] text-terminal-muted">
                        <strong className="text-terminal-primary">Exit:</strong> {ver.exit_rules}
                      </div>
                    )}
                    {ver.parameters_json && (
                      <div className="text-[10px] text-terminal-muted bg-terminal-bg p-1.5 rounded overflow-x-auto">
                        <code>{ver.parameters_json}</code>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Backtests View */
        <div className="space-y-4">
          {backtests.length === 0 ? (
            <div className="text-center py-12 bg-terminal-surface border border-terminal-border rounded-lg">
              <p className="text-sm text-terminal-muted">No backtests executed yet. Run a simulation.</p>
            </div>
          ) : selectedBacktest ? (
            <div className="space-y-4">
              {/* Backtest Header Card */}
              <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-terminal-border pb-3">
                  <div>
                    <h3 className="text-sm font-semibold text-terminal-primary">{selectedBacktest.name}</h3>
                    <p className="text-xs text-terminal-muted font-mono mt-0.5">
                      Symbol: {selectedBacktest.symbol} • Timeframe: {selectedBacktest.timeframe} • Initial: ${parseFloat(selectedBacktest.initial_balance).toLocaleString()}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded text-xs font-mono font-bold bg-terminal-emerald/20 text-terminal-emerald border border-terminal-emerald/40">
                    STATUS: {selectedBacktest.status}
                  </span>
                </div>

                {/* Performance Metrics Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 font-mono text-xs">
                  <div className="p-2.5 bg-terminal-card rounded border border-terminal-borderSubtle">
                    <span className="text-[10px] text-terminal-muted uppercase">Net Profit</span>
                    <div className={`text-sm font-bold ${parseFloat(selectedBacktest.net_profit) >= 0 ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                      ${parseFloat(selectedBacktest.net_profit).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </div>
                  </div>

                  <div className="p-2.5 bg-terminal-card rounded border border-terminal-borderSubtle">
                    <span className="text-[10px] text-terminal-muted uppercase">Profit Factor</span>
                    <div className="text-sm font-bold text-terminal-primary">{selectedBacktest.profit_factor}</div>
                  </div>

                  <div className="p-2.5 bg-terminal-card rounded border border-terminal-borderSubtle">
                    <span className="text-[10px] text-terminal-muted uppercase">Win Rate</span>
                    <div className="text-sm font-bold text-terminal-emerald">{selectedBacktest.win_rate}%</div>
                  </div>

                  <div className="p-2.5 bg-terminal-card rounded border border-terminal-borderSubtle">
                    <span className="text-[10px] text-terminal-muted uppercase">Max Drawdown</span>
                    <div className="text-sm font-bold text-terminal-rose">
                      {selectedBacktest.max_drawdown_pct}% (${parseFloat(selectedBacktest.max_drawdown_amount).toLocaleString()})
                    </div>
                  </div>

                  <div className="p-2.5 bg-terminal-card rounded border border-terminal-borderSubtle">
                    <span className="text-[10px] text-terminal-muted uppercase">Trades Executed</span>
                    <div className="text-sm font-bold text-terminal-primary">
                      {selectedBacktest.total_trades} ({selectedBacktest.winning_trades}W / {selectedBacktest.losing_trades}L)
                    </div>
                  </div>

                  <div className="p-2.5 bg-terminal-card rounded border border-terminal-borderSubtle">
                    <span className="text-[10px] text-terminal-muted uppercase">Expectancy</span>
                    <div className="text-sm font-bold text-terminal-primary">${selectedBacktest.expectancy}</div>
                  </div>
                </div>

                {/* Modeling Details & Limitations Note */}
                <div className="p-3 bg-terminal-card border border-terminal-borderSubtle rounded text-[11px] text-terminal-muted space-y-1">
                  <div className="font-semibold text-terminal-primary flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-terminal-blue" />
                    Modeling Specifications & Quality:
                  </div>
                  <p>• Commission accounted for at ${selectedBacktest.commission_per_lot}/lot round turn.</p>
                  <p>• Fixed benchmark spread: {selectedBacktest.spread_points} points; Slippage allowance: {selectedBacktest.slippage_points} points.</p>
                  <p>• Intrabar M1 execution warning: Bar-level simulations do not simulate exact sub-second spread widening during news releases.</p>
                </div>
              </div>

              {/* Trade Log Table */}
              <div className="bg-terminal-surface border border-terminal-border rounded-lg overflow-x-auto">
                <div className="p-3 border-b border-terminal-border font-semibold text-xs text-terminal-primary">
                  Individual Simulated Trade Execution Log ({selectedBacktest.trades.length} Trades)
                </div>
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-terminal-card text-terminal-muted uppercase text-[9px]">
                    <tr>
                      <th className="py-2 px-3">#</th>
                      <th className="py-2 px-3">Direction</th>
                      <th className="py-2 px-3">Lots</th>
                      <th className="py-2 px-3">Entry Time</th>
                      <th className="py-2 px-3">Exit Time</th>
                      <th className="py-2 px-3">Entry</th>
                      <th className="py-2 px-3">Exit</th>
                      <th className="py-2 px-3">Gross</th>
                      <th className="py-2 px-3">Comm+Slip</th>
                      <th className="py-2 px-3">Net P&L</th>
                      <th className="py-2 px-3">Exit Reason</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-terminal-borderSubtle">
                    {selectedBacktest.trades.map((t) => {
                      const net = parseFloat(t.net_profit);
                      const isWin = net >= 0;
                      return (
                        <tr key={t.id} className="hover:bg-terminal-hover/40 transition">
                          <td className="py-1.5 px-3 text-terminal-muted">{t.trade_number}</td>
                          <td className="py-1.5 px-3">
                            <span className={t.direction === "BUY" ? "text-terminal-emerald font-semibold" : "text-terminal-rose font-semibold"}>
                              {t.direction}
                            </span>
                          </td>
                          <td className="py-1.5 px-3">{parseFloat(t.volume).toFixed(2)}</td>
                          <td className="py-1.5 px-3 text-terminal-muted">{new Date(t.entry_time).toLocaleDateString()}</td>
                          <td className="py-1.5 px-3 text-terminal-muted">{new Date(t.exit_time).toLocaleDateString()}</td>
                          <td className="py-1.5 px-3 text-terminal-primary">{parseFloat(t.entry_price).toFixed(2)}</td>
                          <td className="py-1.5 px-3 text-terminal-primary">{parseFloat(t.exit_price).toFixed(2)}</td>
                          <td className="py-1.5 px-3 text-terminal-muted">${parseFloat(t.gross_profit).toFixed(2)}</td>
                          <td className="py-1.5 px-3 text-terminal-muted">${(parseFloat(t.commission) + parseFloat(t.slippage)).toFixed(2)}</td>
                          <td className={`py-1.5 px-3 font-bold ${isWin ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                            {isWin ? "+" : ""}${net.toFixed(2)}
                          </td>
                          <td className="py-1.5 px-3 text-terminal-muted">{t.exit_reason || "-"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : null}
        </div>
      )}

      {/* New Strategy Modal */}
      {isNewStrategyOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">Create New Strategy Definition</h3>
              <button onClick={() => setIsNewStrategyOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStrategy} className="space-y-3 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Strategy Name</label>
                <input
                  type="text"
                  value={stratName}
                  onChange={(e) => setStratName(e.target.value)}
                  placeholder="e.g. Amar Gold Liquidity Sweep"
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                  required
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Description</label>
                <textarea
                  value={stratDesc}
                  onChange={(e) => setStratDesc(e.target.value)}
                  placeholder="Core edge, market conditions, instruments..."
                  rows={2}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Entry Criteria</label>
                <input
                  type="text"
                  value={stratEntry}
                  onChange={(e) => setStratEntry(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Exit Criteria & Targets</label>
                <input
                  type="text"
                  value={stratExit}
                  onChange={(e) => setStratExit(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Risk Parameters & Rules</label>
                <input
                  type="text"
                  value={stratRisk}
                  onChange={(e) => setStratRisk(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                />
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Parameters JSON</label>
                <textarea
                  value={stratParams}
                  onChange={(e) => setStratParams(e.target.value)}
                  rows={2}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-terminal-border">
                <button
                  type="button"
                  onClick={() => setIsNewStrategyOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={stratLoading}
                  className="px-3.5 py-1.5 bg-terminal-purple hover:bg-terminal-purple/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {stratLoading ? "Creating..." : "Save Strategy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Run Backtest Modal */}
      {isRunBacktestOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">Run Offline Historical Backtest</h3>
              <button onClick={() => setIsRunBacktestOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRunBacktest} className="space-y-3 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Target Strategy Version</label>
                <select
                  value={btVersionId}
                  onChange={(e) => setBtVersionId(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  required
                >
                  {strategies.flatMap((s) =>
                    s.versions.map((v) => (
                      <option key={v.id} value={v.id}>
                        {s.name} (v{v.version_number})
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Simulation Run Label</label>
                <input
                  type="text"
                  value={btName}
                  onChange={(e) => setBtName(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Instrument</label>
                  <select
                    value={btSymbol}
                    onChange={(e) => setBtSymbol(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  >
                    <option value="XAUUSD">XAUUSD (Gold 100oz)</option>
                    <option value="EURUSD">EURUSD (Euro 100k)</option>
                    <option value="GBPUSD">GBPUSD (Pound 100k)</option>
                    <option value="US30">US30 (Dow Jones)</option>
                    <option value="NAS100">NAS100 (Nasdaq 100)</option>
                    <option value="BTCUSD">BTCUSD (Bitcoin)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Timeframe</label>
                  <select
                    value={btTimeframe}
                    onChange={(e) => setBtTimeframe(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  >
                    <option value="M15">M15</option>
                    <option value="H1">H1</option>
                    <option value="H4">H4</option>
                    <option value="D1">D1</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Position Sizing Risk Model</label>
                <select
                  value={btRiskModel}
                  onChange={(e) => setBtRiskModel(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                >
                  <option value="fixed_lot">Fixed 1.0 Lot Benchmark</option>
                  <option value="percent_risk">Dynamic 1.0% Equity Risk Sizing</option>
                </select>
                <p className="text-[10px] text-terminal-muted mt-1">
                  Data source: Automatic lookup in <code className="text-terminal-blue">data/historical/{btSymbol}_{btTimeframe}.csv</code>, fallback to deterministic simulation.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Spread (Pts)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={btSpread}
                    onChange={(e) => setBtSpread(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Comm/Lot ($)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={btComm}
                    onChange={(e) => setBtComm(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Slippage (Pts)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={btSlippage}
                    onChange={(e) => setBtSlippage(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  />
                </div>
              </div>

              <div className="p-3 bg-terminal-card border border-terminal-borderSubtle rounded text-[11px] text-terminal-muted space-y-1">
                <div className="flex items-center space-x-1.5 text-terminal-primary font-semibold">
                  <Lock className="w-3.5 h-3.5 text-terminal-amber" />
                  <span>Version Immutability Lock:</span>
                </div>
                <p>Running this backtest will permanently lock the selected strategy version parameters to guarantee reproducibility.</p>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-terminal-border">
                <button
                  type="button"
                  onClick={() => setIsRunBacktestOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={btRunning}
                  className="px-3.5 py-1.5 bg-terminal-purple hover:bg-terminal-purple/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {btRunning ? "Simulating..." : "Execute Backtest"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

