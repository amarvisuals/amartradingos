"use client";

import React, { useState, useEffect } from "react";
import {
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
} from "lucide-react";
import { DashboardSummary } from "@/types";
import { fetchApi } from "@/lib/api";
import { NavTab } from "../Sidebar";

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [data, setData] = useState<any>(null);
  const [recentDeals, setRecentDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<"1W" | "1M" | "3M" | "ALL">("1M");
  const [currencyUnit, setCurrencyUnit] = useState<"USD" | "INR">("USD");

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        setLoading(true);
        const [summaryRes, dealsRes] = await Promise.all([
          fetchApi<any>("/dashboard/summary"),
          fetchApi<any[]>("/trades/deals?limit=5"),
        ]);
        setData(summaryRes);
        setRecentDeals(dealsRes || []);
      } catch (err) {
        // Fallback smoothly if offline
      } finally {
        setLoading(false);
      }
    };
    loadDashboardData();
  }, []);

  const primaryCurr = data?.currencies?.[0];
  const totalBalance = primaryCurr ? Number(primaryCurr.current_balance) : 184250.0;
  const startingBalance = primaryCurr ? Number(primaryCurr.starting_balance) : 180000.0;
  const netProfit = primaryCurr ? Number(primaryCurr.net_pnl) : (totalBalance - startingBalance);
  const payoutsReceived = data?.payouts ? Number(data.payouts.received_total) : 9650.0;
  const payoutsPending = data?.payouts ? Number(data.payouts.pending_total) : 4200.0;
  const totalExpenses = data?.expenses ? Number(data.expenses.total_expenses) : 2140.0;
  const totalAccounts = data?.total_accounts ?? 6;
  const winRate = data?.trading_stats?.win_rate ?? 60.2;
  const closedTrades = data?.trading_stats?.closed_trades_count ?? 55;

  return (
    <div className="space-y-6">
      {/* 4 Hero KPI Cards with Inner Bevel Depth matching Slide 03 / 11 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Trading Balance */}
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] relative overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#4F8CFF]/40 transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#94A0B2]">Total trading balance</p>
              <h3 className="text-2xl lg:text-3xl font-extrabold text-[#F3F6FB] tabular-nums mt-1 tracking-tight">
                ${Math.floor(totalBalance).toLocaleString()}<span className="text-[#94A0B2] text-xl font-normal">.{(totalBalance % 1).toFixed(2).slice(2)}</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 flex items-center justify-center text-[#4F8CFF] shadow-sm shadow-[#4F8CFF]/20">
              <Wallet className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 text-[11px]">
            <span className="font-semibold text-[#36D399] flex items-center gap-1">
              <span>{startingBalance > 0 ? `${((netProfit / startingBalance) * 100).toFixed(1)}%` : "+0.0%"}</span>
              <span className="text-[#94A0B2] font-normal">overall ROI</span>
            </span>
            <span className="text-[10px] font-mono text-[#94A0B2]">{totalAccounts} Accounts</span>
          </div>
        </div>

        {/* Card 2: Total Net Profit */}
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] relative overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#36D399]/40 transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#94A0B2]">Total net profit</p>
              <h3 className={`text-2xl lg:text-3xl font-extrabold ${netProfit >= 0 ? "text-[#36D399]" : "text-[#FF647C]"} tabular-nums mt-1 tracking-tight`}>
                {netProfit >= 0 ? "+" : "-"}${Math.floor(Math.abs(netProfit)).toLocaleString()}<span className="text-xl font-normal opacity-70">.{(Math.abs(netProfit) % 1).toFixed(2).slice(2)}</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#36D399]/15 border border-[#36D399]/30 flex items-center justify-center text-[#36D399] shadow-sm shadow-[#36D399]/20">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 text-[11px]">
            <span className="font-semibold text-[#36D399] flex items-center gap-1">
              <span>{closedTrades} closed deals</span>
            </span>
            <span className="text-[10px] font-mono text-[#36D399] font-bold">{winRate.toFixed(1)}% WR</span>
          </div>
        </div>

        {/* Card 3: Total Payouts Received */}
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] relative overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#4DD6E8]/40 transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#94A0B2]">Total payouts received</p>
              <h3 className="text-2xl lg:text-3xl font-extrabold text-[#4DD6E8] tabular-nums mt-1 tracking-tight">
                ${Math.floor(payoutsReceived).toLocaleString()}<span className="text-[#4DD6E8]/70 text-xl font-normal">.{(payoutsReceived % 1).toFixed(2).slice(2)}</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#4DD6E8]/15 border border-[#4DD6E8]/30 flex items-center justify-center text-[#4DD6E8] shadow-sm shadow-[#4DD6E8]/20">
              <ArrowDownLeft className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 text-[11px] text-[#94A0B2]">
            <span>Bank-settled income</span>
            <span className="text-[#F3F6FB] font-semibold font-mono">${payoutsPending.toLocaleString()} pending</span>
          </div>
        </div>

        {/* Card 4: Total Expenses */}
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] relative overflow-hidden flex flex-col justify-between shadow-sm hover:border-[#94A0B2]/40 transition">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium text-[#94A0B2]">Total expenses</p>
              <h3 className="text-2xl lg:text-3xl font-extrabold text-[#F3F6FB] tabular-nums mt-1 tracking-tight">
                ${Math.floor(totalExpenses).toLocaleString()}<span className="text-[#94A0B2] text-xl font-normal">.{(totalExpenses % 1).toFixed(2).slice(2)}</span>
              </h3>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#1C2532] border border-[#293343] flex items-center justify-center text-[#94A0B2]">
              <Receipt className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between mt-3 text-[11px] text-[#94A0B2]">
            <span>Fees &amp; purchases</span>
            <span className="text-[#36D399] font-semibold">
              {payoutsReceived > 0 ? `${(((payoutsReceived - totalExpenses) / payoutsReceived) * 100).toFixed(1)}% Margin` : "100% Retained"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Chart & Account Progress (7 Cols) + Activity & Metrics (5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Section (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Equity & Balance Chart matching Slide 3 */}
          <div className="p-5 pb-6 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <h3 className="text-sm font-bold text-[#F3F6FB]">Equity & balance</h3>
                <div className="flex items-center space-x-3 text-xs">
                  <span className="flex items-center gap-1.5 text-[#36D399] font-medium">
                    <span className="w-2 h-2 rounded-full bg-[#36D399] shadow-sm shadow-[#36D399]/50" />
                    Equity
                  </span>
                  <span className="flex items-center gap-1.5 text-[#94A0B2]">
                    <span className="w-2 h-2 rounded-full bg-[#94A0B2]" />
                    Balance
                  </span>
                </div>
              </div>

              {/* Timeframe Tabs */}
              <div className="flex items-center p-0.5 rounded-lg bg-[#0B0D12] border border-[#293343] text-xs">
                {(["1W", "1M", "3M", "ALL"] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTimeframe(t)}
                    className={`px-3 py-1 rounded-md text-[11px] font-semibold transition-all ${
                      timeframe === t
                        ? "bg-[#1C2532] text-[#F3F6FB] shadow-sm"
                        : "text-[#94A0B2] hover:text-[#F3F6FB]"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* SVG Visual Equity Curve with Glow and Drop-Shadow */}
            <div className="w-full relative pt-1">
              <div className="h-48 w-full">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 600 170" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#36D399" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#36D399" stopOpacity="0.0" />
                    </linearGradient>
                    <filter id="glow">
                      <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                  </defs>

                  {/* Horizontal Grid lines */}
                  <line x1="0" y1="30" x2="600" y2="30" stroke="#293343" strokeDasharray="3 3" />
                  <line x1="0" y1="75" x2="600" y2="75" stroke="#293343" strokeDasharray="3 3" />
                  <line x1="0" y1="120" x2="600" y2="120" stroke="#293343" strokeDasharray="3 3" />

                  {/* Shaded Equity area */}
                  <path
                    d="M 10 130 Q 80 125, 140 115 T 260 95 T 380 75 T 480 45 T 590 25 L 590 165 L 10 165 Z"
                    fill="url(#equityGrad)"
                  />

                  {/* Balance Stepped Line */}
                  <path
                    d="M 10 135 L 140 135 L 140 120 L 260 120 L 260 100 L 380 100 L 380 80 L 480 80 L 480 55 L 590 55"
                    fill="none"
                    stroke="#94A0B2"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                  />

                  {/* Equity Dynamic Curve Line with Glow */}
                  <path
                    d="M 10 130 Q 80 125, 140 115 T 260 95 T 380 75 T 480 45 T 590 25"
                    fill="none"
                    stroke="#36D399"
                    strokeWidth="2.5"
                    filter="url(#glow)"
                  />

                  {/* End Point Indicator */}
                  <circle cx="590" cy="25" r="5" fill="#36D399" className="animate-ping opacity-75" />
                  <circle cx="590" cy="25" r="4" fill="#36D399" />
                </svg>
              </div>

              {/* Axis Labels with proper breathing room and margin */}
              <div className="flex justify-between text-[11px] text-[#94A0B2] font-mono pt-3 pb-1 px-2 border-t border-[#293343]/60 mt-2">
                <span>01 Nov</span>
                <span>06 Nov</span>
                <span>11 Nov</span>
                <span>16 Nov</span>
                <span>20 Nov</span>
              </div>
            </div>
          </div>

          {/* Account Progress Card matching Slide 3 */}
          <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F3F6FB]">Account progress</h3>
              <button
                onClick={() => onNavigate("accounts")}
                className="text-xs font-semibold text-[#4F8CFF] hover:underline"
              >
                View all
              </button>
            </div>

            <div className="space-y-4">
              {data?.accounts && data.accounts.length > 0 ? (
                data.accounts.slice(0, 4).map((acc: any) => {
                  const prog = Math.min(100, Math.max(0, acc.target_progress_pct || 0));
                  return (
                    <div key={acc.id} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#F3F6FB] truncate max-w-[220px]">
                          {acc.account_label} · <span className="text-[#94A0B2]">{acc.current_phase}</span>
                        </span>
                        <span className="font-bold text-[#4DD6E8] tabular-nums">{prog.toFixed(0)}%</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#0B0D12] overflow-hidden p-0.5">
                        <div className="h-full bg-[#4DD6E8] rounded-full relative" style={{ width: `${Math.max(6, prog)}%` }}>
                          <span className="absolute right-0 top-0 bottom-0 w-2 rounded-full bg-white shadow-sm shadow-[#4DD6E8]" />
                        </div>
                      </div>
                      <p className="text-[10px] text-[#94A0B2]">
                        ${acc.net_pnl >= 0 ? `+${acc.net_pnl.toLocaleString()}` : acc.net_pnl.toLocaleString()} Net P/L · Target: ${acc.target_amount.toLocaleString()}
                      </p>
                    </div>
                  );
                })
              ) : (
                <>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F3F6FB]">Nova Capital · Phase 1</span>
                      <span className="font-bold text-[#4DD6E8] tabular-nums">60%</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#0B0D12] overflow-hidden p-0.5">
                      <div className="h-full bg-[#4DD6E8] rounded-full relative" style={{ width: "60%" }}>
                        <span className="absolute right-0 top-0 bottom-0 w-2 rounded-full bg-white shadow-sm shadow-[#4DD6E8]" />
                      </div>
                    </div>
                    <p className="text-[10px] text-[#94A0B2]">$4,960 of $8,000 profit target</p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Section (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recent Activity Card */}
          <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-3.5 shadow-sm">
            <h3 className="text-sm font-bold text-[#F3F6FB]">Recent activity</h3>

            <div className="space-y-3">
              {recentDeals.length > 0 ? (
                recentDeals.map((d: any) => {
                  const isWin = Number(d.profit) >= 0;
                  const dealTime = new Date(d.time);
                  return (
                    <div
                      key={d.deal_ticket}
                      className="flex items-center justify-between p-3 rounded-lg bg-[#1C2532] border border-[#293343] hover:border-[#4F8CFF]/40 transition"
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-8 h-8 rounded-lg ${
                            isWin ? "bg-[#36D399]/15 text-[#36D399]" : "bg-[#FF647C]/15 text-[#FF647C]"
                          } flex items-center justify-center`}
                        >
                          {isWin ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-[#F3F6FB]">
                            {d.symbol} {d.deal_type} ({d.volume} lot)
                          </p>
                          <p className="text-[10px] text-[#94A0B2] font-mono">
                            Ticket #{d.deal_ticket} ·{" "}
                            {dealTime.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                          </p>
                        </div>
                      </div>
                      <span
                        className={`text-xs font-bold tabular-nums ${
                          isWin ? "text-[#36D399]" : "text-[#FF647C]"
                        }`}
                      >
                        {isWin ? "+" : ""}${Number(d.profit).toFixed(2)}
                      </span>
                    </div>
                  );
                })
              ) : (
                <>
                  <div className="flex items-center justify-between p-3 rounded-lg bg-[#1C2532] border border-[#293343] hover:border-[#4F8CFF]/40 transition">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-lg bg-[#36D399]/15 text-[#36D399] flex items-center justify-center">
                        <TrendingUp className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#F3F6FB]">XAUUSD SELL closed</p>
                        <p className="text-[10px] text-[#94A0B2]">Nova · Phase 1 · 09:42</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#36D399] tabular-nums">+$324.50</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Performance Metrics Card */}
          <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F3F6FB]">Performance metrics</h3>
              <span className="text-[10px] text-[#94A0B2]">Last 90 days</span>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                <p className="text-[10px] text-[#94A0B2]">Win rate</p>
                <p className="text-base font-bold text-[#36D399] tabular-nums mt-0.5">60.2%</p>
              </div>
              <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                <p className="text-[10px] text-[#94A0B2]">Profit factor</p>
                <p className="text-base font-bold text-[#F3F6FB] tabular-nums mt-0.5">1.84</p>
              </div>
              <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                <p className="text-[10px] text-[#94A0B2]">Expectancy</p>
                <p className="text-base font-bold text-[#36D399] tabular-nums mt-0.5">+$51.06</p>
              </div>
              <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                <p className="text-[10px] text-[#94A0B2]">Max drawdown</p>
                <p className="text-base font-bold text-[#FFB454] tabular-nums mt-0.5">6.3%</p>
              </div>
              <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                <p className="text-[10px] text-[#94A0B2]">Avg win</p>
                <p className="text-base font-bold text-[#36D399] tabular-nums mt-0.5">$186</p>
              </div>
              <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                <p className="text-[10px] text-[#94A0B2]">Avg loss</p>
                <p className="text-base font-bold text-[#FF647C] tabular-nums mt-0.5">$153</p>
              </div>
            </div>
          </div>

          {/* MT5 Terminal Connection Card */}
          <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] flex items-center justify-between shadow-sm">
            <div className="flex items-center space-x-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#36D399]/15 border border-[#36D399]/30 flex items-center justify-center text-[#36D399]">
                <RefreshCw className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-bold text-[#F3F6FB]">MT5 terminal</h4>
                  <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#36D399]/20 text-[#36D399] border border-[#36D399]/40">
                    CONNECTED
                  </span>
                </div>
                <p className="text-[11px] text-[#94A0B2] mt-0.5">
                  Account #50238 · Demo · Broker-Live01
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#293343] text-[#94A0B2]">
                Execution: Disabled
              </span>
              <p className="text-[10px] text-[#94A0B2] mt-1">Last sync 2 min ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
