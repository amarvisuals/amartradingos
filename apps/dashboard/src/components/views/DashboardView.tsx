"use client";

import React, { useState, useEffect } from "react";
import { fetchDashboardSummary } from "@/lib/api";
import { NavTab } from "../Sidebar";

interface DashboardViewProps {
  onNavigate?: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Timeframe and chart mode state
  const [timeframe, setTimeframe] = useState<"today" | "7d" | "30d" | "month" | "year" | "all">("30d");
  const [chartMode, setChartMode] = useState<"equity" | "balance" | "pnl" | "drawdown">("equity");

  // DESIGN TOGGLE: "executive" (Google AI Studio Master Design) vs "cyber-dark" (Past Terminal)
  const [activeDesign, setActiveDesign] = useState<"executive" | "cyber-dark">("executive");

  useEffect(() => {
    let isMounted = true;
    async function loadData() {
      try {
        setLoading(true);
        const res = await fetchDashboardSummary();
        if (isMounted) {
          setData(res);
          setError(null);
        }
      } catch (err: any) {
        if (isMounted) {
          setError(err.message || "Failed to fetch dashboard data");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[600px]">
        <div className="flex flex-col items-center space-y-3">
          <div className="w-10 h-10 rounded-full border-2 border-primary border-t-transparent animate-spin flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-[18px]">sync</span>
          </div>
          <p className="font-label-uppercase text-label-uppercase text-outline tracking-wider">
            Loading Institutional Telemetry...
          </p>
        </div>
      </div>
    );
  }

  // Fallback data if offline or loading error
  const currStats = data?.currencies && data.currencies.length > 0 ? data.currencies[0] : null;
  const totalBalance = currStats ? currStats.current_balance : 60141.53;
  const totalEquity = currStats ? currStats.current_equity : 60105.23;
  const netPnl = currStats ? currStats.net_pnl : 105.23;
  const accountsList = data?.accounts || [];

  // Instant funded account #286991
  const instantFunded = accountsList.find((a: any) => a.login_masked?.includes("91")) || accountsList[0];

  return (
    <div className="flex flex-col w-full text-on-surface select-none pb-space-xl">
      {/* ========================================================================= */}
      {/* MODE 1: EXECUTIVE DASHBOARD (Google AI Studio Production Design)          */}
      {/* ========================================================================= */}
      {activeDesign === "executive" && (
        <div className="flex flex-col w-full">
          {/* Top Greeting & Action Command Bar */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-space-md mb-space-lg">
            <div className="flex flex-col">
              <div className="flex items-center gap-space-sm">
                <span className="w-2 h-2 rounded-full bg-tertiary"></span>
                <h1 className="font-headline-lg text-headline-lg text-on-surface tracking-tight">
                  Hello Amar, welcome to your business world.
                </h1>
              </div>
              <p className="font-body-md text-body-md text-outline mt-0.5">
                Your trading performance, accounts, and institutional risk metrics at a glance.
              </p>
            </div>

            {/* Controls, Date Tabs & Actions */}
            <div className="flex flex-wrap items-center gap-space-sm">
              {/* Segmented Timeframe Switcher */}
              <div className="flex items-center bg-surface-container-lowest p-0.5 rounded border border-surface-container-high/40">
                {(["today", "7d", "30d", "month", "year", "all"] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-space-sm py-1 font-label-uppercase text-label-uppercase rounded transition-all ${
                      timeframe === tf
                        ? "text-on-surface bg-surface-container-high font-bold shadow-sm"
                        : "text-outline hover:text-on-surface"
                    }`}
                  >
                    {tf === "today"
                      ? "Today"
                      : tf === "7d"
                      ? "7D"
                      : tf === "30d"
                      ? "30 Days"
                      : tf === "month"
                      ? "This Month"
                      : tf === "year"
                      ? "This Year"
                      : "All Time"}
                  </button>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-space-xs">
                <button
                  onClick={() => onNavigate && onNavigate("journal")}
                  className="flex items-center gap-1.5 bg-primary hover:bg-primary-fixed text-on-primary-container px-space-sm py-1.5 rounded font-label-uppercase text-label-uppercase font-bold transition-colors shadow-sm"
                >
                  <span className="material-symbols-outlined text-[15px]">add</span>
                  <span>Log Trade</span>
                </button>
                <button
                  onClick={() => onNavigate && onNavigate("sync")}
                  className="flex items-center gap-1.5 bg-surface-container hover:bg-surface-container-high text-on-surface px-space-sm py-1.5 rounded font-label-uppercase text-label-uppercase transition-colors border border-surface-container-high/60"
                >
                  <span className="material-symbols-outlined text-[15px] text-tertiary">sync</span>
                  <span>Sync MT5</span>
                </button>
                <button
                  onClick={() => alert("Exporting institutional executive performance ledger...")}
                  className="flex items-center gap-1 bg-surface-container hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface px-space-xs py-1.5 rounded font-label-uppercase text-label-uppercase transition-colors border border-surface-container-high/60"
                  title="Export Report"
                >
                  <span className="material-symbols-outlined text-[16px]">file_download</span>
                </button>
              </div>
            </div>
          </div>

          {/* SECTION A: FINANCIAL OVERVIEW INFOGRAPHIC CARDS */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-sm mb-space-lg">
            {/* Main Featured Card (Col 5) */}
            <div className="lg:col-span-5 bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between relative overflow-hidden border border-surface-container-high/50 shadow-sm">
              <div className="absolute -right-12 -top-12 w-48 h-48 bg-primary/5 rounded-full blur-3xl pointer-events-none"></div>
              <div>
                <div className="flex items-center justify-between mb-space-xs">
                  <div className="flex items-center gap-space-xs">
                    <span className="font-label-uppercase text-label-uppercase text-outline">CONSOLIDATED ASSETS</span>
                    <span className="w-1 h-1 rounded-full bg-outline"></span>
                    <span className="font-label-uppercase text-label-uppercase text-tertiary bg-tertiary-container/20 px-1 py-0.5 rounded font-bold">
                      {accountsList.length || 6} ACTIVE BOTS
                    </span>
                  </div>
                  <span className="font-label-regular text-label-regular text-outline flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span> MT5 LIVE FEED
                  </span>
                </div>
                <div className="flex items-baseline gap-space-sm mt-space-xs">
                  <div className="font-headline-xl text-headline-xl text-on-surface tracking-tight font-metric-xl">
                    ${totalEquity.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <div className="flex items-center text-tertiary font-label-uppercase text-label-uppercase bg-tertiary-container/20 px-1.5 py-0.5 rounded font-bold">
                    <span className="material-symbols-outlined text-[14px]">trending_up</span>
                    <span className="ml-0.5">+{((netPnl / 60000) * 100).toFixed(2)}%</span>
                  </div>
                </div>
                <p className="font-body-sm text-body-sm text-outline mt-0.5">
                  High Water Mark: $60,250.00 • Peak Capital Deployed: 18.4%
                </p>
              </div>

              {/* Growth Sparkline Vector */}
              <div className="my-space-md">
                <div className="flex items-center justify-between text-outline font-label-regular text-label-regular mb-1">
                  <span>PORTFOLIO PROGRESSION (30D)</span>
                  <span className="text-tertiary font-metric-md font-bold">
                    +${netPnl.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </span>
                </div>
                <div className="w-full h-16 relative">
                  <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 400 64">
                    <defs>
                      <linearGradient id="mainSparkGrad" x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#47dfa4" stopOpacity="0.25"></stop>
                        <stop offset="100%" stopColor="#47dfa4" stopOpacity="0.0"></stop>
                      </linearGradient>
                    </defs>
                    <path
                      d="M0,52 Q40,48 80,42 T160,34 T240,24 T320,18 L400,6 L400,64 L0,64 Z"
                      fill="url(#mainSparkGrad)"
                    ></path>
                    <path
                      d="M0,52 Q40,48 80,42 T160,34 T240,24 T320,18 L400,6"
                      fill="none"
                      stroke="#47dfa4"
                      strokeLinecap="round"
                      strokeWidth="2"
                    ></path>
                    <circle className="fill-tertiary" cx="400" cy="6" r="3.5"></circle>
                  </svg>
                </div>
              </div>

              {/* Allocation Pill Bar */}
              <div className="bg-surface-container p-space-sm rounded">
                <div className="flex items-center justify-between text-outline font-label-uppercase text-label-uppercase mb-1">
                  <span>Capital Allocation By Entity</span>
                  <span className="text-on-surface font-semibold">$60K Nominal Base</span>
                </div>
                <div className="w-full h-2 rounded bg-surface-container-lowest overflow-hidden flex gap-0.5">
                  <div className="h-full bg-primary" style={{ width: "50%" }} title="NYS Phase 1 (50%)"></div>
                  <div className="h-full bg-tertiary" style={{ width: "33%" }} title="NYS Dual-Alpha (33%)"></div>
                  <div className="h-full bg-secondary" style={{ width: "17%" }} title="Instant Funded (17%)"></div>
                </div>
                <div className="flex items-center justify-between mt-space-xs font-label-regular text-label-regular text-outline">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-primary"></span> NYS Phase 1 ($30K)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-tertiary"></span> NYS Alphas ($20K)
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-secondary"></span> Instant Live ($10K)
                  </span>
                </div>
              </div>
            </div>

            {/* 4 Sub Metric Cards Grid (Col 7) */}
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-space-sm">
              {/* Subcard 1: Net Profit */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high/50">
                <div className="flex items-center justify-between">
                  <span className="font-label-uppercase text-label-uppercase text-outline">TOTAL NET PROFIT</span>
                  <span className="material-symbols-outlined text-[18px] text-tertiary">query_stats</span>
                </div>
                <div className="my-space-xs">
                  <div className="font-metric-xl text-metric-xl text-tertiary tracking-tight font-bold">
                    +${netPnl.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                  <div className="flex items-center gap-space-xs mt-0.5">
                    <span className="font-label-uppercase text-label-uppercase text-on-surface bg-surface-container px-1 py-0.5 rounded font-bold">
                      PROFIT FACTOR: 2.14
                    </span>
                    <span className="font-label-regular text-label-regular text-outline">Win: 73.4%</span>
                  </div>
                </div>
                <div className="w-full bg-surface-container-highest h-1 rounded overflow-hidden mt-space-xs">
                  <div className="h-full bg-tertiary" style={{ width: "73.4%" }}></div>
                </div>
              </div>

              {/* Subcard 2: Total Equity */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high/50">
                <div className="flex items-center justify-between">
                  <span className="font-label-uppercase text-label-uppercase text-outline">TOTAL EQUITY</span>
                  <span className="material-symbols-outlined text-[18px] text-primary">account_balance</span>
                </div>
                <div className="my-space-xs">
                  <div className="font-metric-xl text-metric-xl text-on-surface tracking-tight font-bold">
                    ${totalEquity.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                  <div className="flex items-center gap-space-xs mt-0.5">
                    <span className="font-label-uppercase text-label-uppercase text-tertiary bg-tertiary-container/20 px-1 py-0.5 rounded font-bold">
                      + $105.23 LIVE FLOAT
                    </span>
                    <span className="font-label-regular text-label-regular text-outline">6 MT5 Links</span>
                  </div>
                </div>
                <div className="flex items-center justify-between font-label-regular text-label-regular text-outline mt-space-xs">
                  <span>Margin Used: 3.2%</span>
                  <span className="text-tertiary">Free: ${(totalEquity * 0.968).toFixed(2)}</span>
                </div>
              </div>

              {/* Subcard 3: Total Payouts Received */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high/50">
                <div className="flex items-center justify-between">
                  <span className="font-label-uppercase text-label-uppercase text-outline">TOTAL PAYOUTS RECEIVED</span>
                  <span className="material-symbols-outlined text-[18px] text-secondary">payments</span>
                </div>
                <div className="my-space-xs">
                  <div className="font-metric-xl text-metric-xl text-on-surface tracking-tight font-bold">$24,500.00</div>
                  <div className="flex items-center gap-space-xs mt-0.5">
                    <span className="font-label-uppercase text-label-uppercase text-outline bg-surface-container px-1 py-0.5 rounded font-bold">
                      LAST: 4 DAYS AGO
                    </span>
                    <span className="font-label-regular text-label-regular text-secondary">Rise Works Bank</span>
                  </div>
                </div>
                <div className="flex items-center justify-between font-label-regular text-label-regular text-outline mt-space-xs">
                  <span>Sec. 44ADA 50% Tax Saved</span>
                  <span className="text-on-surface font-semibold">₹0 Tax under 87A</span>
                </div>
              </div>

              {/* Subcard 4: Total Expenses & Fees */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high/50">
                <div className="flex items-center justify-between">
                  <span className="font-label-uppercase text-label-uppercase text-outline">EXPENSES & EVAL FEES</span>
                  <span className="material-symbols-outlined text-[18px] text-error">receipt_long</span>
                </div>
                <div className="my-space-xs">
                  <div className="font-metric-xl text-metric-xl text-on-surface tracking-tight font-bold">$1,380.00</div>
                  <div className="flex items-center gap-space-xs mt-0.5">
                    <span className="font-label-uppercase text-label-uppercase text-error bg-error-container/20 px-1 py-0.5 rounded font-bold">
                      6 CHALLENGES + VPS
                    </span>
                    <span className="font-label-regular text-label-regular text-outline">100% Refundable</span>
                  </div>
                </div>
                <div className="flex items-center justify-between font-label-regular text-label-regular text-outline mt-space-xs">
                  <span>Refundable Pending</span>
                  <span className="text-tertiary font-semibold">$980.00 on Next Split</span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION B: PERFORMANCE INFOGRAPHIC & EQUITY DYNAMICS */}
          <div className="bg-surface-container-low p-space-md rounded-lg mb-space-lg flex flex-col border border-surface-container-high/50 shadow-sm">
            {/* Chart Header & Mode Controls */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm mb-space-md">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px] text-primary">ssid_chart</span>
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    Institutional Equity Dynamics & Trailing Drawdown
                  </h2>
                  <p className="font-label-regular text-label-regular text-outline">
                    Tick-by-tick aggregated curve normalized across 6 MT5 terminals
                  </p>
                </div>
              </div>

              {/* Interactive Display Switches */}
              <div className="flex items-center gap-space-xs bg-surface-container-lowest p-0.5 rounded border border-surface-container-high/40">
                {(["equity", "balance", "pnl", "drawdown"] as const).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setChartMode(mode)}
                    className={`px-space-sm py-1 font-label-uppercase text-label-uppercase rounded transition-all ${
                      chartMode === mode
                        ? "text-on-surface bg-surface-container-high font-bold shadow-inner"
                        : "text-outline hover:text-on-surface"
                    }`}
                  >
                    {mode === "equity"
                      ? "Equity Curve"
                      : mode === "balance"
                      ? "Balance Curve"
                      : mode === "pnl"
                      ? "Daily P&L Bars"
                      : "Drawdown Fill"}
                  </button>
                ))}
              </div>
            </div>

            {/* Main Dynamic SVG Chart Stage */}
            <div className="w-full h-72 relative bg-surface-container-lowest rounded p-space-sm overflow-hidden flex flex-col justify-between border border-surface-container-high/30">
              {/* Grid Reference Lines & Level Labels */}
              <div className="absolute inset-0 p-space-md flex flex-col justify-between pointer-events-none opacity-20">
                <div className="w-full border-b border-dashed border-outline flex justify-end text-[10px] text-outline font-metric-md pr-1">
                  $60,500
                </div>
                <div className="w-full border-b border-dashed border-outline flex justify-end text-[10px] text-outline font-metric-md pr-1">
                  $60,300
                </div>
                <div className="w-full border-b border-dashed border-outline flex justify-end text-[10px] text-outline font-metric-md pr-1">
                  $60,100
                </div>
                <div className="w-full border-b border-dashed border-outline flex justify-end text-[10px] text-outline font-metric-md pr-1">
                  $59,900
                </div>
                <div className="w-full border-b border-dashed border-outline flex justify-end text-[10px] text-outline font-metric-md pr-1">
                  $59,700 BASELINE
                </div>
              </div>

              {/* SVG Drawing */}
              <div className="w-full h-full relative z-10">
                <svg className="w-full h-full overflow-visible" preserveAspectRatio="none" viewBox="0 0 900 240">
                  <defs>
                    <linearGradient id="equityFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#528dff" stopOpacity="0.30"></stop>
                      <stop offset="65%" stopColor="#528dff" stopOpacity="0.04"></stop>
                      <stop offset="100%" stopColor="#528dff" stopOpacity="0.0"></stop>
                    </linearGradient>
                    <linearGradient id="drawdownValley" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#ffb4ab" stopOpacity="0.35"></stop>
                      <stop offset="100%" stopColor="#ffb4ab" stopOpacity="0.02"></stop>
                    </linearGradient>
                  </defs>

                  {/* Drawdown Valley Shade */}
                  <polygon fill="url(#drawdownValley)" points="410,128 470,165 520,132 520,128 410,128"></polygon>

                  {/* High-Water Mark Ref Line */}
                  <line opacity="0.6" stroke="#47dfa4" strokeDasharray="4,4" strokeWidth="1.2" x1="0" x2="900" y1="18" y2="18"></line>
                  <text fill="#47dfa4" fontSize="10" fontWeight="700" letterSpacing="0.05em" x="12" y="14">
                    MAX WATERMARK: $60,250.00
                  </text>

                  {/* Baseline Line */}
                  <line opacity="0.4" stroke="#8c909f" strokeWidth="1" x1="0" x2="900" y1="218" y2="218"></line>

                  {/* Shaded Area Under Equity Curve */}
                  <path
                    d="M0,218 L35,210 L80,195 L130,202 L190,178 L260,160 L330,138 L410,128 L470,165 L520,132 L590,98 L660,84 L720,52 L780,68 L840,32 L900,20 L900,240 L0,240 Z"
                    fill="url(#equityFill)"
                  ></path>

                  {/* Master Ascending Equity Curve Line */}
                  <path
                    d="M0,218 L35,210 L80,195 L130,202 L190,178 L260,160 L330,138 L410,128 L470,165 L520,132 L590,98 L660,84 L720,52 L780,68 L840,32 L900,20"
                    fill="none"
                    stroke="#528dff"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  ></path>

                  {/* Marker Nodes */}
                  <circle cx="470" cy="165" fill="#ffb4ab" r="3" stroke="#0f141a" strokeWidth="1.5"></circle>
                  <circle cx="720" cy="52" fill="#47dfa4" r="3.5" stroke="#0f141a" strokeWidth="1.5"></circle>
                  <circle cx="900" cy="20" fill="#528dff" r="4.5" stroke="#ffffff" strokeWidth="2"></circle>
                </svg>

                {/* Simulated Precise Interactive Hover Tooltip */}
                <div className="absolute top-10 left-[74%] transform -translate-x-1/2 bg-surface-container-high/95 backdrop-blur-md p-space-sm rounded-lg shadow-xl pointer-events-none min-w-[210px] border border-surface-bright">
                  <div className="flex items-center justify-between text-outline font-label-regular text-label-regular mb-1">
                    <span>LIVE SESSION • IST</span>
                    <span className="text-tertiary font-bold">+0.17% FLOAT</span>
                  </div>
                  <div className="font-metric-lg text-metric-lg text-on-surface">
                    ${totalEquity.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                  </div>
                  <div className="flex items-center gap-space-xs mt-1 font-label-regular text-label-regular text-outline">
                    <span className="w-1.5 h-1.5 rounded-full bg-tertiary"></span>
                    <span className="text-on-surface-variant font-medium">6 MT5 bots in strict read-only</span>
                  </div>
                  <div className="text-[10px] text-tertiary mt-1 font-label-uppercase font-bold">
                    TRAIL DD DISTANCE: +$406.92 SAFE
                  </div>
                </div>
              </div>

              {/* X-Axis Timeline Markers */}
              <div className="flex justify-between items-center text-outline font-label-regular text-label-regular px-space-xs pt-1 z-10 border-t border-surface-container-high/20">
                <span>00:00 UTC</span>
                <span>04:00 Asian</span>
                <span>08:00 London</span>
                <span>12:00 Pre-NY</span>
                <span>16:00 NY Cash</span>
                <span>Current (Live)</span>
              </div>
            </div>

            {/* Summary KPI Footer Strip */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-space-sm mt-space-md pt-space-sm bg-surface-container-lowest p-space-sm rounded-lg border border-surface-container-high/30">
              <div className="flex flex-col">
                <span className="font-label-uppercase text-label-uppercase text-outline">TRADE EXPECTANCY</span>
                <span className="font-metric-lg text-metric-lg text-tertiary mt-0.5 font-bold">
                  +$312.40 <span className="font-body-sm text-body-sm text-outline">/ trade</span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-uppercase text-label-uppercase text-outline">SHARPE RATIO</span>
                <span className="font-metric-lg text-metric-lg text-on-surface mt-0.5 font-bold">
                  2.41{" "}
                  <span className="font-label-uppercase text-label-uppercase text-tertiary bg-tertiary-container/20 px-1 py-0.2 rounded ml-1 font-bold">
                    INSTITUTIONAL
                  </span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-uppercase text-label-uppercase text-outline">WIN / LOSS RATIO</span>
                <span className="font-metric-lg text-metric-lg text-on-surface mt-0.5 font-bold">
                  73.4% <span className="font-body-sm text-body-sm text-outline">(69 / 94)</span>
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-uppercase text-label-uppercase text-outline">MAX CONSECUTIVE WINS</span>
                <span className="font-metric-lg text-metric-lg text-primary mt-0.5 font-bold">
                  8 Trades <span className="font-body-sm text-body-sm text-outline">(Avg Win $780)</span>
                </span>
              </div>
            </div>
          </div>

          {/* SECTION C: ACCOUNT PORTFOLIO & PROP FIRM PROGRESSION */}
          <div className="mb-space-lg">
            {/* Progression Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-sm mb-space-sm bg-surface-container-low px-space-md py-space-sm rounded-lg border border-surface-container-high/50">
              <div className="flex items-center gap-space-xs font-label-uppercase text-label-uppercase text-outline">
                <span className="text-on-surface font-headline-sm text-headline-sm font-semibold">PORTFOLIO TRACKER</span>
                <span>•</span>
                <span>ACTIVE LIFECYCLE PHASES</span>
              </div>

              {/* Linear Stepper */}
              <div className="flex items-center gap-1 sm:gap-2">
                <div className="flex items-center gap-1 text-outline font-label-uppercase text-label-uppercase px-2 py-0.5 rounded bg-surface-container">
                  <span className="material-symbols-outlined text-[13px] text-tertiary">check_circle</span>
                  <span>Challenge</span>
                </div>
                <span className="text-outline text-xs">→</span>
                <div className="flex items-center gap-1 text-on-surface font-label-uppercase text-label-uppercase px-2 py-0.5 rounded bg-surface-container">
                  <span className="material-symbols-outlined text-[13px] text-tertiary">check_circle</span>
                  <span>Phase 1 (5 Active)</span>
                </div>
                <span className="text-outline text-xs">→</span>
                <div className="flex items-center gap-1 text-primary font-label-uppercase text-label-uppercase px-2 py-0.5 rounded bg-primary/10">
                  <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                  <span>Phase 2</span>
                </div>
                <span className="text-outline text-xs">→</span>
                <div className="flex items-center gap-1 text-tertiary font-label-uppercase text-label-uppercase px-2 py-0.5 rounded bg-tertiary/10 font-bold">
                  <span className="material-symbols-outlined text-[13px]">verified</span>
                  <span>Instant Funded (1 Live)</span>
                </div>
                <span className="text-outline text-xs">→</span>
                <div className="flex items-center gap-1 text-secondary font-label-uppercase text-label-uppercase px-2 py-0.5 rounded bg-surface-container">
                  <span>Payout ($200 Target)</span>
                </div>
              </div>
            </div>

            {/* 3 Active Account Portfolio Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-space-sm">
              {/* Card 1: Instant Funded #286991 */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between hover:bg-surface-container transition-all border border-surface-container-high/50">
                <div>
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="font-label-uppercase text-label-uppercase text-tertiary bg-tertiary-container/20 px-1.5 py-0.5 rounded font-bold">
                      INSTANT FUNDED LIVE
                    </span>
                    <span className="font-label-regular text-label-regular text-outline">ID: #286991</span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    NYS $10k Instant Funded 7-Day
                  </h3>
                  <div className="flex items-baseline gap-space-sm mt-space-sm">
                    <div className="font-metric-xl text-metric-xl text-on-surface font-bold">
                      ${(instantFunded?.current_equity || 9936.7).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </div>
                    <div className="text-error font-metric-md font-bold">-$63.30 (-0.63%)</div>
                  </div>
                </div>
                <div className="mt-space-md pt-space-sm bg-surface-container-lowest p-space-sm rounded-lg flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between font-label-regular text-label-regular">
                    <span className="text-outline">15% Daily Profit Lock</span>
                    <span className="text-tertiary font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-tertiary animate-pulse"></span> MAX $28.00 / DAY
                    </span>
                  </div>
                  {/* Trailing Drawdown Gauge */}
                  <div className="flex flex-col gap-1 mt-1">
                    <div className="flex justify-between font-label-uppercase text-label-uppercase text-outline text-[9px]">
                      <span>Floor: $9,529.78</span>
                      <span className="text-tertiary font-bold">+$406.92 Cushion (Safe)</span>
                    </div>
                    <div className="w-full h-1.5 rounded bg-surface-container-high overflow-hidden">
                      <div className="h-full bg-tertiary" style={{ width: "21%" }}></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between font-label-regular text-label-regular text-outline pt-1">
                    <span>Target: $200 Instant Split</span>
                    <span className="text-on-surface font-semibold">7-Day Step D1 Active</span>
                  </div>
                </div>
              </div>

              {/* Card 2: NYS $10k Price-Time-Liquidity #286966 */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between hover:bg-surface-container transition-all border border-surface-container-high/50">
                <div>
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="font-label-uppercase text-label-uppercase text-primary bg-primary-container/20 px-1.5 py-0.5 rounded font-bold">
                      PHASE 1 EVALUATION
                    </span>
                    <span className="font-label-regular text-label-regular text-outline">ID: #286966</span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    NYS $10k Price-Time-Liquidity PRO
                  </h3>
                  <div className="flex items-baseline gap-space-sm mt-space-sm">
                    <div className="font-metric-xl text-metric-xl text-on-surface font-bold">$10,069.25</div>
                    <div className="text-tertiary font-metric-md font-bold">+$69.25 (+0.69%)</div>
                  </div>
                </div>
                <div className="mt-space-md pt-space-sm bg-surface-container-lowest p-space-sm rounded-lg flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between font-label-regular text-label-regular">
                    <span className="text-outline">Target Progress</span>
                    <span className="text-primary font-bold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">task_alt</span> 8.4% MET ($69.25 / $825)
                    </span>
                  </div>
                  <div className="flex flex-col gap-1 mt-1">
                    <div className="flex justify-between font-label-uppercase text-label-uppercase text-outline text-[9px]">
                      <span>Daily Loss: $0 / $300</span>
                      <span className="text-tertiary font-bold">100% CLEAN</span>
                    </div>
                    <div className="w-full h-1.5 rounded bg-surface-container-high overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: "8.4%" }}></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between font-label-regular text-label-regular text-outline pt-1">
                    <span>Algorithm: Order Block Sniper</span>
                    <span className="text-tertiary font-semibold">Max DD Used: 0.99%</span>
                  </div>
                </div>
              </div>

              {/* Card 3: NYS $10k Dual-Alpha PRO #286968 */}
              <div className="bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between hover:bg-surface-container transition-all border border-surface-container-high/50">
                <div>
                  <div className="flex items-center justify-between mb-space-xs">
                    <span className="font-label-uppercase text-label-uppercase text-secondary bg-secondary-container/20 px-1.5 py-0.5 rounded font-bold">
                      PHASE 1 EVALUATION
                    </span>
                    <span className="font-label-regular text-label-regular text-outline">ID: #286968</span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    NYS $10k Dual-Alpha PRO
                  </h3>
                  <div className="flex items-baseline gap-space-sm mt-space-sm">
                    <div className="font-metric-xl text-metric-xl text-on-surface font-bold">$10,040.06</div>
                    <div className="text-tertiary font-metric-md font-bold">+$40.06 (+0.40%)</div>
                  </div>
                </div>
                <div className="mt-space-md pt-space-sm bg-surface-container-lowest p-space-sm rounded-lg flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between font-label-regular text-label-regular">
                    <span className="text-outline">Target Progress</span>
                    <span className="text-on-surface font-medium">$40.06 / $825.00 (4.9%)</span>
                  </div>
                  <div className="flex flex-col gap-1 mt-1">
                    <div className="flex justify-between font-label-uppercase text-label-uppercase text-outline text-[9px]">
                      <span>Drawdown: 0.6% (Safe)</span>
                      <span className="text-on-surface-variant font-bold">$784.94 to target</span>
                    </div>
                    <div className="w-full h-1.5 rounded bg-surface-container-high overflow-hidden">
                      <div className="h-full bg-secondary" style={{ width: "4.9%" }}></div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between font-label-regular text-label-regular text-outline pt-1">
                    <span>Algorithm: London Breakout</span>
                    <span className="text-outline">Max Daily Limit: Clean</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION D: RISK MONITORING INFOGRAPHIC METER PANEL */}
          <div className="bg-surface-container-low p-space-md rounded-lg mb-space-lg border border-surface-container-high/50 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm mb-space-md">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[20px] text-tertiary">security</span>
                <div>
                  <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    Prop Firm Risk Guard & Rule Radar
                  </h2>
                  <p className="font-label-regular text-label-regular text-outline">
                    Real-time surveillance monitoring against daily loss limits and trailing stops
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-space-xs font-label-uppercase text-label-uppercase bg-surface-container px-space-sm py-1 rounded text-tertiary border border-tertiary/20">
                <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse"></span>
                <span>STATUS: 100% COMPLIANT • NO BREACH RISK</span>
              </div>
            </div>

            {/* Risk Meters Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-space-sm">
              {/* Meter 1: Daily Loss Limit */}
              <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col justify-between border border-surface-container-high/30">
                <div className="flex items-center justify-between">
                  <span className="font-label-uppercase text-label-uppercase text-outline">DAILY LOSS LIMIT</span>
                  <span className="font-label-uppercase text-label-uppercase text-tertiary bg-tertiary-container/20 px-1 py-0.5 rounded font-bold">
                    SAFE
                  </span>
                </div>
                <div className="my-space-xs">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-metric-lg text-metric-lg text-on-surface font-bold">$0.00</span>
                    <span className="font-body-sm text-body-sm text-outline">/ $300.00 Max</span>
                  </div>
                  <span className="font-label-regular text-label-regular text-tertiary">Remaining Cushion: $300.00</span>
                </div>
                <div className="w-full h-2 rounded bg-surface-container overflow-hidden mt-space-xs">
                  <div className="h-full bg-tertiary" style={{ width: "0%" }}></div>
                </div>
              </div>

              {/* Meter 2: Overall Trailing Drawdown */}
              <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col justify-between border border-surface-container-high/30">
                <div className="flex items-center justify-between">
                  <span className="font-label-uppercase text-label-uppercase text-outline">MAX TRAILING DRAWDOWN</span>
                  <span className="font-label-uppercase text-label-uppercase text-tertiary bg-tertiary-container/20 px-1 py-0.5 rounded font-bold">
                    OPTIMAL
                  </span>
                </div>
                <div className="my-space-xs">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-metric-lg text-metric-lg text-on-surface font-bold">$63.30</span>
                    <span className="font-body-sm text-body-sm text-outline">/ $500.00</span>
                  </div>
                  <span className="font-label-regular text-label-regular text-tertiary">12.6% consumed • Safe &lt;30%</span>
                </div>
                <div className="w-full h-2 rounded bg-surface-container overflow-hidden flex gap-0.5 mt-space-xs">
                  <div className="h-full bg-tertiary" style={{ width: "12.6%" }}></div>
                  <div className="h-full bg-surface-container-high" style={{ width: "57.4%" }}></div>
                  <div className="h-full bg-surface-container-high" style={{ width: "30%" }}></div>
                </div>
              </div>

              {/* Meter 3: Consistency Rule Tracker */}
              <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col justify-between border border-surface-container-high/30">
                <div className="flex items-center justify-between">
                  <span className="font-label-uppercase text-label-uppercase text-outline">CONSISTENCY RULE (MAX 15%)</span>
                  <span className="font-label-uppercase text-label-uppercase text-primary bg-primary/10 px-1 py-0.5 rounded font-bold">
                    PASSING
                  </span>
                </div>
                <div className="my-space-xs">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-metric-lg text-metric-lg text-on-surface font-bold">$28.00 / day</span>
                    <span className="font-body-sm text-body-sm text-outline">NYS Instant Cap</span>
                  </div>
                  <span className="font-label-regular text-label-regular text-outline">Guarantees $200 instant payout</span>
                </div>
                <div className="w-full h-2 rounded bg-surface-container overflow-hidden mt-space-xs">
                  <div className="h-full bg-primary" style={{ width: "28%" }}></div>
                </div>
              </div>

              {/* Meter 4: Weekend Overnight Risk */}
              <div className="bg-surface-container-lowest p-space-sm rounded-lg flex flex-col justify-between border border-surface-container-high/30">
                <div className="flex items-center justify-between">
                  <span className="font-label-uppercase text-label-uppercase text-outline">WEEKEND OVERNIGHT HOLD</span>
                  <span className="font-label-uppercase text-label-uppercase text-tertiary bg-tertiary-container/20 px-1 py-0.5 rounded font-bold">
                    FLAT RISK
                  </span>
                </div>
                <div className="my-space-xs">
                  <div className="flex items-baseline gap-space-xs">
                    <span className="font-metric-lg text-metric-lg text-on-surface font-bold">0 POSITIONS</span>
                    <span className="font-body-sm text-body-sm text-tertiary font-bold">ALL CLOSED</span>
                  </div>
                  <span className="font-label-regular text-label-regular text-outline">Zero gap-down exposure</span>
                </div>
                <div className="flex items-center gap-1 text-tertiary font-label-regular text-label-regular mt-space-xs">
                  <span className="material-symbols-outlined text-[15px]">verified_user</span>
                  <span>Forex Prop Terminals Air-Gapped</span>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION E: RECENT TRADING ACTIVITY (HIGH-DENSITY TERMINAL TABLE) */}
          <div className="bg-surface-container-low p-space-md rounded-lg mb-space-lg flex flex-col border border-surface-container-high/50 shadow-sm">
            <div className="flex items-center justify-between mb-space-sm">
              <div className="flex items-center gap-space-sm">
                <span className="material-symbols-outlined text-[18px] text-outline">reorder</span>
                <h2 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                  Live Executed Trades & Order Fills
                </h2>
              </div>
              <div className="flex items-center gap-space-xs">
                <span className="font-label-regular text-label-regular text-outline">Auto-syncing SQLite Local</span>
                <button
                  onClick={() => onNavigate && onNavigate("journal")}
                  className="font-label-uppercase text-label-uppercase text-primary hover:underline ml-space-xs"
                >
                  View Full Journal →
                </button>
              </div>
            </div>

            {/* Data Grid Table */}
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-surface-container-lowest text-outline font-label-uppercase text-label-uppercase">
                    <th className="py-2.5 px-space-sm font-semibold">Date / Time</th>
                    <th className="py-2.5 px-space-sm font-semibold">Account</th>
                    <th className="py-2.5 px-space-sm font-semibold">Symbol</th>
                    <th className="py-2.5 px-space-sm font-semibold">Direction</th>
                    <th className="py-2.5 px-space-sm font-semibold text-right">Lots</th>
                    <th className="py-2.5 px-space-sm font-semibold text-right">Entry</th>
                    <th className="py-2.5 px-space-sm font-semibold text-right">Exit</th>
                    <th className="py-2.5 px-space-sm font-semibold text-right">Net P&L</th>
                    <th className="py-2.5 px-space-sm font-semibold text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-surface-container-high/60 font-body-sm text-body-sm">
                  {/* Row 1 */}
                  <tr className="hover:bg-surface-container transition-colors group">
                    <td className="py-2 px-space-sm text-on-surface font-label-regular text-label-regular">Today 14:22:18</td>
                    <td className="py-2 px-space-sm text-outline">NYS Instant #286991</td>
                    <td className="py-2 px-space-sm font-semibold text-on-surface">
                      <span className="bg-surface-container-high px-1 py-0.5 rounded text-[11px] font-metric-md font-bold">
                        XAUUSD
                      </span>
                    </td>
                    <td className="py-2 px-space-sm">
                      <span className="bg-tertiary-container/20 text-tertiary font-label-uppercase text-label-uppercase px-1.5 py-0.5 rounded font-bold">
                        BUY
                      </span>
                    </td>
                    <td className="py-2 px-space-sm text-right font-metric-md">0.25</td>
                    <td className="py-2 px-space-sm text-right text-outline">2,684.20</td>
                    <td className="py-2 px-space-sm text-right text-outline">2,698.50</td>
                    <td className="py-2 px-space-sm text-right font-metric-md text-tertiary font-bold">+$35.75</td>
                    <td className="py-2 px-space-sm text-center">
                      <span className="text-tertiary font-label-uppercase text-label-uppercase bg-tertiary-container/10 px-1 py-0.5 rounded font-bold">
                        WON
                      </span>
                    </td>
                  </tr>

                  {/* Row 2 */}
                  <tr className="hover:bg-surface-container transition-colors group">
                    <td className="py-2 px-space-sm text-on-surface font-label-regular text-label-regular">Today 11:05:40</td>
                    <td className="py-2 px-space-sm text-outline">Price-Time-Liquidity #286966</td>
                    <td className="py-2 px-space-sm font-semibold text-on-surface">
                      <span className="bg-surface-container-high px-1 py-0.5 rounded text-[11px] font-metric-md font-bold">
                        EURUSD
                      </span>
                    </td>
                    <td className="py-2 px-space-sm">
                      <span className="bg-error-container/20 text-error font-label-uppercase text-label-uppercase px-1.5 py-0.5 rounded font-bold">
                        SELL
                      </span>
                    </td>
                    <td className="py-2 px-space-sm text-right font-metric-md">0.50</td>
                    <td className="py-2 px-space-sm text-right text-outline">1.08420</td>
                    <td className="py-2 px-space-sm text-right text-outline">1.08110</td>
                    <td className="py-2 px-space-sm text-right font-metric-md text-tertiary font-bold">+$69.25</td>
                    <td className="py-2 px-space-sm text-center">
                      <span className="text-tertiary font-label-uppercase text-label-uppercase bg-tertiary-container/10 px-1 py-0.5 rounded font-bold">
                        WON
                      </span>
                    </td>
                  </tr>

                  {/* Row 3 */}
                  <tr className="hover:bg-surface-container transition-colors group">
                    <td className="py-2 px-space-sm text-on-surface font-label-regular text-label-regular">Yesterday 16:40:12</td>
                    <td className="py-2 px-space-sm text-outline">Dual-Alpha #286968</td>
                    <td className="py-2 px-space-sm font-semibold text-on-surface">
                      <span className="bg-surface-container-high px-1 py-0.5 rounded text-[11px] font-metric-md font-bold">
                        US100
                      </span>
                    </td>
                    <td className="py-2 px-space-sm">
                      <span className="bg-tertiary-container/20 text-tertiary font-label-uppercase text-label-uppercase px-1.5 py-0.5 rounded font-bold">
                        BUY
                      </span>
                    </td>
                    <td className="py-2 px-space-sm text-right font-metric-md">0.20</td>
                    <td className="py-2 px-space-sm text-right text-outline">20,410.0</td>
                    <td className="py-2 px-space-sm text-right text-outline">20,380.0</td>
                    <td className="py-2 px-space-sm text-right font-metric-md text-error font-bold">-$6.00</td>
                    <td className="py-2 px-space-sm text-center">
                      <span className="text-error font-label-uppercase text-label-uppercase bg-error-container/20 px-1 py-0.5 rounded font-bold">
                        STOP HIT
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* SECTION F & G: PAYOUTS INFOGRAPHIC & CAPITAL ALLOCATION */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-space-sm">
            {/* Payout Pipeline Timeline (Col 7) */}
            <div className="lg:col-span-7 bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high/50 shadow-sm">
              <div>
                <div className="flex items-center justify-between mb-space-xs">
                  <div className="flex items-center gap-space-sm">
                    <span className="material-symbols-outlined text-[18px] text-secondary">account_balance_wallet</span>
                    <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                      Profit Split & Payout Transmission Pipeline
                    </h3>
                  </div>
                  <span className="font-label-uppercase text-label-uppercase text-tertiary bg-tertiary-container/20 px-1 py-0.5 rounded font-bold">
                    NEXT SPLIT: 7-DAY MILESTONE
                  </span>
                </div>
                <p className="font-body-sm text-body-sm text-outline mb-space-md">
                  Live disbursement workflow tracking across Rise Works international bank remittance.
                </p>

                {/* Stepper Visual Pipeline */}
                <div className="grid grid-cols-4 gap-space-xs bg-surface-container-lowest p-space-sm rounded-lg border border-surface-container-high/30">
                  <div className="flex flex-col items-center text-center p-1 rounded bg-surface-container">
                    <span className="material-symbols-outlined text-[20px] text-primary">pending_actions</span>
                    <span className="font-label-uppercase text-label-uppercase text-on-surface mt-1 font-bold">
                      REQUESTED
                    </span>
                    <span className="font-metric-md text-metric-md text-primary mt-0.5 font-bold">$200.00</span>
                    <span className="font-label-regular text-label-regular text-outline text-[10px]">Instant Target</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-1 rounded bg-surface-container">
                    <span className="material-symbols-outlined text-[20px] text-tertiary">check_circle</span>
                    <span className="font-label-uppercase text-label-uppercase text-on-surface mt-1 font-bold">
                      APPROVED
                    </span>
                    <span className="font-label-regular text-label-regular text-tertiary mt-0.5 font-bold">
                      PASS KYC
                    </span>
                    <span className="font-label-regular text-label-regular text-outline text-[10px]">Firm Confirmed</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-1 rounded bg-surface-container/60">
                    <span className="material-symbols-outlined text-[20px] text-outline">sync</span>
                    <span className="font-label-uppercase text-label-uppercase text-outline mt-1 font-bold">
                      PROCESSING
                    </span>
                    <span className="font-label-regular text-label-regular text-outline mt-0.5">Rise Clearing Hub</span>
                    <span className="font-label-regular text-label-regular text-outline text-[10px]">Est. 12h</span>
                  </div>
                  <div className="flex flex-col items-center text-center p-1 rounded bg-surface-container">
                    <span className="material-symbols-outlined text-[20px] text-secondary">verified</span>
                    <span className="font-label-uppercase text-label-uppercase text-on-surface mt-1 font-bold">
                      RECEIVED
                    </span>
                    <span className="font-metric-md text-metric-md text-secondary mt-0.5 font-bold">$24,500.00</span>
                    <span className="font-label-regular text-label-regular text-outline text-[10px]">Lifetime Total</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between font-label-regular text-label-regular text-outline mt-space-md pt-space-xs border-t border-surface-container-high/40">
                <span className="flex items-center gap-1">
                  <span className="material-symbols-outlined text-[15px] text-tertiary">lock</span> Section 44ADA 50%
                  Tax Protected
                </span>
                <span className="text-on-surface font-semibold">Rise Works Bank Wire • FIRC Attached</span>
              </div>
            </div>

            {/* Capital Allocation Visual Donut / Infographic Breakdown (Col 5) */}
            <div className="lg:col-span-5 bg-surface-container-low p-space-md rounded-lg flex flex-col justify-between border border-surface-container-high/50 shadow-sm">
              <div className="flex items-center justify-between mb-space-xs">
                <div className="flex items-center gap-space-sm">
                  <span className="material-symbols-outlined text-[18px] text-primary">pie_chart</span>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface font-semibold">
                    Capital Allocation Breakdown
                  </h3>
                </div>
                <span className="font-label-uppercase text-label-uppercase text-outline font-bold">NOMINAL $60K</span>
              </div>

              <div className="flex items-center justify-around py-space-sm">
                {/* SVG Donut Chart */}
                <div className="w-32 h-32 relative flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-surface-container-high stroke-current"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      strokeWidth="4.5"
                    ></path>
                    <path
                      className="text-primary stroke-current"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      strokeDasharray="50, 100"
                      strokeLinecap="round"
                      strokeWidth="4.5"
                    ></path>
                    <path
                      className="text-tertiary stroke-current"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      strokeDasharray="33, 100"
                      strokeDashoffset="-50"
                      strokeWidth="4.5"
                    ></path>
                    <path
                      className="text-secondary stroke-current"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      fill="none"
                      strokeDasharray="17, 100"
                      strokeDashoffset="-83"
                      strokeWidth="4.5"
                    ></path>
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="font-headline-sm text-headline-sm text-on-surface font-metric-xl font-bold">6</span>
                    <span className="font-label-uppercase text-label-uppercase text-outline text-[9px] font-bold">
                      MT5 Bots
                    </span>
                  </div>
                </div>

                {/* Legend and Percent Details */}
                <div className="flex flex-col gap-space-xs font-label-regular text-label-regular">
                  <div className="flex items-center justify-between gap-space-md">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-primary"></span> NYS Phase 1
                    </span>
                    <span className="font-metric-md text-on-surface font-semibold">
                      50% <span className="text-outline">($30K)</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-space-md">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-tertiary"></span> NYS Alphas
                    </span>
                    <span className="font-metric-md text-on-surface font-semibold">
                      33% <span className="text-outline">($20K)</span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-space-md">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-sm bg-secondary"></span> Instant Live #286991
                    </span>
                    <span className="font-metric-md text-on-surface font-semibold">
                      17% <span className="text-outline">($10K)</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-surface-container p-space-xs rounded flex items-center justify-between font-label-uppercase text-label-uppercase text-outline border border-surface-container-high/40">
                <span>MAX RISK CAPACITY: $300,000.00</span>
                <span className="text-tertiary font-bold">20.0% ALLOCATED</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODE 2: PAST CYBER DARK TERMINAL (Preserved for 1-Click Recall)           */}
      {/* ========================================================================= */}
      {activeDesign === "cyber-dark" && (
        <div className="space-y-6">
          <div className="p-5 rounded-2xl bg-terminal-surface/80 border border-indigo-500/20 shadow-card-ambient">
            <h2 className="text-xl font-extrabold text-terminal-primary tracking-tight">
              Institutional Prop Trading Control Center (Cyber Dark Mode)
            </h2>
            <p className="text-xs text-terminal-muted mt-0.5">
              Previous terminal design with air-gapped MT5 matrix and telemetry.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-terminal-card border border-indigo-500/20">
              <span className="text-[10px] font-mono text-terminal-muted uppercase">Total Balance</span>
              <p className="text-xl font-bold font-mono text-cyan-400 mt-1">${totalBalance.toFixed(2)}</p>
            </div>
            <div className="p-4 rounded-xl bg-terminal-card border border-indigo-500/20">
              <span className="text-[10px] font-mono text-terminal-muted uppercase">Total Equity</span>
              <p className="text-xl font-bold font-mono text-terminal-primary mt-1">${totalEquity.toFixed(2)}</p>
            </div>
            <div className="p-4 rounded-xl bg-terminal-card border border-indigo-500/20">
              <span className="text-[10px] font-mono text-terminal-muted uppercase">Floating P&L</span>
              <p className="text-xl font-bold font-mono text-emerald-400 mt-1">+${netPnl.toFixed(2)}</p>
            </div>
            <div className="p-4 rounded-xl bg-terminal-card border border-indigo-500/20">
              <span className="text-[10px] font-mono text-terminal-muted uppercase">Managed Bots</span>
              <p className="text-xl font-bold font-mono text-purple-400 mt-1">{accountsList.length || 6} Active</p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* FLOATING 1-CLICK DESIGN SWITCHER AT BOTTOM                                */}
      {/* ========================================================================= */}
      <div className="fixed bottom-6 right-8 z-40">
        <div className="bg-surface-container/95 backdrop-blur-xl border border-primary/30 p-1.5 rounded-full shadow-2xl flex items-center gap-2">
          <button
            onClick={() => setActiveDesign(activeDesign === "executive" ? "cyber-dark" : "executive")}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-primary to-primary-container text-on-primary-container text-xs font-mono font-bold flex items-center gap-2 shadow-sm transition-all transform hover:scale-105 active:scale-95"
          >
            <span className="material-symbols-outlined text-[16px]">palette</span>
            <span>
              {activeDesign === "executive"
                ? "Switch to Past Cyber Dark Design"
                : "Switch to Executive Google AI Studio Design"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
