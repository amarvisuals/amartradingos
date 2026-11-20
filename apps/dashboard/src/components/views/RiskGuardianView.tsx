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
        // Default selected to either the highest risk account or the first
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
    : 0;

  const portfolioRiskPct = Math.round(maxUsage * 10) / 10;

  const portfolioStatus =
    portfolioRiskPct >= 85
      ? { label: "DANGER", color: "#FF647C", bg: "#FF647C/15", border: "#FF647C/30" }
      : portfolioRiskPct >= 50
      ? { label: "CAUTION", color: "#FFB454", bg: "#FFB454/15", border: "#FFB454/30" }
      : { label: "SAFE", color: "#36D399", bg: "#36D399/15", border: "#36D399/30" };

  // Calculate SVG arc path for gauge
  // Arc is from angle -180 to 0 (semi-circle). Fraction is portfolioRiskPct / 100 clamped [0, 1]
  const fraction = Math.min(Math.max(portfolioRiskPct / 100, 0.02), 1);
  const angle = Math.PI * (1 - fraction);
  const cx = 80;
  const cy = 85;
  const r = 65;
  const x = cx + r * Math.cos(angle);
  const y = cy - r * Math.sin(angle);
  const gaugeArcD = `M 15 85 A 65 65 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`;

  // Find alerts from accounts
  const alerts: Array<{ title: string; desc: string; severity: "DANGER" | "CAUTION" | "STALE" }> = [];
  riskData.forEach(acc => {
    if (acc.risk_level === "DANGER" || acc.risk_level === "CRITICAL" || acc.risk_level === "BREACHED") {
      alerts.push({
        title: `${acc.account_label.split(" (")[0]}: High Drawdown Alert`,
        desc: `Usage at ${acc.max_loss_usage_pct}% of max loss. Remaining buffer: $${acc.max_loss_remaining_amount}`,
        severity: "DANGER",
      });
    } else if (acc.risk_level === "CAUTION") {
      alerts.push({
        title: `${acc.account_label.split(" (")[0]}: Caution zone`,
        desc: `Usage at ${acc.daily_loss_usage_pct}% daily loss. Buffer: $${acc.breach_buffer_dollars || acc.daily_loss_remaining_amount}`,
        severity: "CAUTION",
      });
    } else if (acc.risk_level === "STALE") {
      alerts.push({
        title: `${acc.account_label.split(" (")[0]}: Stale snapshot`,
        desc: acc.warning_notes[0] || "MT5 data is not real-time. Snapshot needs refreshing.",
        severity: "STALE",
      });
    }
  });

  const getStatusColor = (level: string) => {
    switch (level?.toUpperCase()) {
      case "SAFE":
        return "#36D399";
      case "CAUTION":
      case "WARNING":
        return "#FFB454";
      case "DANGER":
      case "CRITICAL":
      case "BREACHED":
        return "#FF647C";
      default:
        return "#94A0B2";
    }
  };

  const activeFocus = selectedAccount || riskData[0];

  return (
    <div className="space-y-6">
      {/* Title & Refresh */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F3F6FB] tracking-tight">Risk Monitoring Center</h2>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            Real-time loss limits & drawdown buffers dynamically calculated from database snapshots
          </p>
        </div>
        <button
          onClick={loadRiskOverview}
          disabled={loading}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Risk</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FF647C]/10 border border-[#FF647C]/30 text-xs text-[#FF647C] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadRiskOverview} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* Top 3 Cards Grid with Bevel Depth */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Card 1: Portfolio Risk Utilization Gauge with Ticks */}
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-3 flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A0B2]">
              Portfolio risk utilization
            </h3>
            <span
              className="px-2 py-0.5 rounded text-[10px] font-bold"
              style={{
                backgroundColor: `${portfolioStatus.color}20`,
                color: portfolioStatus.color,
                border: `1px solid ${portfolioStatus.color}40`,
              }}
            >
              {portfolioStatus.label}
            </span>
          </div>

          {/* Semi-Circle SVG Meter with Threshold Ticks */}
          <div className="flex flex-col items-center justify-center pt-2">
            <div className="relative w-48 h-24 flex items-end justify-center">
              <svg className="w-48 h-24 overflow-visible" viewBox="0 0 160 90">
                {/* Background Arc */}
                <path
                  d="M 15 85 A 65 65 0 0 1 145 85"
                  fill="none"
                  stroke="#293343"
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Active Colored Arc */}
                <path
                  d={gaugeArcD}
                  fill="none"
                  stroke={portfolioStatus.color}
                  strokeWidth="14"
                  strokeLinecap="round"
                />
                {/* Threshold Tick: 50% Caution */}
                <line x1="80" y1="12" x2="80" y2="28" stroke="#F3F6FB" strokeWidth="2" strokeDasharray="1 1" />
                {/* Threshold Tick: 85% Danger */}
                <line x1="128" y1="45" x2="140" y2="35" stroke="#FF647C" strokeWidth="2" />
              </svg>
              <div className="absolute bottom-0 text-center">
                <span
                  className="text-3xl font-extrabold tabular-nums"
                  style={{
                    color: portfolioStatus.color,
                    filter: `drop-shadow(0 2px 8px ${portfolioStatus.color}40)`,
                  }}
                >
                  {portfolioRiskPct}%
                </span>
              </div>
            </div>
            <p className="text-xs font-semibold mt-2 flex items-center gap-1.5" style={{ color: portfolioStatus.color }}>
              <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: portfolioStatus.color }} />
              {riskData.length} monitored accounts active
            </p>
            <div className="flex justify-between w-full text-[10px] text-[#94A0B2] font-mono mt-1 px-4">
              <span>0% Safe</span>
              <span className="text-[#FFB454]">50%</span>
              <span className="text-[#FF647C]">85% Danger</span>
            </div>
          </div>
        </div>

        {/* Card 2: Loss-Limit Progress (Focus Account) */}
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-3 flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A0B2]">
              Loss-limit progress
            </h3>
            <p className="text-xs font-bold text-[#F3F6FB] mt-0.5 truncate">
              {activeFocus ? activeFocus.account_label : "No active accounts"}
            </p>
          </div>

          {activeFocus ? (
            <div className="space-y-3">
              <div>
                <div className="flex justify-between items-center text-xs text-[#94A0B2] mb-1">
                  <span className="flex items-center gap-1.5">
                    <span>Daily loss limit ({activeFocus.daily_loss_limit_pct}%)</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30">
                      +${parseFloat(activeFocus.daily_loss_remaining_amount || "0").toLocaleString()} buffer
                    </span>
                  </span>
                  <span className="text-[#F3F6FB] font-bold tabular-nums">
                    ${parseFloat(activeFocus.daily_drawdown_amount || "0").toLocaleString()} / ${parseFloat(activeFocus.daily_loss_limit_amount || "0").toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#0B0D12] overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full relative transition-all"
                    style={{
                      width: `${Math.min(parseFloat(activeFocus.daily_loss_usage_pct || "0"), 100)}%`,
                      backgroundColor: parseFloat(activeFocus.daily_loss_usage_pct || "0") > 80 ? "#FF647C" : parseFloat(activeFocus.daily_loss_usage_pct || "0") > 50 ? "#FFB454" : "#36D399",
                    }}
                  >
                    <span className="absolute right-0 top-0 bottom-0 w-2 rounded-full bg-white shadow-sm" />
                  </div>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center text-xs text-[#94A0B2] mb-1">
                  <span className="flex items-center gap-1.5">
                    <span>Maximum loss limit ({activeFocus.max_loss_limit_pct}%)</span>
                    <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30">
                      +${parseFloat(activeFocus.max_loss_remaining_amount || "0").toLocaleString()} buffer
                    </span>
                  </span>
                  <span className="text-[#F3F6FB] font-bold tabular-nums">
                    ${parseFloat(activeFocus.max_drawdown_amount || "0").toLocaleString()} / ${parseFloat(activeFocus.max_loss_limit_amount || "0").toLocaleString()}
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#0B0D12] overflow-hidden p-0.5">
                  <div
                    className="h-full rounded-full relative transition-all"
                    style={{
                      width: `${Math.min(parseFloat(activeFocus.max_loss_usage_pct || "0"), 100)}%`,
                      backgroundColor: parseFloat(activeFocus.max_loss_usage_pct || "0") > 80 ? "#FF647C" : parseFloat(activeFocus.max_loss_usage_pct || "0") > 50 ? "#FFB454" : "#36D399",
                    }}
                  >
                    <span className="absolute right-0 top-0 bottom-0 w-2 rounded-full bg-white shadow-sm" />
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-xs pt-1 border-t border-[#293343]/60">
                <span className="text-[#94A0B2]">Open positions / volume</span>
                <span className="text-[#F3F6FB] font-semibold tabular-nums">
                  {activeFocus.open_positions_count || 0} pos · {activeFocus.open_lots_total || "0.00"} lots
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#94A0B2]">Breach advisory</span>
                <span className="text-[#36D399] font-bold tabular-nums">
                  {activeFocus.breach_summary_text || "Within parameters"}
                </span>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#94A0B2]">No account selected.</p>
          )}
        </div>

        {/* Card 3: Active Rule Definitions */}
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-3 flex flex-col justify-between shadow-sm">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A0B2]">
            Active rule definitions
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between p-2 rounded-lg bg-[#1C2532] border border-[#293343]">
              <div>
                <p className="font-semibold text-[#F3F6FB]">Daily loss formula</p>
                <p className="text-[10px] text-[#94A0B2]">
                  {activeFocus ? activeFocus.drawdown_basis_formula : "Daily Starting - Current Equity"}
                </p>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30">
                LOCKED
              </span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[#1C2532] border border-[#293343]">
              <div>
                <p className="font-semibold text-[#F3F6FB]">Maximum loss limit</p>
                <p className="text-[10px] text-[#94A0B2]">
                  Static: ${parseFloat(activeFocus?.starting_balance || "10000").toLocaleString()} initial
                </p>
              </div>
              <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30">
                ACTIVE
              </span>
            </div>

            <div className="flex items-center justify-between p-2 rounded-lg bg-[#1C2532] border border-[#293343]">
              <div>
                <p className="font-semibold text-[#F3F6FB]">Snapshot status</p>
                <p className="text-[10px] text-[#94A0B2]">
                  {activeFocus?.is_reliable ? "Verified MT5 snapshot" : "Unverified / Stale snapshot"}
                </p>
              </div>
              <span
                className="px-1.5 py-0.5 rounded text-[9px] font-bold"
                style={{
                  backgroundColor: activeFocus?.is_reliable ? "#36D39920" : "#94A0B220",
                  color: activeFocus?.is_reliable ? "#36D399" : "#94A0B2",
                }}
              >
                {activeFocus?.is_reliable ? "LIVE" : "STALE"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Account Safety Status Table with INLINE SPARK-BARS */}
      <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#F3F6FB]">Account safety status</h3>
          <span className="text-[11px] text-[#94A0B2]">Click account row for full drawdown breakdown</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#293343] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                <th className="py-2.5 px-3">ACCOUNT</th>
                <th className="py-2.5 px-3">DAILY LOSS</th>
                <th className="py-2.5 px-3">MAX LOSS</th>
                <th className="py-2.5 px-3">REMAINING</th>
                <th className="py-2.5 px-3">OPEN POSITIONS</th>
                <th className="py-2.5 px-3 text-right">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#293343]/60 font-mono">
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
                  const dailyBarColor = dUsage > 80 ? "#FF647C" : dUsage > 50 ? "#FFB454" : "#36D399";
                  const maxBarColor = mUsage > 80 ? "#FF647C" : mUsage > 50 ? "#FFB454" : "#36D399";
                  const statusColor = getStatusColor(r.risk_level);
                  const isSelected = selectedAccount?.account_id === r.account_id;

                  return (
                    <tr
                      key={r.account_id}
                      onClick={() => setSelectedAccount(r)}
                      className={`hover:bg-[#1C2532]/60 transition cursor-pointer ${
                        isSelected ? "bg-[#4F8CFF]/10 border-l-2 border-[#4F8CFF]" : ""
                      }`}
                    >
                      <td className="py-3 px-3">
                        <p className="font-sans font-bold text-[#F3F6FB]">{r.account_label}</p>
                        <p className="text-[10px] text-[#94A0B2]">
                          Starting: ${parseFloat(r.starting_balance).toLocaleString()} · Equity: ${parseFloat(r.current_equity).toLocaleString()}
                        </p>
                      </td>

                      {/* Daily Loss with Inline Spark-Bar */}
                      <td className="py-3 px-3">
                        <div className="flex items-center space-x-2.5">
                          <span className="font-bold text-[#F3F6FB] tabular-nums w-8">
                            {dUsage.toFixed(1)}%
                          </span>
                          <div className="w-20 h-1.5 rounded-full bg-[#0B0D12] overflow-hidden">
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
                          <span className="font-bold text-[#F3F6FB] tabular-nums w-8">
                            {mUsage.toFixed(1)}%
                          </span>
                          <div className="w-20 h-1.5 rounded-full bg-[#0B0D12] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all"
                              style={{ width: `${Math.min(mUsage, 100)}%`, backgroundColor: maxBarColor }}
                            />
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3 font-bold text-[#F3F6FB] tabular-nums">
                        ${parseFloat(r.max_loss_remaining_amount || "0").toLocaleString()}
                      </td>
                      <td className="py-3 px-3 text-[#94A0B2]">
                        {r.open_positions_count || 0} pos ({r.open_lots_total || "0.00"} lots)
                      </td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold inline-block"
                          style={{
                            backgroundColor: `${statusColor}20`,
                            color: statusColor,
                            border: `1px solid ${statusColor}40`,
                          }}
                        >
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

      {/* Active Alerts */}
      <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-3.5 shadow-sm">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#F3F6FB]">Active alerts</h3>
          <span className="w-5 h-5 rounded-full bg-[#FFB454] text-white text-[10px] font-bold flex items-center justify-center shadow-sm">
            {alerts.length}
          </span>
        </div>

        {alerts.length === 0 ? (
          <p className="text-xs text-[#94A0B2] py-2">No active risk alerts. All accounts are within normal thresholds.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {alerts.slice(0, 3).map((a, i) => (
              <div
                key={i}
                className="p-3.5 rounded-xl flex items-start space-x-3 border"
                style={{
                  backgroundColor: a.severity === "DANGER" ? "rgba(255,100,124,0.1)" : a.severity === "CAUTION" ? "rgba(255,180,84,0.1)" : "#1C2532",
                  borderColor: a.severity === "DANGER" ? "rgba(255,100,124,0.3)" : a.severity === "CAUTION" ? "rgba(255,180,84,0.3)" : "#293343",
                }}
              >
                <div
                  className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                  style={{
                    backgroundColor: a.severity === "DANGER" ? "rgba(255,100,124,0.2)" : a.severity === "CAUTION" ? "rgba(255,180,84,0.2)" : "#293343",
                    color: a.severity === "DANGER" ? "#FF647C" : a.severity === "CAUTION" ? "#FFB454" : "#94A0B2",
                  }}
                >
                  {a.severity === "DANGER" ? <AlertOctagon className="w-4 h-4" /> : a.severity === "CAUTION" ? <AlertTriangle className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                </div>
                <div>
                  <p className="text-xs font-bold" style={{ color: a.severity === "DANGER" ? "#FF647C" : a.severity === "CAUTION" ? "#FFB454" : "#F3F6FB" }}>
                    {a.title}
                  </p>
                  <p className="text-[11px] text-[#94A0B2] mt-0.5">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Status Legend matching Slide 5 */}
      <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343] text-xs">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center sm:text-left">
          <div>
            <span className="font-bold text-[#36D399]">Safe: </span>
            <span className="text-[#94A0B2]">below 50% of limit used</span>
          </div>
          <div>
            <span className="font-bold text-[#FFB454]">Caution: </span>
            <span className="text-[#94A0B2]">50% to 85% used</span>
          </div>
          <div>
            <span className="font-bold text-[#FF647C]">Danger: </span>
            <span className="text-[#94A0B2]">above 85%, or limit breached</span>
          </div>
          <div>
            <span className="font-bold text-[#94A0B2]">Stale: </span>
            <span className="text-[#94A0B2]">data older than 15 min, never Safe</span>
          </div>
        </div>
      </div>
    </div>
  );
};
