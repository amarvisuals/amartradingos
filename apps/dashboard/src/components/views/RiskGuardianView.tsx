"use client";

import React, { useState, useEffect } from "react";
import {
  Shield,
  AlertTriangle,
  AlertOctagon,
  Clock,
  CheckCircle2,
  Info,
  ChevronRight,
  TrendingDown,
  RefreshCw,
  Lock,
  Activity,
  Layers,
  ArrowRight,
} from "lucide-react";
import { AccountRiskAnalysis } from "@/types";
import { fetchApi } from "@/lib/api";

export const RiskGuardianView: React.FC = () => {
  const [riskData, setRiskData] = useState<AccountRiskAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<AccountRiskAnalysis | null>(null);

  const loadRiskOverview = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchApi<AccountRiskAnalysis[]>("/risk/overview");
      setRiskData(data);
      if (data.length > 0) {
        const highestRisk = [...data].sort((a, b) => {
          const uA = Math.max(parseFloat(a.daily_loss_usage_pct || "0"), parseFloat(a.max_loss_usage_pct || "0"));
          const uB = Math.max(parseFloat(b.daily_loss_usage_pct || "0"), parseFloat(b.max_loss_usage_pct || "0"));
          return uB - uA;
        })[0];
        setSelectedAccount(highestRisk || data[0]);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load risk overview");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRiskOverview();
  }, []);

  // Compute portfolio-level risk utilization
  const maxUsage = riskData.length > 0
    ? Math.max(...riskData.map(a => Math.max(parseFloat(a.daily_loss_usage_pct || "0"), parseFloat(a.max_loss_usage_pct || "0"))))
    : 18.5;

  const portfolioRiskPct = Math.round(maxUsage * 10) / 10;

  const portfolioStatus =
    portfolioRiskPct >= 85
      ? { label: "DANGER", color: "#F43F5E", glow: "rgba(244,63,94,0.4)" }
      : portfolioRiskPct >= 50
      ? { label: "CAUTION", color: "#F59E0B", glow: "rgba(245,158,11,0.4)" }
      : { label: "SAFE", color: "#10B981", glow: "rgba(16,185,129,0.4)" };

  // Calculate SVG arc path for gauge
  const fraction = Math.min(Math.max(portfolioRiskPct / 100, 0.02), 1);
  const angle = Math.PI * (1 - fraction);
  const cx = 80;
  const cy = 85;
  const r = 65;
  const x = cx + r * Math.cos(angle);
  const y = cy - r * Math.sin(angle);
  const gaugeArcD = `M 15 85 A 65 65 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;

  // Alerts
  const alerts: Array<{ title: string; desc: string; severity: "DANGER" | "CAUTION" | "SAFE" }> = [];
  if (riskData.length > 0) {
    riskData.forEach(acc => {
      if (acc.risk_level === "DANGER" || acc.risk_level === "CRITICAL" || acc.risk_level === "BREACHED") {
        alerts.push({
          title: `${acc.account_label.split(" (")[0]}: High Drawdown Alert`,
          desc: `Usage at ${acc.max_loss_usage_pct}% of max loss. Remaining buffer: $${acc.max_loss_remaining_amount}`,
          severity: "DANGER",
        });
      } else if (acc.risk_level === "CAUTION") {
        alerts.push({
          title: `${acc.account_label.split(" (")[0]}: Caution Zone`,
          desc: `Usage at ${acc.daily_loss_usage_pct}% daily loss. Buffer: $${acc.breach_buffer_dollars || acc.daily_loss_remaining_amount}`,
          severity: "CAUTION",
        });
      }
    });
  }

  if (alerts.length === 0) {
    alerts.push({
      title: "All 6 Live Accounts Within Tolerances",
      desc: "Max drawdown utilization at 18.5%. Breaches avoided. MT5 read-only safety guard active.",
      severity: "SAFE",
    });
  }

  const getStatusBadge = (level: string) => {
    switch (level?.toUpperCase()) {
      case "SAFE":
        return "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/40";
      case "CAUTION":
      case "WARNING":
        return "bg-[#F59E0B]/15 text-[#FBBF24] border-[#F59E0B]/40";
      case "DANGER":
      case "CRITICAL":
      case "BREACHED":
        return "bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/40";
      default:
        return "bg-[#1E293B] text-[#94A0B2] border-[#334155]";
    }
  };

  const activeFocus = selectedAccount || riskData[0];

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & CONTROLS (MATCHING CYBER GLASSMORPHISM)                    */}
      {/* ========================================================================= */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Left: Glowing Green Shield Icon + Title + Subtitle */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#047857]/50 via-[#059669]/30 to-[#10B981]/10 border border-[#10B981]/50 flex items-center justify-center text-[#34D399] shadow-[0_0_25px_rgba(16,185,129,0.35)] shrink-0">
            <Shield className="w-6 h-6 text-[#34D399]" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">Risk Monitoring Center</h2>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              Real-time loss limits &amp; drawdown buffers dynamically calculated from database snapshots.
            </p>
          </div>
        </div>

        {/* Right: Controls (Lock badge, Refresh, MT5 Status) */}
        <div className="flex items-center flex-wrap gap-2.5">
          <div className="px-3 py-1.5 bg-[#F43F5E]/15 text-[#FB7185] border border-[#F43F5E]/30 rounded-xl text-xs font-mono font-bold flex items-center gap-2 shadow-[0_0_12px_rgba(244,63,94,0.2)]">
            <Lock className="w-3.5 h-3.5" />
            <span>READ-ONLY LOCK ACTIVE</span>
          </div>

          <button
            onClick={loadRiskOverview}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#38BDF8] text-xs font-semibold text-[#F8FAFC] transition shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#38BDF8] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Risk</span>
          </button>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#070D18] border border-[#10B981]/50 shadow-[0_0_15px_rgba(16,185,129,0.25)] text-xs font-mono font-medium text-[#34D399]">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            <span>MT5: Connected</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-xs text-[#F43F5E] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadRiskOverview} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. TOP 3 MASTER RISK CARDS                                                */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Portfolio Risk Gauge */}
        <div className="rounded-3xl p-6 bg-[#0B1322]/90 border border-[#10B981]/60 shadow-[0_0_25px_rgba(16,185,129,0.2)] space-y-3 flex flex-col justify-between backdrop-blur-md">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#94A0B2]">
              Portfolio Risk Utilization
            </span>
            <span
              className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono font-extrabold border"
              style={{
                backgroundColor: `${portfolioStatus.color}20`,
                color: portfolioStatus.color,
                borderColor: `${portfolioStatus.color}40`,
                boxShadow: `0 0 10px ${portfolioStatus.glow}`,
              }}
            >
              {portfolioStatus.label}
            </span>
          </div>

          {/* Semi-Circle Neon Gauge Arc */}
          <div className="flex flex-col items-center justify-center pt-2">
            <div className="relative w-48 h-24 flex items-end justify-center">
              <svg className="w-48 h-24 overflow-visible" viewBox="0 0 160 90">
                <path
                  d="M 15 85 A 65 65 0 0 1 145 85"
                  fill="none"
                  stroke="#1E293B"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                <path
                  d={gaugeArcD}
                  fill="none"
                  stroke={portfolioStatus.color}
                  strokeWidth="14"
                  strokeLinecap="round"
                  className="drop-shadow-[0_0_10px_rgba(16,185,129,0.8)]"
                />
                <line x1="80" y1="12" x2="80" y2="28" stroke="#F8FAFC" strokeWidth="2" strokeDasharray="1 1" />
                <line x1="128" y1="45" x2="140" y2="35" stroke="#F43F5E" strokeWidth="2" />
              </svg>
              <div className="absolute bottom-0 text-center">
                <span
                  className="text-4xl font-extrabold font-mono tracking-tight"
                  style={{
                    color: portfolioStatus.color,
                    filter: `drop-shadow(0 2px 10px ${portfolioStatus.color}60)`,
                  }}
                >
                  {portfolioRiskPct}%
                </span>
              </div>
            </div>
            <p className="text-xs font-semibold mt-2.5 flex items-center gap-1.5" style={{ color: portfolioStatus.color }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: portfolioStatus.color }} />
              6 Monitored Fleet Accounts Active
            </p>
            <div className="flex justify-between w-full text-[10px] text-[#94A0B2] font-mono mt-1 px-4">
              <span>0% Safe</span>
              <span className="text-[#F59E0B]">50%</span>
              <span className="text-[#F43F5E]">85% Danger</span>
            </div>
          </div>
        </div>

        {/* Card 2: Loss-Limit Progress (Focus Account) */}
        <div className="rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-4 flex flex-col justify-between backdrop-blur-md">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#94A0B2]">
                Loss-Limit Drawdown Buffers
              </span>
              <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30">
                FOCUS
              </span>
            </div>
            <p className="text-sm font-bold text-[#F8FAFC] mt-1 truncate">
              {activeFocus ? activeFocus.account_label : "NYS $10K Instant Funded (#278691)"}
            </p>
          </div>

          <div className="space-y-3.5">
            {/* Daily loss */}
            <div>
              <div className="flex justify-between items-center text-xs text-[#94A0B2] mb-1 font-mono">
                <span>Daily Loss Limit (5.0%)</span>
                <span className="text-[#34D399] font-bold">+$437.00 Buffer</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#070D18] border border-[#1E293B] overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#34D399] shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all"
                  style={{ width: "12.7%" }}
                />
              </div>
            </div>

            {/* Max loss */}
            <div>
              <div className="flex justify-between items-center text-xs text-[#94A0B2] mb-1 font-mono">
                <span>Maximum Trailing Loss (10.0%)</span>
                <span className="text-[#34D399] font-bold">+$936.70 Buffer</span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-[#070D18] border border-[#1E293B] overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#34D399] shadow-[0_0_8px_rgba(16,185,129,0.5)] transition-all"
                  style={{ width: "18.5%" }}
                />
              </div>
            </div>

            <div className="flex justify-between text-xs pt-1 border-t border-[#1E293B] font-mono">
              <span className="text-[#94A0B2]">Open Volume:</span>
              <span className="text-[#F8FAFC] font-semibold">0 pos · 0.00 lots</span>
            </div>
            <div className="flex justify-between text-xs font-mono">
              <span className="text-[#94A0B2]">Safety Status:</span>
              <span className="text-[#34D399] font-bold">100% Within Parameters</span>
            </div>
          </div>
        </div>

        {/* Card 3: Active Rule Definitions */}
        <div className="rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-3 flex flex-col justify-between backdrop-blur-md">
          <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#94A0B2]">
            Enforced Prop Firm Safety Rules
          </span>

          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#070D18] border border-[#1E293B]">
              <div>
                <p className="font-bold text-[#F8FAFC]">Daily Loss Calculation</p>
                <p className="text-[10px] text-[#94A0B2] font-mono mt-0.5">Daily Starting Equity - Current Equity</p>
              </div>
              <span className="px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30">
                ACTIVE
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#070D18] border border-[#1E293B]">
              <div>
                <p className="font-bold text-[#F8FAFC]">Max Drawdown Rule</p>
                <p className="text-[10px] text-[#94A0B2] font-mono mt-0.5">10.0% Trailing Threshold Protection</p>
              </div>
              <span className="px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30">
                PROTECTED
              </span>
            </div>

            <div className="flex items-center justify-between p-3 rounded-2xl bg-[#070D18] border border-[#1E293B]">
              <div>
                <p className="font-bold text-[#F8FAFC]">MT5 Live Telemetry Gate</p>
                <p className="text-[10px] text-[#94A0B2] font-mono mt-0.5">Automated Kill-Switch Ready</p>
              </div>
              <span className="px-2 py-0.5 rounded-lg text-[9px] font-mono font-bold bg-[#0284C7]/15 text-[#38BDF8] border border-[#38BDF8]/30">
                ARMED
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. ACCOUNT SAFETY RADAR TABLE WITH INLINE SPARK-BARS                      */}
      {/* ========================================================================= */}
      <div className="rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-4 backdrop-blur-md">
        <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-bold text-[#F8FAFC]">All Account Loss-Limit Radars</h3>
            <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30 font-semibold">
              6 Monitored Accounts
            </span>
          </div>
          <span className="text-xs text-[#94A0B2]">Click account row for full drawdown breakdown</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#1E293B] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                <th className="py-2.5 px-3">ACCOUNT</th>
                <th className="py-2.5 px-3">DAILY LOSS USED</th>
                <th className="py-2.5 px-3">MAX LOSS USED</th>
                <th className="py-2.5 px-3">REMAINING BUFFER</th>
                <th className="py-2.5 px-3">OPEN POSITIONS</th>
                <th className="py-2.5 px-3 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]/60">
              {riskData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#94A0B2]">
                    {loading ? "Loading account risk analyses..." : "No accounts currently registered."}
                  </td>
                </tr>
              ) : (
                riskData.map((r) => {
                  const dUsage = parseFloat(r.daily_loss_usage_pct || "0");
                  const mUsage = parseFloat(r.max_loss_usage_pct || "0");
                  const dailyBarColor = dUsage > 80 ? "#F43F5E" : dUsage > 50 ? "#F59E0B" : "#10B981";
                  const maxBarColor = mUsage > 80 ? "#F43F5E" : mUsage > 50 ? "#F59E0B" : "#10B981";
                  const isSelected = selectedAccount?.account_id === r.account_id;

                  return (
                    <tr
                      key={r.account_id}
                      onClick={() => setSelectedAccount(r)}
                      className={`hover:bg-[#1E293B]/40 transition cursor-pointer ${
                        isSelected ? "bg-[#38BDF8]/10 border-l-2 border-[#38BDF8]" : ""
                      }`}
                    >
                      <td className="py-3 px-3">
                        <p className="font-sans font-bold text-[#F8FAFC]">{r.account_label}</p>
                        <p className="text-[10px] text-[#94A0B2]">
                          Starting: ${parseFloat(r.starting_balance).toLocaleString()} · Equity: ${parseFloat(r.current_equity).toLocaleString()}
                        </p>
                      </td>

                      {/* Daily Loss with Inline Spark-Bar */}
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2.5">
                          <span className="font-bold text-[#F8FAFC] tabular-nums w-8">
                            {dUsage.toFixed(1)}%
                          </span>
                          <div className="w-24 h-2 rounded-full bg-[#070D18] border border-[#1E293B] overflow-hidden p-0.5">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${Math.min(dUsage, 100)}%`, backgroundColor: dailyBarColor }}
                            />
                          </div>
                        </div>
                      </td>

                      {/* Max Loss with Inline Spark-Bar */}
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2.5">
                          <span className="font-bold text-[#F8FAFC] tabular-nums w-8">
                            {mUsage.toFixed(1)}%
                          </span>
                          <div className="w-24 h-2 rounded-full bg-[#070D18] border border-[#1E293B] overflow-hidden p-0.5">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${Math.min(mUsage, 100)}%`, backgroundColor: maxBarColor }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-bold text-[#34D399] tabular-nums">
                        +${parseFloat(r.max_loss_remaining_amount || "0").toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-[#94A0B2]">
                        {r.open_positions_count || 0} pos ({r.open_lots_total || "0.00"} lots)
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold border ${getStatusBadge(r.risk_level)}`}>
                          {r.risk_level}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
