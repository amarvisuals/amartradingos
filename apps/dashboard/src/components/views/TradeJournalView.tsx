"use client";

import React, { useState, useEffect } from "react";
import {
  Upload,
  Plus,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
  Tag,
  Paperclip,
  CheckCircle2,
  XCircle,
  X,
  Maximize2,
  RefreshCw,
  Search,
} from "lucide-react";
import { TradingDeal, TradingAccount } from "@/types";
import { fetchApi } from "@/lib/api";

export const TradeJournalView: React.FC = () => {
  const [deals, setDeals] = useState<TradingDeal[]>([]);
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & Pagination
  const [selectedAccountFilter, setSelectedAccountFilter] = useState<string>("ALL");
  const [selectedSymbolFilter, setSelectedSymbolFilter] = useState<string>("ALL");
  const [selectedSideFilter, setSelectedSideFilter] = useState<string>("ALL");
  const [selectedResultFilter, setSelectedResultFilter] = useState<string>("ALL");
  const [activePage, setActivePage] = useState(1);
  const pageSize = 10;

  // Selected trade for inspection
  const [selectedDeal, setSelectedDeal] = useState<TradingDeal | null>(null);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  // Manual Trade Entry Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formAccount, setFormAccount] = useState("");
  const [formSymbol, setFormSymbol] = useState("XAUUSD");
  const [formDirection, setFormDirection] = useState("BUY");
  const [formLots, setFormLots] = useState("0.10");
  const [formEntry, setFormEntry] = useState("2650.00");
  const [formExit, setFormExit] = useState("2658.50");
  const [formSL, setFormSL] = useState("2642.00");
  const [formTP, setFormTP] = useState("2665.00");
  const [formGrossProfit, setFormGrossProfit] = useState("85.00");
  const [formCommission, setFormCommission] = useState("-0.70");
  const [formNotes, setFormNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [dealsRes, accsRes] = await Promise.all([
        fetchApi<TradingDeal[]>("/trades/deals?limit=250"),
        fetchApi<TradingAccount[]>("/accounts"),
      ]);
      setDeals(dealsRes);
      setAccounts(accsRes);
      if (dealsRes.length > 0 && !selectedDeal) {
        setSelectedDeal(dealsRes[0]);
      }
      if (accsRes.length > 0 && !formAccount) {
        setFormAccount(accsRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load trade journal data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleManualTradeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAccount) {
      alert("Please select a target account.");
      return;
    }
    try {
      setSubmitting(true);
      await fetchApi("/trades/manual", {
        method: "POST",
        body: JSON.stringify({
          account_id: formAccount,
          symbol: formSymbol.toUpperCase(),
          direction: formDirection.toUpperCase(),
          volume: formLots,
          open_time: new Date().toISOString(),
          close_time: new Date().toISOString(),
          open_price: formEntry,
          close_price: formExit,
          stop_loss: formSL || undefined,
          take_profit: formTP || undefined,
          gross_profit: formGrossProfit,
          commission: formCommission || "0.00",
          swap: "0.00",
          notes: formNotes || undefined,
          tags: "Manual Entry",
        }),
      });
      setIsModalOpen(false);
      setFormNotes("");
      await loadData();
    } catch (err: any) {
      alert(`Error logging manual trade: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter trading deals (exclude pure deposit/withdrawal balance operations for trade journal display)
  const tradingDeals = deals.filter((d) => d.symbol && d.symbol.trim() !== "");

  const filteredDeals = tradingDeals.filter((d) => {
    if (selectedAccountFilter !== "ALL" && d.account_id !== selectedAccountFilter) return false;
    if (selectedSymbolFilter !== "ALL" && d.symbol !== selectedSymbolFilter) return false;
    if (selectedSideFilter !== "ALL" && d.deal_type.toUpperCase() !== selectedSideFilter.toUpperCase()) return false;
    const profitNum = parseFloat(d.profit);
    if (selectedResultFilter === "WIN" && profitNum <= 0) return false;
    if (selectedResultFilter === "LOSS" && profitNum >= 0) return false;
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredDeals.length / pageSize));
  const currentDeals = filteredDeals.slice((activePage - 1) * pageSize, activePage * pageSize);

  const winningCount = filteredDeals.filter((d) => parseFloat(d.profit) > 0).length;
  const losingCount = filteredDeals.filter((d) => parseFloat(d.profit) < 0).length;

  // Account map for quick labels
  const accountMap: { [id: string]: string } = {};
  accounts.forEach((a) => {
    accountMap[a.id] = a.account_label;
  });

  // Calculate calendar days PnL for November 2026
  const dayPnlMap: { [day: number]: number } = {};
  deals.forEach((d) => {
    const dt = new Date(d.time);
    if (dt.getFullYear() === 2026 && dt.getMonth() === 10) { // Month 10 = November
      const day = dt.getDate();
      dayPnlMap[day] = (dayPnlMap[day] || 0) + parseFloat(d.profit);
    }
  });

  const calendarDays = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    const pnl = dayPnlMap[day];
    let type: "win" | "loss" | "none" = "none";
    if (pnl !== undefined) {
      if (pnl > 0) type = "win";
      else if (pnl < 0) type = "loss";
    }
    return { day, type, pnl };
  });

  const totalMonthlyNet = Object.values(dayPnlMap).reduce((sum, v) => sum + v, 0);

  return (
    <div className="space-y-6">
      {/* Header matching Slide 06 / 11 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#F3F6FB] tracking-tight">Trading Journal</h2>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            {deals.length} deals loaded · Synchronized with MT5 history & database records
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#1C2532] hover:bg-[#293343] border border-[#293343] text-xs font-semibold text-[#F3F6FB] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
            <span>Sync Deals</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-xs font-semibold text-white shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Record Trade</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FF647C]/10 border border-[#FF647C]/30 text-xs text-[#FF647C] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadData} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* Filter Bar matching Slide 06 / 11 */}
      <div className="p-3 rounded-xl bg-[#151B24] border border-[#293343] flex flex-wrap items-center gap-2.5 text-xs">
        {/* Account Filter */}
        <div className="relative">
          <select
            value={selectedAccountFilter}
            onChange={(e) => { setSelectedAccountFilter(e.target.value); setActivePage(1); }}
            className="bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-1.5 text-xs text-[#F3F6FB] focus:outline-none focus:border-[#4F8CFF] cursor-pointer"
          >
            <option value="ALL">Account: All</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.account_label}
              </option>
            ))}
          </select>
        </div>

        {/* Symbol Filter */}
        <div className="relative">
          <select
            value={selectedSymbolFilter}
            onChange={(e) => { setSelectedSymbolFilter(e.target.value); setActivePage(1); }}
            className="bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-1.5 text-xs text-[#F3F6FB] focus:outline-none focus:border-[#4F8CFF] cursor-pointer"
          >
            <option value="ALL">Symbol: All</option>
            <option value="XAUUSD">XAUUSD</option>
            <option value="NAS100">NAS100</option>
            <option value="EURUSD">EURUSD</option>
            <option value="GBPUSD">GBPUSD</option>
            <option value="USDJPY">USDJPY</option>
            <option value="US30">US30</option>
          </select>
        </div>

        {/* Side Filter */}
        <div className="relative">
          <select
            value={selectedSideFilter}
            onChange={(e) => { setSelectedSideFilter(e.target.value); setActivePage(1); }}
            className="bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-1.5 text-xs text-[#F3F6FB] focus:outline-none focus:border-[#4F8CFF] cursor-pointer"
          >
            <option value="ALL">Side: All</option>
            <option value="BUY">BUY</option>
            <option value="SELL">SELL</option>
          </select>
        </div>

        {/* Result Filter */}
        <div className="relative">
          <select
            value={selectedResultFilter}
            onChange={(e) => { setSelectedResultFilter(e.target.value); setActivePage(1); }}
            className="bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-1.5 text-xs text-[#F3F6FB] focus:outline-none focus:border-[#4F8CFF] cursor-pointer"
          >
            <option value="ALL">Result: All</option>
            <option value="WIN">WIN</option>
            <option value="LOSS">LOSS</option>
          </select>
        </div>

        <span className="text-xs text-[#94A0B2] ml-auto">
          Showing {filteredDeals.length} of {tradingDeals.length} filtered deals
        </span>
      </div>

      {/* Main Layout: Trade Table (Left 8 Cols) + Calendar & Detail Card (Right 4 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Trade Table (8 Cols) */}
        <div className="lg:col-span-8 p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <h3 className="text-sm font-bold text-[#F3F6FB]">Deal History</h3>
              <div className="flex items-center space-x-2 text-xs font-mono">
                <span className="px-2 py-0.5 rounded bg-[#36D399]/15 text-[#36D399] font-bold">
                  WINNING {winningCount}
                </span>
                <span className="px-2 py-0.5 rounded bg-[#FF647C]/15 text-[#FF647C] font-bold">
                  LOSING {losingCount}
                </span>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#293343] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                  <th className="py-2.5 px-2">Time</th>
                  <th className="py-2.5 px-2">Account</th>
                  <th className="py-2.5 px-2">Ticket</th>
                  <th className="py-2.5 px-2">Symbol</th>
                  <th className="py-2.5 px-2">Side</th>
                  <th className="py-2.5 px-2">Lots</th>
                  <th className="py-2.5 px-2">Price</th>
                  <th className="py-2.5 px-2">Comm/Swap</th>
                  <th className="py-2.5 px-2">P/L</th>
                  <th className="py-2.5 px-2 text-right">Result</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293343]/60 font-mono">
                {currentDeals.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-8 text-center text-[#94A0B2]">
                      {loading ? "Loading trades..." : "No trades found matching current filter."}
                    </td>
                  </tr>
                ) : (
                  currentDeals.map((d) => {
                    const isSelected = selectedDeal?.id === d.id;
                    const profitNum = parseFloat(d.profit);
                    const isWin = profitNum >= 0;
                    const comm = (parseFloat(d.commission || "0") + parseFloat(d.swap || "0")).toFixed(2);
                    const dt = new Date(d.time);
                    const dateStr = `${dt.getDate()} ${dt.toLocaleString("en", { month: "short" })} ${dt.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hour12: false })}`;
                    const accName = accountMap[d.account_id]?.split(" (")[0] || "Trading Account";

                    return (
                      <tr
                        key={d.id}
                        onClick={() => setSelectedDeal(d)}
                        className={`cursor-pointer transition ${
                          isSelected
                            ? "bg-[#4F8CFF]/15 border-l-2 border-[#4F8CFF]"
                            : "hover:bg-[#1C2532]/60"
                        }`}
                      >
                        <td className="py-2.5 px-2 text-[#94A0B2] text-[11px] whitespace-nowrap">{dateStr}</td>
                        <td className="py-2.5 px-2 font-sans font-medium text-[#F3F6FB] truncate max-w-[110px]" title={accName}>
                          {accName}
                        </td>
                        <td className="py-2.5 px-2 text-[#94A0B2]">#{d.deal_ticket}</td>
                        <td className="py-2.5 px-2 font-bold text-[#F3F6FB]">{d.symbol}</td>
                        <td
                          className={`py-2.5 px-2 font-bold ${
                            d.deal_type.toUpperCase() === "BUY" ? "text-[#36D399]" : "text-[#FF647C]"
                          }`}
                        >
                          {d.deal_type}
                        </td>
                        <td className="py-2.5 px-2 text-[#F3F6FB]">{d.volume}</td>
                        <td className="py-2.5 px-2 text-[#94A0B2]">{parseFloat(d.price).toFixed(2)}</td>
                        <td className="py-2.5 px-2 text-[#94A0B2]">${comm}</td>
                        <td
                          className={`py-2.5 px-2 font-bold ${
                            isWin ? "text-[#36D399]" : "text-[#FF647C]"
                          }`}
                        >
                          {isWin ? `+$${profitNum.toFixed(2)}` : `-$${Math.abs(profitNum).toFixed(2)}`}
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              isWin
                                ? "bg-[#36D399]/20 text-[#36D399] border border-[#36D399]/40"
                                : "bg-[#FF647C]/20 text-[#FF647C] border border-[#FF647C]/40"
                            }`}
                          >
                            {isWin ? "WIN" : "LOSS"}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between text-xs text-[#94A0B2] pt-2 border-t border-[#293343]">
            <span>
              Showing {filteredDeals.length > 0 ? (activePage - 1) * pageSize + 1 : 0}–
              {Math.min(activePage * pageSize, filteredDeals.length)} of {filteredDeals.length} trades
            </span>
            <div className="flex items-center space-x-1 font-mono">
              <button
                disabled={activePage === 1}
                onClick={() => setActivePage((p) => Math.max(1, p - 1))}
                className="p-1 rounded hover:bg-[#1C2532] text-[#94A0B2] hover:text-[#F3F6FB] disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                const pageNum = i + 1;
                return (
                  <button
                    key={pageNum}
                    onClick={() => setActivePage(pageNum)}
                    className={`px-2 py-0.5 rounded text-xs ${
                      activePage === pageNum
                        ? "bg-[#4F8CFF] text-white font-bold"
                        : "hover:bg-[#1C2532] text-[#94A0B2]"
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              {totalPages > 5 && <span className="px-1 text-[#94A0B2]">…</span>}
              <button
                disabled={activePage === totalPages}
                onClick={() => setActivePage((p) => Math.min(totalPages, p + 1))}
                className="p-1 rounded hover:bg-[#1C2532] text-[#94A0B2] hover:text-[#F3F6FB] disabled:opacity-30 disabled:hover:bg-transparent"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Section (4 Cols): Calendar & Trade Detail */}
        <div className="lg:col-span-4 space-y-6">
          {/* November 2026 Calendar Card matching Slide 6 */}
          <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#F3F6FB]">November 2026</h3>
              <span
                className={`text-xs font-bold tabular-nums font-mono ${
                  totalMonthlyNet >= 0 ? "text-[#36D399]" : "text-[#FF647C]"
                }`}
              >
                Net {totalMonthlyNet >= 0 ? `+$${totalMonthlyNet.toFixed(2)}` : `-$${Math.abs(totalMonthlyNet).toFixed(2)}`}
              </span>
            </div>

            {/* Calendar Grid */}
            <div className="grid grid-cols-7 gap-1 text-center text-xs font-mono">
              {["S", "M", "T", "W", "T", "F", "S"].map((d, i) => (
                <div key={i} className="text-[10px] font-bold text-[#94A0B2] py-1">
                  {d}
                </div>
              ))}
              {calendarDays.map((cd) => (
                <div
                  key={cd.day}
                  title={cd.pnl !== undefined ? `Day ${cd.day}: $${cd.pnl.toFixed(2)}` : `Day ${cd.day}: No trades`}
                  className={`h-7 rounded flex items-center justify-center text-[11px] font-medium transition cursor-pointer ${
                    cd.type === "win"
                      ? "bg-[#36D399]/20 text-[#36D399] font-bold border border-[#36D399]/40"
                      : cd.type === "loss"
                      ? "bg-[#FF647C]/20 text-[#FF647C] font-bold border border-[#FF647C]/40"
                      : "text-[#94A0B2]/60 hover:bg-[#1C2532]"
                  }`}
                >
                  {cd.day}
                </div>
              ))}
            </div>

            {/* Calendar Legend */}
            <div className="flex items-center justify-between text-[10px] text-[#94A0B2] pt-2 border-t border-[#293343]">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded bg-[#36D399]" />
                Winning day
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded bg-[#FF647C]" />
                Losing day
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded bg-[#293343]" />
                No trades
              </span>
            </div>
          </div>

          {/* Trade Detail Card matching Slide 6 */}
          {selectedDeal ? (
            <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#94A0B2] uppercase tracking-wider truncate max-w-[180px]">
                  Deal #{selectedDeal.deal_ticket} · {accountMap[selectedDeal.account_id]?.split(" (")[0] || "Account"}
                </span>
                <span
                  className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                    parseFloat(selectedDeal.profit) >= 0
                      ? "bg-[#36D399]/20 text-[#36D399] border border-[#36D399]/40"
                      : "bg-[#FF647C]/20 text-[#FF647C] border border-[#FF647C]/40"
                  }`}
                >
                  {parseFloat(selectedDeal.profit) >= 0 ? "WIN" : "LOSS"} · {parseFloat(selectedDeal.profit) >= 0 ? `+$${parseFloat(selectedDeal.profit).toFixed(2)}` : `-$${Math.abs(parseFloat(selectedDeal.profit)).toFixed(2)}`}
                </span>
              </div>

              <p className="text-xs font-semibold text-[#F3F6FB] leading-relaxed">
                {selectedDeal.symbol} {selectedDeal.deal_type} ({selectedDeal.volume} lots @ {parseFloat(selectedDeal.price).toFixed(2)}).{" "}
                {selectedDeal.comment ||
                  (parseFloat(selectedDeal.profit) >= 0
                    ? "Execution filled at favorable price, session setup confirmed with positive edge."
                    : "Market invalidated level, risk limit respected via stop order.")}
              </p>

              {/* Tags */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-[#4F8CFF]/15 text-[#4F8CFF] border border-[#4F8CFF]/30">
                  {selectedDeal.symbol === "XAUUSD"
                    ? "AMAR GOLD EDGE"
                    : selectedDeal.symbol === "NAS100"
                    ? "AMAR TREND BREAKOUT"
                    : "AMAR PROP EDGE"}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] bg-[#1C2532] text-[#94A0B2] border border-[#293343]">
                  Source: {selectedDeal.source || "MT5"}
                </span>
              </div>

              {/* Screenshots Attachments matching PPT */}
              <div className="grid grid-cols-3 gap-2 pt-1">
                <div
                  onClick={() => setLightboxImage("entry.png")}
                  className="h-16 rounded-lg bg-[#0B0D12] border border-[#293343] flex flex-col items-center justify-center text-[#94A0B2] cursor-pointer hover:border-[#4F8CFF] hover:text-[#F3F6FB] transition group"
                >
                  <div className="flex items-center gap-1">
                    <ImageIcon className="w-4 h-4 text-[#4F8CFF]" />
                    <Maximize2 className="w-3 h-3 text-[#94A0B2] opacity-0 group-hover:opacity-100 transition" />
                  </div>
                  <span className="text-[9px] font-mono mt-1">entry.png</span>
                </div>

                <div
                  onClick={() => setLightboxImage("exit.png")}
                  className="h-16 rounded-lg bg-[#0B0D12] border border-[#293343] flex flex-col items-center justify-center text-[#94A0B2] cursor-pointer hover:border-[#4F8CFF] hover:text-[#F3F6FB] transition group"
                >
                  <div className="flex items-center gap-1">
                    <ImageIcon className="w-4 h-4 text-[#36D399]" />
                    <Maximize2 className="w-3 h-3 text-[#94A0B2] opacity-0 group-hover:opacity-100 transition" />
                  </div>
                  <span className="text-[9px] font-mono mt-1">exit.png</span>
                </div>

                <div
                  onClick={() => alert("Screenshot upload is supported in future updates.")}
                  className="h-16 rounded-lg bg-[#0B0D12] border border-dashed border-[#293343] flex flex-col items-center justify-center text-[#4F8CFF] cursor-pointer hover:bg-[#1C2532] transition"
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-[9px] font-semibold mt-1">Attach</span>
                </div>
              </div>

              <div className="text-[11px] text-[#94A0B2] pt-2 border-t border-[#293343] space-y-1 font-mono">
                <div className="flex justify-between">
                  <span>Order Ticket:</span>
                  <span className="text-[#F3F6FB]">#{selectedDeal.order_ticket || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Position ID:</span>
                  <span className="text-[#F3F6FB]">#{selectedDeal.position_id || "N/A"}</span>
                </div>
                <div className="flex justify-between">
                  <span>Entry Type:</span>
                  <span className="text-[#F3F6FB]">{selectedDeal.entry_type}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] text-center text-xs text-[#94A0B2]">
              Select a trade to view execution details.
            </div>
          )}
        </div>
      </div>

      {/* Manual Trade Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative max-w-lg w-full bg-[#151B24] border border-[#293343] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#293343]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-[#F3F6FB]">Record Manual Trade</h4>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#1C2532] text-[#94A0B2] hover:text-[#F3F6FB] flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleManualTradeSubmit} className="space-y-4 text-xs">
              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Target Account</label>
                <select
                  value={formAccount}
                  onChange={(e) => setFormAccount(e.target.value)}
                  className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none"
                  required
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_label} ({a.currency} {parseFloat(a.current_balance).toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Symbol</label>
                  <input
                    type="text"
                    value={formSymbol}
                    onChange={(e) => setFormSymbol(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Direction</label>
                  <select
                    value={formDirection}
                    onChange={(e) => setFormDirection(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-bold"
                  >
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Volume (Lots)</label>
                  <input
                    type="text"
                    value={formLots}
                    onChange={(e) => setFormLots(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Entry Price</label>
                  <input
                    type="text"
                    value={formEntry}
                    onChange={(e) => setFormEntry(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Exit Price</label>
                  <input
                    type="text"
                    value={formExit}
                    onChange={(e) => setFormExit(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Gross Profit / Loss ($)</label>
                  <input
                    type="text"
                    value={formGrossProfit}
                    onChange={(e) => setFormGrossProfit(e.target.value)}
                    placeholder="e.g. 150.00 or -45.00"
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Commission ($)</label>
                  <input
                    type="text"
                    value={formCommission}
                    onChange={(e) => setFormCommission(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Notes / Setup Rationale</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. London session sweep of Asian highs, clean 1:2 R:R execution."
                  rows={2}
                  className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg p-2.5 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none"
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
                  {submitting ? "Saving..." : "Save Trade Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Lightbox Modal for Inspection */}
      {lightboxImage && selectedDeal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-xl w-full bg-[#151B24] border border-[#293343] rounded-2xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#293343]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center">
                  <ImageIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#F3F6FB]">
                    {selectedDeal.symbol} · {lightboxImage}
                  </h4>
                  <p className="text-[11px] text-[#94A0B2]">
                    Deal #{selectedDeal.deal_ticket} · Execution Verification
                  </p>
                </div>
              </div>
              <button
                onClick={() => setLightboxImage(null)}
                className="w-8 h-8 rounded-lg bg-[#1C2532] text-[#94A0B2] hover:text-[#F3F6FB] flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulated High-Res Chart View */}
            <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343] space-y-3">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#F3F6FB] font-bold">
                  {selectedDeal.symbol} · M15 Chart
                </span>
                <span
                  className={
                    selectedDeal.deal_type.toUpperCase() === "BUY" ? "text-[#36D399]" : "text-[#FF647C]"
                  }
                >
                  {selectedDeal.deal_type} {selectedDeal.volume} Lots @ {parseFloat(selectedDeal.price).toFixed(2)}
                </span>
              </div>

              {/* Candlestick Mock graphic */}
              <div className="h-44 w-full relative flex items-center justify-center overflow-hidden border border-[#293343]/60 rounded-lg bg-[#151B24]/40">
                <svg className="w-full h-full p-2" viewBox="0 0 400 120">
                  <line x1="0" y1="30" x2="400" y2="30" stroke="#293343" strokeDasharray="3 3" />
                  <line x1="0" y1="60" x2="400" y2="60" stroke="#293343" strokeDasharray="3 3" />
                  <line x1="0" y1="90" x2="400" y2="90" stroke="#293343" strokeDasharray="3 3" />

                  <line x1="0" y1="65" x2="400" y2="65" stroke="#4F8CFF" strokeWidth="1.5" />
                  <text x="310" y="62" fill="#4F8CFF" fontSize="9" fontFamily="monospace">EXEC @ {parseFloat(selectedDeal.price).toFixed(2)}</text>

                  <line x1="50" y1="50" x2="50" y2="85" stroke="#36D399" strokeWidth="1" />
                  <rect x="47" y="58" width="6" height="20" fill="#36D399" rx="1" />

                  <line x1="100" y1="40" x2="100" y2="78" stroke="#FF647C" strokeWidth="1" />
                  <rect x="97" y="52" width="6" height="20" fill="#FF647C" rx="1" />

                  <line x1="150" y1="45" x2="150" y2="92" stroke="#36D399" strokeWidth="1" />
                  <rect x="147" y="55" width="6" height="25" fill="#36D399" rx="1" />

                  <line x1="200" y1="55" x2="200" y2="95" stroke="#4F8CFF" strokeWidth="1.5" />
                  <circle cx="200" cy="65" r="4" fill="#4F8CFF" />

                  <line x1="250" y1="35" x2="250" y2="75" stroke="#36D399" strokeWidth="1" />
                  <rect x="247" y="40" width="6" height="30" fill="#36D399" rx="1" />

                  <line x1="300" y1="20" x2="300" y2="60" stroke="#36D399" strokeWidth="1" />
                  <rect x="297" y="25" width="6" height="28" fill="#36D399" rx="1" />
                  <circle cx="300" cy="25" r="4" fill="#36D399" />
                </svg>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#94A0B2] pt-1">
                <span>Result: <strong className={parseFloat(selectedDeal.profit) >= 0 ? "text-[#36D399]" : "text-[#FF647C]"}>{parseFloat(selectedDeal.profit) >= 0 ? "WIN" : "LOSS"} (${parseFloat(selectedDeal.profit).toFixed(2)})</strong></span>
                <span>Ticket: #{selectedDeal.deal_ticket}</span>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={() => setLightboxImage(null)}
                className="px-4 py-2 rounded-lg bg-[#1C2532] hover:bg-[#293343] text-xs font-semibold text-[#F3F6FB] transition"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
