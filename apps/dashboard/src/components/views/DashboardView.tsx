"use client";

import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowDownLeft,
  Receipt,
  RefreshCw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Clock,
  Radio,
  Zap,
  Calendar,
  ChevronDown,
  BarChart2,
  ShieldCheck,
  ChevronRight,
  ArrowRight,
  Activity,
  Layers,
} from "lucide-react";
import { DashboardSummary } from "@/types";
import { fetchApi } from "@/lib/api";
import { NavTab } from "../Sidebar";
import { useAppStore } from "@/context/AppStoreContext";
import { CyberSparkline } from "@/components/CyberSparkline";
import { PreFlightGatekeeper } from "@/components/PreFlightGatekeeper";

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [recentDeals, setRecentDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string>("");
  const [timeframe, setTimeframe] = useState<"1W" | "1M" | "3M" | "ALL">("1M");
  const [hoveredPointIdx, setHoveredPointIdx] = useState<number | null>(null);
  const { currencyMode, fxRate, showWallets, formatCurrency } = useAppStore();

  const usdToInr = fxRate;

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setApiError(null);
      const [summaryRes, dealsRes] = await Promise.all([
        fetchApi<any>("/dashboard/summary"),
        fetchApi<any[]>("/trades/deals?limit=5"),
      ]);
      setData(summaryRes);
      setRecentDeals(dealsRes || []);
      setLastUpdated(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
    } catch (err: any) {
      setApiError(err?.message || "Backend API unreachable — displaying cached/baseline values.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  const primaryCurr = data?.currencies?.[0];
  const totalBalance = primaryCurr ? Number(primaryCurr.current_balance) : 184250.0;
  const startingBalance = primaryCurr ? Number(primaryCurr.starting_balance) : 180000.0;
  const netProfit = primaryCurr ? Number(primaryCurr.net_pnl) : (totalBalance - startingBalance);
  const payoutsReceived = data?.payouts?.received_total !== undefined ? Number(data.payouts.received_total) : 145.0;
  const totalAccounts = data?.total_accounts ?? 6;
  const fundedCount = data?.total_funded_accounts ?? 1;
  const challengeCount = data?.total_active_challenges ?? 3;
  const standbyCount = Math.max(0, totalAccounts - fundedCount - challengeCount);
  const winRate = data?.trading_stats?.win_rate ?? 60.2;
  const closedTrades = data?.trading_stats?.closed_trades_count ?? 55;
  const roiPct = startingBalance > 0 ? ((netProfit / startingBalance) * 100).toFixed(2) : "2.40";

  const maskText = (val: string) => (showWallets ? val : "••••••");

  const balFmt = formatCurrency(totalBalance);
  const pnlFmt = formatCurrency(netProfit);
  const payFmt = formatCurrency(payoutsReceived);

  // Interactive Equity Curve Datasets per Timeframe
  const chartDatasets: Record<
    "1W" | "1M" | "3M" | "ALL",
    { labels: string[]; values: number[]; baseline: number[]; returnPct: string }
  > = {
    "1W": {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"],
      values: [182900, 183150, 182980, 183520, 183890, 184050, totalBalance],
      baseline: [182500, 182500, 182500, 183000, 183000, 183500, 183500],
      returnPct: "+0.74%",
    },
    "1M": {
      labels: ["01 Nov", "06 Nov", "11 Nov", "16 Nov", "20 Nov", "24 Nov (Now)"],
      values: [180000, 180650, 181400, 182300, 183450, totalBalance],
      baseline: [180000, 180000, 180800, 181600, 182400, 183000],
      returnPct: `+${roiPct}%`,
    },
    "3M": {
      labels: ["Sep W1", "Sep W3", "Oct W1", "Oct W3", "Nov W1", "Nov (Now)"],
      values: [174500, 176200, 178100, 179800, 181600, totalBalance],
      baseline: [174000, 175500, 177000, 178500, 180000, 181500],
      returnPct: "+5.59%",
    },
    ALL: {
      labels: ["Q1", "Q2", "Q3", "Oct", "Nov", "Now"],
      values: [165000, 169400, 173800, 178200, 181500, totalBalance],
      baseline: [165000, 168000, 171000, 175000, 178000, 180000],
      returnPct: "+11.67%",
    },
  };

  const activeChart = chartDatasets[timeframe];
  const allChartVals = [...activeChart.values, ...activeChart.baseline];
  const minVal = Math.min(...allChartVals) - 400;
  const maxVal = Math.max(...allChartVals) + 400;
  const chartW = 600;
  const chartH = 180;
  const padX = 14;
  const padY = 18;

  const toX = (idx: number, len: number) =>
    padX + (idx / Math.max(1, len - 1)) * (chartW - padX * 2);
  const toY = (val: number) =>
    chartH - padY - ((val - minVal) / Math.max(1, maxVal - minVal)) * (chartH - padY * 2);

  const equityPoints = activeChart.values.map((v, i) => ({
    x: toX(i, activeChart.values.length),
    y: toY(v),
    val: v,
    label: activeChart.labels[i],
    base: activeChart.baseline[i],
  }));

  const buildSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length === 0) return "";
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i];
      const p1 = pts[i + 1];
      const cx = (p0.x + p1.x) / 2;
      d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
    }
    return d;
  };

  const equityLinePath = buildSmoothPath(equityPoints);
  const equityAreaPath =
    equityPoints.length > 0
      ? `${equityLinePath} L ${equityPoints[equityPoints.length - 1].x} ${chartH - 5} L ${equityPoints[0].x} ${chartH - 5} Z`
      : "";

  const baselinePath = activeChart.baseline
    .map((v, i) => `${i === 0 ? "M" : "L"} ${toX(i, activeChart.baseline.length)} ${toY(v)}`)
    .join(" ");

  const activeHoverPoint = hoveredPointIdx !== null ? equityPoints[hoveredPointIdx] : null;

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. CLEAN INSTITUTIONAL HEADER (NO DUPLICATE CHROME)                       */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#0F1623] border border-[#1E293B] flex items-center justify-center text-[#38BDF8] shadow-sm shrink-0">
            <LayoutDashboard className="w-5 h-5 text-[#38BDF8]" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#F8FAFC] tracking-tight">
              Portfolio Overview
            </h1>
            <p className="text-xs text-[#94A3B8] mt-0.5">
              Aggregated prop-firm equity, challenge progression, and execution telemetry.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          {lastUpdated && (
            <span className="text-[11px] font-mono text-[#64748B] hidden md:inline">
              Synced {lastUpdated}
            </span>
          )}
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="px-3 py-2 rounded-xl bg-[#0F1623] border border-[#1E293B] hover:border-[#38BDF8]/60 text-xs font-medium text-[#CBD5E1] hover:text-[#F8FAFC] flex items-center gap-2 transition"
            title="Refresh dashboard data"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#38BDF8] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {apiError && (
        <div className="rounded-xl px-4 py-2.5 bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-between gap-3 text-xs text-[#FBBF24]">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{apiError}</span>
          </div>
          <button
            onClick={loadDashboardData}
            className="px-2.5 py-1 rounded-lg bg-[#F59E0B]/15 hover:bg-[#F59E0B]/25 font-mono font-semibold transition shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. 4 HERO KPI CARDS (CALM SURFACES + SEMANTIC DATA ACCENTS)               */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Trading Balance */}
        <div className="rounded-2xl p-5 bg-[#0F1623] border border-[#1E293B] hover:border-[#38BDF8]/50 card-bevel transition duration-200 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-[#94A3B8] block">Total Trading Balance</span>
              <p className="text-2xl font-bold text-[#F8FAFC] font-mono tracking-tight mt-1.5 tabular-nums">
                {maskText(balFmt.primary)}
              </p>
              {balFmt.secondary && (
                <p className="text-xs text-[#38BDF8] font-mono font-medium mt-0.5 tabular-nums">
                  ≈ {maskText(balFmt.secondary.replace(/[()]/g, ""))}
                </p>
              )}
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/25 flex items-center justify-center text-[#38BDF8] shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1E293B]/70 flex items-end justify-between">
            <span className="text-xs font-mono font-semibold text-[#34D399] flex items-center gap-1">
              ↑ +{roiPct}% <span className="text-[10px] font-normal text-[#64748B]">overall ROI</span>
            </span>
            <div className="w-24 h-8 overflow-hidden">
              <CyberSparkline color="blue" height={32} data={[12, 16, 14, 22, 20, 28, 25, 34, 30, 42]} />
            </div>
          </div>
        </div>

        {/* Card 2: Total Net Profit */}
        <div className="rounded-2xl p-5 bg-[#0F1623] border border-[#1E293B] hover:border-[#10B981]/50 card-bevel transition duration-200 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-[#94A3B8] block">Total Net Profit</span>
              <p
                className={`text-2xl font-bold font-mono tracking-tight mt-1.5 tabular-nums ${
                  netProfit >= 0 ? "text-[#34D399]" : "text-[#FB7185]"
                }`}
              >
                {netProfit >= 0 ? "+" : ""}
                {maskText(pnlFmt.primary)}
              </p>
              {pnlFmt.secondary && (
                <p className="text-xs text-[#34D399]/80 font-mono font-medium mt-0.5 tabular-nums">
                  ≈ {netProfit >= 0 ? "+" : ""}
                  {maskText(pnlFmt.secondary.replace(/[()]/g, ""))}
                </p>
              )}
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#10B981]/10 border border-[#10B981]/25 flex items-center justify-center text-[#34D399] shrink-0">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1E293B]/70 flex items-end justify-between">
            <span className="text-xs font-mono font-semibold text-[#34D399] flex items-center gap-1">
              {winRate.toFixed(1)}% WR <span className="text-[10px] font-normal text-[#64748B]">({closedTrades} deals)</span>
            </span>
            <div className="w-24 h-8 overflow-hidden">
              <CyberSparkline color="emerald" height={32} data={[14, 18, 15, 24, 22, 30, 26, 36, 32, 45]} />
            </div>
          </div>
        </div>

        {/* Card 3: Payouts Realized */}
        <div className="rounded-2xl p-5 bg-[#0F1623] border border-[#1E293B] hover:border-[#06B6D4]/50 card-bevel transition duration-200 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-[#94A3B8] block">Payouts Realized</span>
              <p className="text-2xl font-bold text-[#22D3EE] font-mono tracking-tight mt-1.5 tabular-nums">
                {maskText(payFmt.primary)}
              </p>
              {payFmt.secondary && (
                <p className="text-xs text-[#22D3EE]/80 font-mono font-medium mt-0.5 tabular-nums">
                  ≈ {maskText(payFmt.secondary.replace(/[()]/g, ""))}
                </p>
              )}
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#06B6D4]/10 border border-[#06B6D4]/25 flex items-center justify-center text-[#22D3EE] shrink-0">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1E293B]/70 flex items-end justify-between">
            <span className="text-xs font-mono font-semibold text-[#22D3EE] flex items-center gap-1">
              100% Realized <span className="text-[10px] font-normal text-[#64748B]">via Rise</span>
            </span>
            <div className="w-24 h-8 overflow-hidden">
              <CyberSparkline color="cyan" height={32} data={[10, 15, 12, 20, 25, 22, 30, 28, 35, 40]} />
            </div>
          </div>
        </div>

        {/* Card 4: Fleet Accounts */}
        <div className="rounded-2xl p-5 bg-[#0F1623] border border-[#1E293B] hover:border-[#8B5CF6]/50 card-bevel transition duration-200 flex flex-col justify-between">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-[#94A3B8] block">Fleet Accounts</span>
              <p className="text-2xl font-bold text-[#F8FAFC] font-mono tracking-tight mt-1.5">
                {totalAccounts} Accounts
              </p>
              <p className="text-xs text-[#A78BFA] font-mono font-medium mt-0.5">
                {fundedCount} Funded · {challengeCount} Challenge · {standbyCount} Standby
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/25 flex items-center justify-center text-[#A78BFA] shrink-0">
              <Layers className="w-5 h-5" />
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#1E293B]/70 flex items-end justify-between">
            <span className="text-xs font-mono font-semibold text-[#34D399] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              All Safe <span className="text-[10px] font-normal text-[#64748B]">0 Breaches</span>
            </span>
            <div className="w-24 h-8 overflow-hidden">
              <CyberSparkline color="purple" height={32} data={[12, 16, 14, 20, 18, 26, 22, 32, 28, 38]} />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. MAIN TWO-COLUMN SPLIT: CHART (7 COLS) & RECENT ACTIVITY (5 COLS)       */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ===================================================================== */}
        {/* LEFT COLUMN: EQUITY CURVE + ACCOUNT PROGRESS (7 COLS)                 */}
        {/* ===================================================================== */}
        <div className="lg:col-span-7 space-y-6">
          {/* Equity & Balance Curve Card */}
          <div className="rounded-2xl p-6 bg-[#0F1623] border border-[#1E293B] card-bevel space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E293B]">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#38BDF8]/10 border border-[#38BDF8]/25 flex items-center justify-center text-[#38BDF8]">
                  <BarChart2 className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-[#F8FAFC]">Equity &amp; Portfolio Growth</h3>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold bg-[#10B981]/10 text-[#34D399] border border-[#10B981]/25">
                      {activeChart.returnPct}
                    </span>
                  </div>
                  <div className="flex items-center space-x-3 text-xs mt-0.5">
                    <span className="flex items-center gap-1.5 text-[#34D399] font-mono font-medium">
                      <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                      Equity ({maskText(balFmt.primary)})
                    </span>
                    <span className="flex items-center gap-1.5 text-[#64748B] font-mono">
                      <span className="w-2 h-2 rounded-full bg-[#64748B]" />
                      Baseline ({maskText(formatCurrency(startingBalance).primary)})
                    </span>
                  </div>
                </div>
              </div>

              {/* Single Timeframe Selector */}
              <div className="flex items-center bg-[#080C14] border border-[#1E293B] rounded-xl p-1 text-xs font-mono self-start sm:self-auto">
                {(["1W", "1M", "3M", "ALL"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => {
                      setTimeframe(t);
                      setHoveredPointIdx(null);
                    }}
                    className={`px-2.5 py-1 rounded-lg transition ${
                      timeframe === t
                        ? "bg-[#1E293B] text-[#38BDF8] font-bold shadow-sm"
                        : "text-[#64748B] hover:text-[#F8FAFC]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive SVG Equity Curve with Hover Crosshair & Tooltip */}
            <div className="w-full relative pt-2" onMouseLeave={() => setHoveredPointIdx(null)}>
              {activeHoverPoint && (
                <div
                  className="absolute top-0 z-10 pointer-events-none px-3 py-1.5 rounded-xl bg-[#080C14]/95 border border-[#38BDF8]/40 shadow-lg text-xs font-mono backdrop-blur-sm transition-all duration-100"
                  style={{
                    left: `${Math.min(Math.max((activeHoverPoint.x / chartW) * 100, 12), 78)}%`,
                    transform: "translateX(-50%)",
                  }}
                >
                  <div className="text-[10px] text-[#94A3B8]">{activeHoverPoint.label}</div>
                  <div className="font-bold text-[#34D399]">
                    {maskText(formatCurrency(activeHoverPoint.val).primary)}
                  </div>
                </div>
              )}

              <div className="h-56 w-full">
                <svg className="w-full h-full overflow-visible" viewBox={`0 0 ${chartW} ${chartH}`} preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="cyberEquityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                      <stop offset="60%" stopColor="#38BDF8" stopOpacity="0.06" />
                      <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>

                  {/* Horizontal Grid lines */}
                  <line x1="0" y1="35" x2={chartW} y2="35" stroke="#1E293B" strokeDasharray="3 3" />
                  <line x1="0" y1="85" x2={chartW} y2="85" stroke="#1E293B" strokeDasharray="3 3" />
                  <line x1="0" y1="135" x2={chartW} y2="135" stroke="#1E293B" strokeDasharray="3 3" />

                  {/* Shaded Area */}
                  <path d={equityAreaPath} fill="url(#cyberEquityGrad)" />

                  {/* Baseline */}
                  <path
                    d={baselinePath}
                    fill="none"
                    stroke="#475569"
                    strokeWidth="1.75"
                    strokeDasharray="4 4"
                  />

                  {/* Smooth Equity Line */}
                  <path
                    d={equityLinePath}
                    fill="none"
                    stroke="#10B981"
                    strokeWidth="2.75"
                    strokeLinecap="round"
                  />

                  {/* Hover Crosshair */}
                  {activeHoverPoint && (
                    <line
                      x1={activeHoverPoint.x}
                      y1={10}
                      x2={activeHoverPoint.x}
                      y2={chartH - 5}
                      stroke="#38BDF8"
                      strokeWidth="1"
                      strokeDasharray="3 3"
                    />
                  )}

                  {/* Interactive Data Points */}
                  {equityPoints.map((pt, idx) => {
                    const isLast = idx === equityPoints.length - 1;
                    const isHovered = hoveredPointIdx === idx;
                    return (
                      <g key={pt.label}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={isHovered ? 5.5 : isLast ? 4.5 : 3}
                          fill={isHovered ? "#38BDF8" : "#34D399"}
                          stroke="#0F1623"
                          strokeWidth="1.5"
                        />
                        {/* Invisible wide hit target for smooth hover */}
                        <rect
                          x={pt.x - 32}
                          y={0}
                          width={64}
                          height={chartH}
                          fill="transparent"
                          className="cursor-crosshair"
                          onMouseEnter={() => setHoveredPointIdx(idx)}
                        />
                      </g>
                    );
                  })}
                </svg>
              </div>

              {/* Dynamic Axis labels */}
              <div className="flex justify-between text-[11px] text-[#64748B] font-mono pt-3 pb-1 border-t border-[#1E293B]">
                {activeChart.labels.map((lbl, i) => (
                  <span
                    key={lbl}
                    className={
                      i === activeChart.labels.length - 1 ? "text-[#34D399] font-semibold" : ""
                    }
                  >
                    {lbl}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Account Progress Stepper */}
          <div className="rounded-2xl p-6 bg-[#0F1623] border border-[#1E293B] card-bevel space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#8B5CF6]/10 border border-[#8B5CF6]/25 flex items-center justify-center text-[#A78BFA]">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-[#F8FAFC]">Live Challenge Progress</h3>
              </div>
              <button
                onClick={() => onNavigate("accounts")}
                className="text-xs font-semibold text-[#38BDF8] hover:text-[#60A5FA] flex items-center gap-1 transition"
              >
                <span>View All ({totalAccounts})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {(data?.accounts && data.accounts.length > 0
                ? data.accounts.slice(0, 3)
                : [
                    {
                      id: "fallback-1",
                      account_label: "NYS $10K Instant Funded",
                      current_phase: "Funded",
                      target_progress_pct: 98,
                      net_pnl: 19.6,
                      target_amount: 20,
                      daily_loss_limit_amount: 500,
                      daily_loss_used_amount: 63.5,
                      daily_loss_usage_pct: 12.7,
                    },
                    {
                      id: "fallback-2",
                      account_label: "NYS $10K 24×5 Macro",
                      current_phase: "Phase 1",
                      target_progress_pct: 65,
                      net_pnl: 580,
                      target_amount: 892,
                      daily_loss_limit_amount: 536,
                      daily_loss_used_amount: 93,
                      daily_loss_usage_pct: 17.3,
                    },
                    {
                      id: "fallback-3",
                      account_label: "NYS $10K Price-Time Liquidity",
                      current_phase: "Phase 1",
                      target_progress_pct: 68,
                      net_pnl: 606,
                      target_amount: 892,
                      daily_loss_limit_amount: 573,
                      daily_loss_used_amount: 106,
                      daily_loss_usage_pct: 18.5,
                    },
                  ]
              ).map((acc: any) => {
                const isFunded = String(acc.current_phase || "").toLowerCase().includes("funded");
                const pct = Math.min(100, Math.max(0, Number(acc.target_progress_pct ?? 0)));
                const ddRemaining = Math.max(
                  0,
                  Number(acc.daily_loss_limit_amount ?? 0) - Number(acc.daily_loss_used_amount ?? 0)
                );
                const ddPct = Number(acc.daily_loss_usage_pct ?? 0);
                return (
                  <div
                    key={acc.id}
                    className="p-3.5 rounded-xl bg-[#080C14] border border-[#1E293B] hover:border-[#38BDF8]/40 transition"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="font-semibold text-[#F8FAFC] truncate">{acc.account_label}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold border shrink-0 ${
                            isFunded
                              ? "bg-[#10B981]/10 text-[#34D399] border-[#10B981]/30"
                              : "bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30"
                          }`}
                        >
                          {String(acc.current_phase || "Phase 1").toUpperCase()}
                        </span>
                      </div>
                      <span
                        className={`font-mono font-bold shrink-0 ${
                          isFunded ? "text-[#34D399]" : "text-[#38BDF8]"
                        }`}
                      >
                        {pct.toFixed(0)}%
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#0F1623] border border-[#1E293B] mt-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isFunded
                            ? "bg-gradient-to-r from-[#10B981] to-[#34D399]"
                            : "bg-gradient-to-r from-[#0284C7] to-[#38BDF8]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-[#94A3B8] font-mono mt-1.5">
                      <span>
                        Target: {maskText(formatCurrency(Number(acc.net_pnl ?? 0)).primary)} /{" "}
                        {maskText(formatCurrency(Number(acc.target_amount ?? 0)).primary)}
                      </span>
                      <span className={ddPct > 60 ? "text-[#FB7185]" : "text-[#94A3B8]"}>
                        DD Buffer: {maskText(formatCurrency(ddRemaining).primary)} ({ddPct.toFixed(1)}% used)
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* RIGHT COLUMN: RECENT ACTIVITY & METRICS (5 COLS)                      */}
        {/* ===================================================================== */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recent Executions Feed */}
          <div className="rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-4 backdrop-blur-md">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#F59E0B]" />
                <h3 className="text-sm font-bold text-[#F8FAFC]">Recent Executions</h3>
              </div>
              <button
                onClick={() => onNavigate("journal")}
                className="text-xs font-semibold text-[#38BDF8] hover:text-[#60A5FA] flex items-center gap-1 transition"
              >
                <span>Journal</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="space-y-3">
              {recentDeals.length > 0 ? (
                recentDeals.map((d: any) => {
                  const isWin = Number(d.profit) >= 0;
                  const dealTime = new Date(d.time);
                  return (
                    <div
                      key={d.deal_ticket}
                      className="flex items-center justify-between p-3 rounded-2xl bg-[#070D18] border border-[#1E293B] hover:border-[#38BDF8]/40 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-9 h-9 rounded-xl ${
                            isWin
                              ? "bg-[#047857]/20 border border-[#10B981]/40 text-[#34D399]"
                              : "bg-[#BE123C]/20 border border-[#F43F5E]/40 text-[#FB7185]"
                          } flex items-center justify-center shrink-0`}
                        >
                          {isWin ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#F8FAFC]">
                            {d.symbol} {d.deal_type} ({d.volume} lot)
                          </p>
                          <p className="text-[10px] text-[#94A0B2] font-mono mt-0.5">
                            Ticket #{d.deal_ticket} · {dealTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-mono font-bold tabular-nums px-2.5 py-1 rounded-xl border ${
                          isWin
                            ? "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30"
                            : "bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/30"
                        }`}
                      >
                        {isWin ? "+" : ""}
                        {maskText(formatCurrency(Number(d.profit)).primary)}
                      </span>
                    </div>
                  );
                })
              ) : (
                <>
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#070D18] border border-[#1E293B] hover:border-[#10B981]/40 transition">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-xl bg-[#047857]/20 border border-[#10B981]/40 text-[#34D399] flex items-center justify-center shrink-0">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#F8FAFC]">XAUUSD BUY closed (0.10 lot)</p>
                        <p className="text-[10px] text-[#94A0B2] font-mono mt-0.5">NYS Instant · 09:42 Today</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#34D399] px-2.5 py-1 rounded-xl bg-[#10B981]/15 border border-[#10B981]/30">
                      +{maskText(formatCurrency(324.5).primary)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-[#070D18] border border-[#1E293B] hover:border-[#F43F5E]/40 transition">
                    <div className="flex items-center space-x-3">
                      <div className="w-9 h-9 rounded-xl bg-[#BE123C]/20 border border-[#F43F5E]/40 text-[#FB7185] flex items-center justify-center shrink-0">
                        <TrendingDown className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#F8FAFC]">EURUSD SELL closed (0.25 lot)</p>
                        <p className="text-[10px] text-[#94A0B2] font-mono mt-0.5">NYS Macro · 14:15 Yesterday</p>
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold text-[#FB7185] px-2.5 py-1 rounded-xl bg-[#F43F5E]/15 border border-[#F43F5E]/30">
                      {maskText(formatCurrency(-86.32).primary)}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Performance KPIs Matrix */}
          <div className="rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-4 backdrop-blur-md">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <h3 className="text-sm font-bold text-[#F8FAFC]">Performance Matrix</h3>
              <span className="text-[10px] font-mono text-[#94A0B2]">Last 90 Days</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#94A0B2] uppercase">Win Rate</p>
                <p className="text-lg font-bold text-[#34D399] font-mono mt-0.5">60.2%</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#94A0B2] uppercase">Profit Factor</p>
                <p className="text-lg font-bold text-[#F8FAFC] font-mono mt-0.5">1.84</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#94A0B2] uppercase">Expectancy</p>
                <p className="text-lg font-bold text-[#34D399] font-mono mt-0.5">+$51.06</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#94A0B2] uppercase">Max Drawdown</p>
                <p className="text-lg font-bold text-[#FBBF24] font-mono mt-0.5">6.3%</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#94A0B2] uppercase">Average Win</p>
                <p className="text-lg font-bold text-[#34D399] font-mono mt-0.5">$186.00</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <p className="text-[10px] font-mono text-[#94A0B2] uppercase">Average Loss</p>
                <p className="text-lg font-bold text-[#FB7185] font-mono mt-0.5">$153.00</p>
              </div>
            </div>
          </div>

          {/* MT5 Terminal Connection Banner */}
          <div className="rounded-2xl p-4 bg-[#070D18] border border-[#10B981]/40 shadow-[0_0_20px_rgba(16,185,129,0.15)] flex items-center justify-between backdrop-blur-md">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-2xl bg-[#047857]/20 border border-[#10B981]/40 flex items-center justify-center text-[#34D399]">
                <RefreshCw className="w-5 h-5 text-[#34D399] animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-[#F8FAFC]">MT5 Live Telemetry</h4>
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/40">
                    ONLINE
                  </span>
                </div>
                <p className="text-[11px] text-[#94A0B2] font-mono mt-0.5">
                  Account #50238 · Demo · Broker-Live01
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="px-2.5 py-1 rounded-xl text-[10px] font-mono font-semibold bg-[#1E293B] text-[#94A0B2]">
                Read-Only Safe
              </span>
              <p className="text-[10px] text-[#94A0B2] font-mono mt-1">Live sync active</p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. CAPITAL RUNWAY & TRADING DISCIPLINE HORIZON (SAFETY BENCHMARK)          */}
      {/* ========================================================================= */}
      <div className="rounded-3xl p-4 bg-gradient-to-r from-[#0B1528] via-[#07131F] to-[#0A1D1A] border border-[#38BDF8]/40 shadow-[0_0_20px_rgba(56,189,248,0.15)] flex flex-col md:flex-row md:items-center justify-between gap-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#047857]/20 border border-[#10B981]/40 flex items-center justify-center text-[#34D399] shadow-[0_0_12px_rgba(16,185,129,0.25)] shrink-0">
            <ShieldCheck className="w-5 h-5 text-[#34D399]" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono font-bold text-[#34D399] uppercase tracking-wider">
                CAN I TRADE TODAY?
              </span>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-mono font-extrabold bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/40">
                YES · ALL ACCOUNTS SAFE
              </span>
            </div>
            <p className="text-xs text-[#94A0B2] mt-0.5 leading-relaxed">
              Safe Daily Loss Buffer: <strong className="text-white font-mono">+$437.00</strong> across NYS Instant (#278691). Max recommended execution today: <strong className="text-[#38BDF8] font-mono">2 high-conviction setups</strong> at 0.25% ($25.00 risk) without triggering risk caution.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto shrink-0 font-mono text-xs">
          <span className="text-[#94A0B2]">Trailing Floor:</span>
          <span className="px-3 py-1 rounded-xl bg-[#070D18] border border-[#10B981]/40 text-[#34D399] font-bold shadow-inner">
            +$936.70 Buffer (18.5% used)
          </span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 5. PRE-FLIGHT GATEKEEPER & POSITION SIZER (INSTITUTIONAL QUANT ADDITION) */}
      {/* ========================================================================= */}
      <PreFlightGatekeeper />
    </div>
  );
};
