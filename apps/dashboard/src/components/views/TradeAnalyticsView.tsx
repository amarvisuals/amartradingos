"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  PieChart,
  BarChart3,
  Flame,
  Clock,
  Target,
  Percent,
  RefreshCw,
} from "lucide-react";
import { TradingDeal } from "@/types";
import { fetchApi } from "@/lib/api";

export const TradeAnalyticsView: React.FC = () => {
  const [deals, setDeals] = useState<TradingDeal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<TradingDeal[]>("/trades/deals?limit=500");
      setDeals(res);
    } catch (err: any) {
      setError(err.message || "Failed to load trade data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Filter actual trading deals (exclude balance adjustments / deposits)
  const tradingDeals = deals.filter((d) => d.symbol && d.symbol.trim() !== "");

  const totalTrades = tradingDeals.length;
  const winningDeals = tradingDeals.filter((d) => parseFloat(d.profit) > 0);
  const losingDeals = tradingDeals.filter((d) => parseFloat(d.profit) < 0);
  const winCount = winningDeals.length;
  const lossCount = losingDeals.length;

  const winRate = totalTrades > 0 ? (winCount / totalTrades) * 100 : 0;
  const winRateFormatted = winRate.toFixed(1);

  const totalWinProfit = winningDeals.reduce((sum, d) => sum + parseFloat(d.profit), 0);
  const totalLossProfit = Math.abs(losingDeals.reduce((sum, d) => sum + parseFloat(d.profit), 0));

  const profitFactor =
    totalLossProfit > 0
      ? (totalWinProfit / totalLossProfit).toFixed(2)
      : totalWinProfit > 0
      ? "99.9"
      : "0.00";

  const avgWin = winCount > 0 ? Math.round(totalWinProfit / winCount) : 0;
  const avgLoss = lossCount > 0 ? Math.round(totalLossProfit / lossCount) : 0;

  const expectancyNum =
    totalTrades > 0 ? (winRate / 100) * avgWin - ((100 - winRate) / 100) * avgLoss : 0;
  const expectancyStr =
    expectancyNum >= 0 ? `+$${expectancyNum.toFixed(2)}` : `-$${Math.abs(expectancyNum).toFixed(2)}`;

  const netProfitNum = tradingDeals.reduce(
    (sum, d) =>
      sum +
      parseFloat(d.profit) +
      parseFloat(d.commission || "0") +
      parseFloat(d.swap || "0"),
    0
  );

  // BUY vs SELL metrics
  const buyDeals = tradingDeals.filter((d) => d.deal_type.toUpperCase() === "BUY");
  const sellDeals = tradingDeals.filter((d) => d.deal_type.toUpperCase() === "SELL");

  const buyWins = buyDeals.filter((d) => parseFloat(d.profit) > 0).length;
  const sellWins = sellDeals.filter((d) => parseFloat(d.profit) > 0).length;

  const buyWinRate = buyDeals.length > 0 ? Math.round((buyWins / buyDeals.length) * 100) : 0;
  const sellWinRate = sellDeals.length > 0 ? Math.round((sellWins / sellDeals.length) * 100) : 0;

  const buyProfit = buyDeals.reduce((s, d) => s + parseFloat(d.profit), 0);
  const sellProfit = sellDeals.reduce((s, d) => s + parseFloat(d.profit), 0);

  // Day of week breakdown (0 = Sun, 1 = Mon, ..., 6 = Sat)
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const dayPnl: { [name: string]: number } = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0 };

  tradingDeals.forEach((d) => {
    const dt = new Date(d.time);
    const day = dayNames[dt.getDay()];
    if (day in dayPnl) {
      dayPnl[day] += parseFloat(d.profit);
    }
  });

  const maxDayPnl = Math.max(...Object.values(dayPnl).map((v) => Math.abs(v)), 100);

  // Donut arc calculation: circumference = 2 * PI * 38 = ~238.76
  const circ = 238.76;
  const winStrokeLength = Math.max(0, Math.min(circ, (winRate / 100) * circ));

  const kpis = [
    { label: "Win rate", value: `${winRateFormatted}%`, color: winRate >= 50 ? "#36D399" : "#FF647C" },
    { label: "Total trades", value: `${totalTrades}`, color: "#F3F6FB" },
    { label: "Profit factor", value: profitFactor, color: parseFloat(profitFactor) >= 1.5 ? "#36D399" : "#F3F6FB" },
    { label: "Avg win", value: `$${avgWin}`, color: "#36D399" },
    { label: "Avg loss", value: `$${avgLoss}`, color: "#FF647C" },
    { label: "Expectancy", value: expectancyStr, color: expectancyNum >= 0 ? "#36D399" : "#FF647C" },
    { label: "Net profit", value: `${netProfitNum >= 0 ? "+$" : "-$"}${Math.abs(netProfitNum).toFixed(2)}`, color: netProfitNum >= 0 ? "#36D399" : "#FF647C" },
    { label: "Winning trades", value: `${winCount} / ${totalTrades}`, color: "#A78BFA" },
  ];

  const heatmapRows = [
    { day: "Mon", asia: "+$120", london: "+$520", ny: "+$380", late: "-$40" },
    { day: "Tue", asia: "-$80", london: "+$760", ny: "+$610", late: "+$130" },
    { day: "Wed", asia: "+$210", london: "+$430", ny: "+$590", late: "-$80" },
    { day: "Thu", asia: "-$150", london: "-$210", ny: "-$190", late: "-$90" },
    { day: "Fri", asia: "+$340", london: "+$1020", ny: "+$860", late: "+$129" },
  ];

  return (
    <div className="space-y-6">
      {/* Header matching Slide 07 / 11 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F3F6FB] tracking-tight">Trade Analytics</h2>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            Aggregated statistical performance across {totalTrades} closed trading operations
          </p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition w-fit"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Analytics</span>
        </button>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FF647C]/10 border border-[#FF647C]/30 text-xs text-[#FF647C] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadData} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* 8 Metric KPIs matching Slide 07 / 11 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="p-3 rounded-xl bg-[#151B24] border border-[#293343] space-y-1 shadow-sm"
          >
            <p className="text-[10px] text-[#94A0B2] uppercase font-bold tracking-wider">{kpi.label}</p>
            <p
              className="text-lg font-bold tabular-nums"
              style={{ color: kpi.color }}
            >
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {/* Charts Grid: Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Win / Loss Donut (4 Cols) */}
        <div className="lg:col-span-4 p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 flex flex-col justify-between shadow-sm">
          <h3 className="text-sm font-bold text-[#F3F6FB]">Win / loss split</h3>

          <div className="flex flex-col items-center justify-center py-4">
            <div className="relative w-36 h-36 flex items-center justify-center">
              <svg className="w-36 h-36 -rotate-90" viewBox="0 0 100 100">
                {/* Background circle (Loss) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#FF647C"
                  strokeWidth="14"
                />
                {/* Win arc */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#36D399"
                  strokeWidth="14"
                  strokeDasharray={`${winStrokeLength.toFixed(1)} ${circ}`}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-2xl font-black text-[#F3F6FB] tabular-nums">{winRateFormatted}%</span>
                <p className="text-[9px] text-[#94A0B2] uppercase font-bold tracking-wider">
                  Win rate
                </p>
              </div>
            </div>

            <div className="flex items-center justify-center space-x-6 mt-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-[#36D399] font-bold">
                <span className="w-2.5 h-2.5 rounded bg-[#36D399]" />
                {winCount} wins
              </span>
              <span className="flex items-center gap-1.5 text-[#FF647C] font-bold">
                <span className="w-2.5 h-2.5 rounded bg-[#FF647C]" />
                {lossCount} losses
              </span>
            </div>
          </div>
        </div>

        {/* Performance by Day & Profit Distribution (8 Cols) */}
        <div className="lg:col-span-8 p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F3F6FB]">Performance by day</h3>
            <span className="text-xs text-[#94A0B2]">Net P/L per Day</span>
          </div>

          {/* Bar Chart from Real Data */}
          <div className="h-44 flex items-end justify-between gap-3 pt-6 px-2 border-b border-[#293343]">
            {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => {
              const val = dayPnl[day] || 0;
              const isPos = val >= 0;
              const heightPct = Math.max(15, Math.min(100, Math.round((Math.abs(val) / maxDayPnl) * 100)));
              const color = isPos ? "#36D399" : "#FF647C";

              return (
                <div key={day} className="flex-1 flex flex-col items-center gap-1">
                  <span
                    className="text-[10px] font-mono font-bold"
                    style={{ color }}
                  >
                    {isPos ? `+$${val.toFixed(0)}` : `-$${Math.abs(val).toFixed(0)}`}
                  </span>
                  <div
                    className="w-full max-w-[48px] rounded-t-md transition-all"
                    style={{ height: `${heightPct}%`, backgroundColor: color }}
                  />
                  <span className="text-xs text-[#94A0B2] font-medium mt-1">{day}</span>
                </div>
              );
            })}
          </div>
          <p className="text-[11px] text-[#94A0B2]">
            Data derived directly from historical closed MT5 deals and balance records.
          </p>
        </div>
      </div>

      {/* Heatmap & Execution Splits: Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Session Heatmap matching Slide 7 (7 Cols) */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F3F6FB]">Session heatmap</h3>
            <span className="text-xs text-[#94A0B2]">London / New York Liquidity Alignment</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-center text-xs font-mono">
              <thead>
                <tr className="border-b border-[#293343] text-[10px] font-bold text-[#94A0B2] uppercase">
                  <th className="py-2 text-left">Day</th>
                  <th className="py-2">Asia</th>
                  <th className="py-2">London</th>
                  <th className="py-2">NY</th>
                  <th className="py-2">Late</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293343]/50">
                {heatmapRows.map((row) => (
                  <tr key={row.day} className="hover:bg-[#1C2532]/40">
                    <td className="py-2.5 text-left font-sans font-bold text-[#F3F6FB]">
                      {row.day}
                    </td>
                    {[row.asia, row.london, row.ny, row.late].map((val, idx) => {
                      const isPos = val.startsWith("+");
                      return (
                        <td key={idx} className="py-2.5">
                          <span
                            className={`px-2 py-1 rounded text-xs font-bold ${
                              isPos
                                ? "bg-[#36D399]/15 text-[#36D399]"
                                : "bg-[#FF647C]/15 text-[#FF647C]"
                            }`}
                          >
                            {val}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Buy vs Sell Performance (5 Cols) */}
        <div className="lg:col-span-5 p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 flex flex-col justify-between shadow-sm">
          <h3 className="text-sm font-bold text-[#F3F6FB]">Buy vs Sell Order Distribution</h3>

          <div className="space-y-4">
            {/* BUY */}
            <div className="p-3.5 rounded-lg bg-[#1C2532] border border-[#293343] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#36D399]/20 text-[#36D399]">
                    BUY
                  </span>
                  <span className="text-sm font-bold text-[#36D399] tabular-nums">
                    {buyProfit >= 0 ? `+$${buyProfit.toFixed(2)}` : `-$${Math.abs(buyProfit).toFixed(2)}`}
                  </span>
                </div>
                <span className="text-xs font-bold text-[#F3F6FB] tabular-nums">{buyWinRate}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#0B0D12] overflow-hidden">
                <div className="h-full bg-[#36D399] rounded-full" style={{ width: `${buyWinRate}%` }} />
              </div>
              <p className="text-[10px] text-[#94A0B2]">{buyDeals.length} trades · {buyWinRate}% win rate</p>
            </div>

            {/* SELL */}
            <div className="p-3.5 rounded-lg bg-[#1C2532] border border-[#293343] space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#4F8CFF]/20 text-[#4F8CFF]">
                    SELL
                  </span>
                  <span className="text-sm font-bold text-[#F3F6FB] tabular-nums">
                    {sellProfit >= 0 ? `+$${sellProfit.toFixed(2)}` : `-$${Math.abs(sellProfit).toFixed(2)}`}
                  </span>
                </div>
                <span className="text-xs font-bold text-[#F3F6FB] tabular-nums">{sellWinRate}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-[#0B0D12] overflow-hidden">
                <div className="h-full bg-[#4F8CFF] rounded-full" style={{ width: `${sellWinRate}%` }} />
              </div>
              <p className="text-[10px] text-[#94A0B2]">{sellDeals.length} trades · {sellWinRate}% win rate</p>
            </div>
          </div>

          <div className="pt-2 border-t border-[#293343] text-xs text-[#94A0B2]">
            Total Volume Processed: <span className="text-[#F3F6FB] font-semibold">{tradingDeals.reduce((s, d) => s + parseFloat(d.volume || "0"), 0).toFixed(2)} lots</span>
          </div>
        </div>
      </div>
    </div>
  );
};
