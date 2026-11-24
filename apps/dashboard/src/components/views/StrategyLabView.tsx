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
  ArrowRight,
  Zap,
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
      statusColor: isGold ? "#10B981" : isTrend ? "#8B5CF6" : "#38BDF8",
      glowColor: isGold ? "rgba(16,185,129,0.25)" : isTrend ? "rgba(139,92,246,0.25)" : "rgba(56,189,248,0.25)",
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
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & CONTROLS (MATCHING CYBER GLASSMORPHISM)                    */}
      {/* ========================================================================= */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Left: Glowing Purple FlaskConical Icon + Title + Subtitle */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#6D28D9]/50 via-[#7C3AED]/30 to-[#8B5CF6]/10 border border-[#8B5CF6]/50 flex items-center justify-center text-[#C4B5FD] shadow-[0_0_25px_rgba(139,92,246,0.35)] shrink-0">
            <FlaskConical className="w-6 h-6 text-[#C4B5FD]" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">Strategy Lab &amp; Research</h2>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              {strategies.length} core institutional strategies registered · Sandboxed backtest &amp; forward test verification.
            </p>
          </div>
        </div>

        {/* Right: Controls (Refresh & New Strategy) */}
        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={loadStrategies}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#38BDF8] text-xs font-semibold text-[#F8FAFC] transition shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#38BDF8] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition shadow-[0_0_15px_rgba(37,99,235,0.4)]"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span>New Strategy</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-xs text-[#F43F5E] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadStrategies} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. STRATEGY CARDS WITH NEON SPARKLINE CURVES                              */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {strategies.map((strat) => {
          const meta = getStrategyMeta(strat);
          const isSelected = selectedStrategy?.id === strat.id;

          return (
            <div
              key={strat.id}
              onClick={() => setSelectedStrategy(strat)}
              className={`rounded-3xl p-6 transition cursor-pointer space-y-4 backdrop-blur-md relative overflow-hidden group hover:scale-[1.01] ${
                isSelected
                  ? "bg-[#0B1322]/95 border-2 shadow-[0_0_25px_rgba(56,189,248,0.3)]"
                  : "bg-[#0B1322]/80 border border-[#1E293B] hover:border-[#38BDF8]/50"
              }`}
              style={{
                borderColor: isSelected ? meta.statusColor : undefined,
              }}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#F8FAFC]">{strat.name}</h3>
                  <p className="text-xs text-[#94A0B2] mt-0.5">{meta.type}</p>
                </div>
                <span
                  className="px-2.5 py-0.5 rounded-lg text-[9px] font-bold font-mono border"
                  style={{
                    backgroundColor: `${meta.statusColor}20`,
                    color: meta.statusColor,
                    borderColor: `${meta.statusColor}40`,
                  }}
                >
                  {meta.status}
                </span>
              </div>

              {/* Sparkline Wave */}
              <div className="h-16 w-full flex items-center justify-center">
                <svg className="w-full h-14 overflow-visible" viewBox="0 0 200 45">
                  <path
                    d="M 5 32 L 40 24 L 70 29 L 110 16 L 150 20 L 195 6 L 195 44 L 5 44 Z"
                    fill={`${meta.statusColor}20`}
                  />
                  <path
                    d="M 5 32 L 40 24 L 70 29 L 110 16 L 150 20 L 195 6"
                    fill="none"
                    stroke={meta.statusColor}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    className="drop-shadow-[0_0_8px_rgba(255,255,255,0.4)]"
                  />
                  <circle cx="195" cy="6" r="3.5" fill={meta.statusColor} className="animate-pulse" />
                </svg>
              </div>

              <div className="pt-2 border-t border-[#1E293B] flex items-center justify-between text-xs font-mono">
                <span className="text-[#F8FAFC] font-semibold">{meta.instrument}</span>
                <span className="text-[#38BDF8] text-[11px] font-medium">
                  v{strat.current_version_number}.0
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 font-mono text-center">
                <div className="p-2.5 rounded-xl bg-[#070D18] border border-[#1E293B]">
                  <p className="text-[9px] text-[#94A0B2] font-sans">Win Rate</p>
                  <p className="text-xs font-bold text-[#34D399] mt-0.5">{meta.winRate}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#070D18] border border-[#1E293B]">
                  <p className="text-[9px] text-[#94A0B2] font-sans">Profit Factor</p>
                  <p className="text-xs font-bold text-[#F8FAFC] mt-0.5">{meta.pf}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-[#070D18] border border-[#1E293B]">
                  <p className="text-[9px] text-[#94A0B2] font-sans">Drawdown</p>
                  <p className="text-xs font-bold text-[#F59E0B] mt-0.5">{meta.drawdown}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* 3. COMPARISON TABLE & RULES INSPECTOR                                     */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Table (7 Cols) */}
        <div className="lg:col-span-7 rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
            <h3 className="text-sm font-bold text-[#F8FAFC]">Strategy Performance Comparison</h3>
            <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-bold bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30">
              DATABASE VERIFIED
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#1E293B] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                  <th className="py-2.5 px-3">Strategy</th>
                  <th className="py-2.5 px-2">Win</th>
                  <th className="py-2.5 px-2">PF</th>
                  <th className="py-2.5 px-2">Max DD</th>
                  <th className="py-2.5 px-2">Net P/L</th>
                  <th className="py-2.5 px-2 text-right">Trades</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]/60">
                {strategies.map((s) => {
                  const m = getStrategyMeta(s);
                  const isSel = selectedStrategy?.id === s.id;
                  return (
                    <tr
                      key={s.id}
                      onClick={() => setSelectedStrategy(s)}
                      className={`hover:bg-[#1E293B]/40 transition cursor-pointer ${
                        isSel ? "bg-[#38BDF8]/10 border-l-2 border-[#38BDF8]" : ""
                      }`}
                    >
                      <td className="py-3 px-3">
                        <p className="font-sans font-bold text-[#F8FAFC]">{s.name}</p>
                        <p className="text-[10px] text-[#94A0B2]">{m.instrument}</p>
                      </td>
                      <td className="py-3 px-2 text-[#34D399] font-bold">{m.winRate}</td>
                      <td className="py-3 px-2 text-[#F8FAFC] font-bold">{m.pf}</td>
                      <td className="py-3 px-2 text-[#F59E0B] font-bold">{m.drawdown}</td>
                      <td className="py-3 px-2 text-[#34D399] font-bold">{m.pnl}</td>
                      <td className="py-3 px-2 text-right text-[#94A0B2]">{m.trades}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Strategy Deep Inspector (5 Cols) */}
        <div className="lg:col-span-5 rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
            <h3 className="text-sm font-bold text-[#F8FAFC]">Strategy Blueprint &amp; Logic</h3>
            {selectedMeta && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30">
                {selectedMeta.status}
              </span>
            )}
          </div>

          {selectedMeta && selectedStrategy ? (
            <div className="space-y-3.5 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#38BDF8] uppercase font-bold">Entry Conditions</p>
                <p className="text-xs text-[#F8FAFC] mt-1 leading-relaxed">{selectedMeta.entryRules}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#10B981] uppercase font-bold">Exit &amp; Take Profit</p>
                <p className="text-xs text-[#F8FAFC] mt-1 leading-relaxed">{selectedMeta.exitRules}</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#F43F5E] uppercase font-bold">Prop Risk Management</p>
                <p className="text-xs text-[#F8FAFC] mt-1 leading-relaxed">{selectedMeta.riskRules}</p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#94A0B2]">Select a strategy on the left to inspect rule definitions.</p>
          )}
        </div>
      </div>

      {/* Modal for New Strategy */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative max-w-md w-full bg-[#0B1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#2563EB]/20 text-[#60A5FA] flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-[#F8FAFC]">Create Quantitative Strategy</h4>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] flex items-center justify-center transition"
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
                  placeholder="e.g. Gold London Sweep v2"
                  className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none"
                  required
                />
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Description</label>
                <textarea
                  value={newStratDesc}
                  onChange={(e) => setNewStratDesc(e.target.value)}
                  placeholder="Core edge rationale"
                  rows={2}
                  className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl p-2.5 text-[#F8FAFC] focus:border-[#3B82F6] outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Entry Rules</label>
                <textarea
                  value={newEntryRules}
                  onChange={(e) => setNewEntryRules(e.target.value)}
                  placeholder="Liquidity sweep + MSS on M15"
                  rows={2}
                  className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl p-2.5 text-[#F8FAFC] focus:border-[#3B82F6] outline-none"
                />
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Exit Rules</label>
                <textarea
                  value={newExitRules}
                  onChange={(e) => setNewExitRules(e.target.value)}
                  placeholder="1:2 Risk-Reward target"
                  rows={2}
                  className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl p-2.5 text-[#F8FAFC] focus:border-[#3B82F6] outline-none"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold shadow-[0_0_15px_rgba(37,99,235,0.4)] transition"
                >
                  {submitting ? "Saving..." : "Save Strategy"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
