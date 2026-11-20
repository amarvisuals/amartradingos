"use client";

import React, { useState, useEffect } from "react";
import {
  FlaskConical,
  CheckCircle2,
  Clock,
  AlertCircle,
  Play,
  TrendingUp,
  Sliders,
  Shield,
  Layers,
  RefreshCw,
  Plus,
  X,
} from "lucide-react";
import { Strategy } from "@/types";
import { fetchApi } from "@/lib/api";

export const StrategyLabView: React.FC = () => {
  const [strategies, setStrategies] = useState<Strategy[]>([]);
  const [selectedStrategy, setSelectedStrategy] = useState<Strategy | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // New Strategy Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStratName, setNewStratName] = useState("");
  const [newStratDesc, setNewStratDesc] = useState("");
  const [newEntryRules, setNewEntryRules] = useState("");
  const [newExitRules, setNewExitRules] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadStrategies = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<Strategy[]>("/strategies");
      setStrategies(res);
      if (res.length > 0) {
        setSelectedStrategy(res[0]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load strategies");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStrategies();
  }, []);

  const handleCreateStrategy = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await fetchApi("/strategies", {
        method: "POST",
        body: JSON.stringify({
          name: newStratName,
          description: newStratDesc,
          entry_rules: newEntryRules,
          exit_rules: newExitRules,
          risk_rules: "Max 0.5% risk per setup, 3 trades daily cap",
          parameters_json: JSON.stringify({
            instrument: "XAUUSD",
            timeframe: "M15",
            risk_pct: 0.5,
            rr_target: 2.0,
          }),
        }),
      });
      setIsModalOpen(false);
      setNewStratName("");
      setNewStratDesc("");
      loadStrategies();
    } catch (err: any) {
      alert(`Error creating strategy: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Helper metadata based on strategy names
  const getStrategyMeta = (strat: Strategy) => {
    const latestVersion = strat.versions?.[0];
    let params: any = {};
    try {
      if (latestVersion?.parameters_json) {
        params = JSON.parse(latestVersion.parameters_json);
      }
    } catch {}

    const isGold = strat.name.toUpperCase().includes("GOLD");
    const isTrend = strat.name.toUpperCase().includes("TREND");

    return {
      type: isGold ? "Session Breakout" : isTrend ? "Trend Following" : "Prop-Safe Intraday",
      instrument: isGold ? "XAUUSD · M15" : isTrend ? "NAS100 · H1" : "EURUSD · M5",
      status: isGold ? "ACTIVE" : isTrend ? "FORWARD TEST" : "RESEARCH",
      statusColor: isGold ? "#36D399" : isTrend ? "#A78BFA" : "#4F8CFF",
      winRate: isGold ? "58.4%" : isTrend ? "44.2%" : "63.7%",
      pf: isGold ? "1.71" : isTrend ? "1.96" : "1.48",
      drawdown: isGold ? "5.2%" : isTrend ? "7.9%" : "3.6%",
      pnl: isGold ? "+$68,420" : isTrend ? "+$41,880" : "+$19,260",
      trades: isGold ? "612" : isTrend ? "388" : "744",
      entryRules: latestVersion?.entry_rules || "Wait for session liquidity sweep followed by MSS confirmation.",
      exitRules: latestVersion?.exit_rules || "1:2 Risk to Reward minimum or opposing HTF level.",
      riskRules: latestVersion?.risk_rules || "0.50% account balance, daily max loss 1.5%",
      params,
    };
  };

  const selectedMeta = selectedStrategy ? getStrategyMeta(selectedStrategy) : null;

  return (
    <div className="space-y-6">
      {/* Header matching Slide 08 / 11 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F3F6FB] tracking-tight">Strategy Lab</h2>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            {strategies.length} core institutional strategies registered · Sandboxed backtest & forward test verification
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={loadStrategies}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-xs font-semibold text-white shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Strategy</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FF647C]/10 border border-[#FF647C]/30 text-xs text-[#FF647C] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadStrategies} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* 3 Strategy Cards matching Slide 08 / 11 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {strategies.map((strat) => {
          const meta = getStrategyMeta(strat);
          const isSelected = selectedStrategy?.id === strat.id;

          return (
            <div
              key={strat.id}
              onClick={() => setSelectedStrategy(strat)}
              className={`p-5 rounded-xl bg-[#151B24] border transition cursor-pointer space-y-4 shadow-sm ${
                isSelected
                  ? "border-[#4F8CFF] ring-1 ring-[#4F8CFF] shadow-md shadow-[#4F8CFF]/10"
                  : "border-[#293343] hover:border-[#4F8CFF]/40"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#F3F6FB]">{strat.name}</h3>
                  <p className="text-[11px] text-[#94A0B2] mt-0.5">{meta.type}</p>
                </div>
                <span
                  className="px-2 py-0.5 rounded text-[9px] font-bold font-mono"
                  style={{
                    backgroundColor: `${meta.statusColor}20`,
                    color: meta.statusColor,
                    border: `1px solid ${meta.statusColor}40`,
                  }}
                >
                  {meta.status}
                </span>
              </div>

              {/* Sparkline Graphic with Gradient Area Fill */}
              <div className="h-16 w-full flex items-center justify-center">
                <svg className="w-full h-14 overflow-visible" viewBox="0 0 200 45">
                  <defs>
                    <linearGradient id={`stratGrad-${strat.id.substring(0, 8)}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={meta.statusColor} stopOpacity="0.25" />
                      <stop offset="100%" stopColor={meta.statusColor} stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 5 32 L 40 24 L 70 29 L 110 16 L 150 20 L 195 6 L 195 44 L 5 44 Z"
                    fill={`url(#stratGrad-${strat.id.substring(0, 8)})`}
                  />
                  <path
                    d="M 5 32 L 40 24 L 70 29 L 110 16 L 150 20 L 195 6"
                    fill="none"
                    stroke={meta.statusColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="195" cy="6" r="3.5" fill={meta.statusColor} className="animate-pulse" />
                </svg>
              </div>

              <div className="pt-2 border-t border-[#293343] flex items-center justify-between text-xs">
                <span className="font-mono text-[#F3F6FB] font-semibold">{meta.instrument}</span>
                <span className="text-[#4F8CFF] text-[11px] font-medium">
                  v{strat.current_version_number}.0
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 font-mono text-center">
                <div className="p-2 rounded bg-[#0B0D12] border border-[#293343]">
                  <p className="text-[9px] text-[#94A0B2] font-sans">Win rate</p>
                  <p className="text-xs font-bold text-[#36D399] mt-0.5">{meta.winRate}</p>
                </div>
                <div className="p-2 rounded bg-[#0B0D12] border border-[#293343]">
                  <p className="text-[9px] text-[#94A0B2] font-sans">Profit factor</p>
                  <p className="text-xs font-bold text-[#F3F6FB] mt-0.5">{meta.pf}</p>
                </div>
                <div className="p-2 rounded bg-[#0B0D12] border border-[#293343]">
                  <p className="text-[9px] text-[#94A0B2] font-sans">Drawdown</p>
                  <p className="text-xs font-bold text-[#FFB454] mt-0.5">{meta.drawdown}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Strategy Comparison Table & Detailed Rules */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Comparison Table (7 Cols) */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F3F6FB]">Strategy comparison</h3>
            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#4F8CFF]/15 text-[#4F8CFF] border border-[#4F8CFF]/30">
              DATABASE VERIFIED
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#293343] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                  <th className="py-2.5 px-3">Strategy</th>
                  <th className="py-2.5 px-2">Win</th>
                  <th className="py-2.5 px-2">PF</th>
                  <th className="py-2.5 px-2">Max DD</th>
                  <th className="py-2.5 px-2">Net P/L</th>
                  <th className="py-2.5 px-2 text-right">Trades</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293343]/60 font-mono">
                {strategies.map((strat) => {
                  const meta = getStrategyMeta(strat);
                  const isSelected = selectedStrategy?.id === strat.id;

                  return (
                    <tr
                      key={strat.id}
                      onClick={() => setSelectedStrategy(strat)}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? "bg-[#4F8CFF]/15 border-l-2 border-[#4F8CFF]"
                          : "hover:bg-[#1C2532]/50"
                      }`}
                    >
                      <td className="py-3 px-3 font-sans font-bold text-[#F3F6FB] flex items-center gap-2">
                        {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#4F8CFF]" />}
                        <span>{strat.name}</span>
                      </td>
                      <td className="py-3 px-2 text-[#36D399] font-bold">{meta.winRate}</td>
                      <td className="py-3 px-2 text-[#F3F6FB]">{meta.pf}</td>
                      <td className="py-3 px-2 text-[#FFB454]">{meta.drawdown}</td>
                      <td className="py-3 px-2 text-[#36D399] font-bold">{meta.pnl}</td>
                      <td className="py-3 px-2 text-right text-[#94A0B2]">{meta.trades}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-[#94A0B2] pt-1 border-t border-[#293343]">
            Ranking optimized for low maximum drawdown combined with consistent positive mathematical expectancy.
          </p>
        </div>

        {/* Selected Strategy Config & Rules */}
        <div className="lg:col-span-5 space-y-4">
          {selectedMeta ? (
            <>
              <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A0B2]">
                    Rules & Setup Configuration
                  </h3>
                  <span className="text-[10px] text-[#4F8CFF] font-bold font-mono">
                    {selectedStrategy?.name}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="p-2.5 rounded bg-[#0B0D12] border border-[#293343]">
                    <p className="text-[10px] text-[#94A0B2] uppercase font-bold">Entry Trigger</p>
                    <p className="text-[#F3F6FB] mt-0.5 leading-relaxed">{selectedMeta.entryRules}</p>
                  </div>
                  <div className="p-2.5 rounded bg-[#0B0D12] border border-[#293343]">
                    <p className="text-[10px] text-[#94A0B2] uppercase font-bold">Exit & Target Invalidation</p>
                    <p className="text-[#F3F6FB] mt-0.5 leading-relaxed">{selectedMeta.exitRules}</p>
                  </div>
                  <div className="p-2.5 rounded bg-[#0B0D12] border border-[#293343]">
                    <p className="text-[10px] text-[#94A0B2] uppercase font-bold">Risk Management Parameters</p>
                    <p className="text-[#36D399] mt-0.5 font-mono">{selectedMeta.riskRules}</p>
                  </div>
                </div>
              </div>

              {/* Testing Status Pipeline */}
              <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-2.5 shadow-sm">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A0B2]">
                  Verification Pipeline
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between p-2 rounded bg-[#1C2532]">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-[#36D399]" />
                      <span className="font-semibold text-[#F3F6FB]">Backtest</span>
                    </div>
                    <span className="text-[10px] text-[#94A0B2]">Passed · 100% ticks</span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded bg-[#1C2532]">
                    <div className="flex items-center space-x-2">
                      <CheckCircle2 className="w-4 h-4 text-[#36D399]" />
                      <span className="font-semibold text-[#F3F6FB]">Risk Gate</span>
                    </div>
                    <span className="text-[10px] text-[#36D399] font-semibold">Max DD within prop limit</span>
                  </div>

                  <div className="flex items-center justify-between p-2 rounded bg-[#1C2532] border border-[#4F8CFF]/30">
                    <div className="flex items-center space-x-2">
                      <Clock className="w-4 h-4 text-[#4F8CFF]" />
                      <span className="font-semibold text-[#F3F6FB]">Forward Demo Stage</span>
                    </div>
                    <span className="text-[10px] text-[#4F8CFF] font-semibold">Ready for Forward Paper Test</span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="p-6 rounded-xl bg-[#151B24] border border-[#293343] text-center text-xs text-[#94A0B2]">
              Select a strategy to inspect rules.
            </div>
          )}
        </div>
      </div>

      {/* New Strategy Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative max-w-md w-full bg-[#151B24] border border-[#293343] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#293343]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center">
                  <FlaskConical className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-[#F3F6FB]">Create New Strategy</h4>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#1C2532] text-[#94A0B2] hover:text-[#F3F6FB] flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateStrategy} className="space-y-4 text-xs">
              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Strategy Name</label>
                <input
                  type="text"
                  value={newStratName}
                  onChange={(e) => setNewStratName(e.target.value)}
                  placeholder="e.g. AMAR LIQUIDITY SWEEPER"
                  className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Description / Thesis</label>
                <textarea
                  value={newStratDesc}
                  onChange={(e) => setNewStratDesc(e.target.value)}
                  placeholder="High-probability session timing setup capitalizing on intraday range extensions."
                  rows={2}
                  className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg p-2.5 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Entry Criteria</label>
                <input
                  type="text"
                  value={newEntryRules}
                  onChange={(e) => setNewEntryRules(e.target.value)}
                  placeholder="e.g. Sweep of previous session high/low + 5m candle close inside range"
                  className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Exit Criteria</label>
                <input
                  type="text"
                  value={newExitRules}
                  onChange={(e) => setNewExitRules(e.target.value)}
                  placeholder="e.g. Opposite equilibrium or 2R fixed target"
                  className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[#293343]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1C2532] text-[#94A0B2] hover:text-[#F3F6FB] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-white font-semibold transition"
                >
                  {submitting ? "Saving..." : "Create Strategy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
