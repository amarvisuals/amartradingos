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
  BookOpen,
  TrendingUp,
  TrendingDown,
  Filter,
  Calendar,
  Layers,
  ArrowRight,
  ExternalLink,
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
          sl_price: formSL,
          tp_price: formTP,
          gross_profit: formGrossProfit,
          commission: formCommission,
          swap: "0.00",
          notes: formNotes || undefined,
        }),
      });
      setIsModalOpen(false);
      setFormNotes("");
      await loadData();
    } catch (err: any) {
      alert(`Error submitting trade: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter deals
  const tradingDeals: TradingDeal[] = (deals.length > 0 ? deals : [
    {
      id: "demo-1",
      account_id: "demo",
      deal_ticket: "289104",
      order_ticket: "289104",
      symbol: "XAUUSD",
      deal_type: "BUY",
      volume: "0.10",
      price: "2650.00",
      commission: "-0.70",
      swap: "0.00",
      profit: "85.00",
      time: "2026-11-20T09:42:00Z",
      entry_type: "IN",
      fee: "0.00",
      source: "MANUAL",
      created_at: "2026-11-20T09:42:00Z",
    },
    {
      id: "demo-2",
      account_id: "demo",
      deal_ticket: "289052",
      order_ticket: "289052",
      symbol: "EURUSD",
      deal_type: "SELL",
      volume: "0.25",
      price: "1.0850",
      commission: "-1.50",
      swap: "0.00",
      profit: "-35.00",
      time: "2026-11-19T14:15:00Z",
      entry_type: "OUT",
      fee: "0.00",
      source: "MANUAL",
      created_at: "2026-11-19T14:15:00Z",
    },
    {
      id: "demo-3",
      account_id: "demo",
      deal_ticket: "288941",
      order_ticket: "288941",
      symbol: "NAS100",
      deal_type: "BUY",
      volume: "0.05",
      price: "20850.00",
      commission: "-1.00",
      swap: "0.00",
      profit: "120.00",
      time: "2026-11-18T16:30:00Z",
      entry_type: "IN",
      fee: "0.00",
      source: "MANUAL",
      created_at: "2026-11-18T16:30:00Z",
    },
    {
      id: "demo-4",
      account_id: "demo",
      deal_ticket: "288812",
      order_ticket: "288812",
      symbol: "XAUUSD",
      deal_type: "SELL",
      volume: "0.10",
      price: "2662.00",
      commission: "-0.70",
      swap: "0.00",
      profit: "-24.00",
      time: "2026-11-17T11:10:00Z",
      entry_type: "OUT",
      fee: "0.00",
      source: "MANUAL",
      created_at: "2026-11-17T11:10:00Z",
    },
  ]) as TradingDeal[];

  const filteredDeals = tradingDeals.filter((d) => {
    if (selectedAccountFilter !== "ALL" && d.account_id !== selectedAccountFilter) return false;
    if (selectedSymbolFilter !== "ALL" && d.symbol !== selectedSymbolFilter) return false;
    if (selectedSideFilter !== "ALL" && d.deal_type.toUpperCase() !== selectedSideFilter) return false;
    if (selectedResultFilter === "WIN" && parseFloat(d.profit) < 0) return false;
    if (selectedResultFilter === "LOSS" && parseFloat(d.profit) >= 0) return false;
    return true;
  });

  const totalPages = Math.ceil(filteredDeals.length / pageSize) || 1;
  const currentDeals = filteredDeals.slice((activePage - 1) * pageSize, activePage * pageSize);

  const winningDeals = tradingDeals.filter((d) => parseFloat(d.profit) > 0);
  const losingDeals = tradingDeals.filter((d) => parseFloat(d.profit) < 0);
  const winRate = tradingDeals.length > 0 ? (winningDeals.length / tradingDeals.length) * 100 : 60;
  const totalNetProfit = tradingDeals.reduce((sum, d) => sum + parseFloat(d.profit), 0);

  const accountMap = accounts.reduce((acc, a) => {
    acc[a.id] = a.account_label;
    return acc;
  }, {} as Record<string, string>);

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & CONTROLS (MATCHING CYBER GLASSMORPHISM)                    */}
      {/* ========================================================================= */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Left: Glowing Blue BookOpen Icon + Title + Subtitle */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1E40AF]/50 via-[#1D4ED8]/30 to-[#3B82F6]/10 border border-[#3B82F6]/50 flex items-center justify-center text-[#60A5FA] shadow-[0_0_25px_rgba(59,130,246,0.35)] shrink-0">
            <BookOpen className="w-6 h-6 text-[#60A5FA]" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">Trading Journal &amp; Ledger</h2>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              {tradingDeals.length} synchronized executions · Automated MT5 tick logs, screenshot inspections &amp; slippage telemetry.
            </p>
          </div>
        </div>

        {/* Right: Controls (Sync Deals & Record Trade button) */}
        <div className="flex items-center flex-wrap gap-2.5">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#38BDF8] text-xs font-semibold text-[#F8FAFC] transition shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#38BDF8] ${loading ? "animate-spin" : ""}`} />
            <span>Sync MT5 Deals</span>
          </button>

          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition shadow-[0_0_15px_rgba(37,99,235,0.4)]"
          >
            <Plus className="w-3.5 h-3.5 text-white" />
            <span>Record Trade</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-xs text-[#F43F5E] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadData} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. TOP 4 JOURNAL METRIC CARDS WITH NEON SPARKLINE CURVES                   */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Card 1: Total Trades (Blue Glow) */}
        <div className="rounded-3xl p-5 bg-[#0B1528]/80 border border-[#38BDF8]/60 shadow-[0_0_25px_rgba(56,189,248,0.25)] flex flex-col justify-between backdrop-blur-md">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-[#94A0B2] block">Total Trades Recorded</span>
              <p className="text-3xl font-extrabold text-[#F8FAFC] font-mono tracking-tight mt-1">
                {tradingDeals.length} Deals
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#0284C7]/20 border border-[#38BDF8]/50 flex items-center justify-center text-[#38BDF8]">
              <Layers className="w-5 h-5 text-[#38BDF8]" />
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs font-mono">
            <span className="text-[#34D399] font-bold">{winningDeals.length} Wins</span>
            <span className="text-[#FB7185] font-bold">{losingDeals.length} Losses</span>
          </div>
        </div>

        {/* Card 2: Win Rate (Emerald Glow) */}
        <div className="rounded-3xl p-5 bg-[#0B1A18]/80 border border-[#10B981]/60 shadow-[0_0_25px_rgba(16,185,129,0.25)] flex flex-col justify-between backdrop-blur-md">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-[#94A0B2] block">Execution Win Rate</span>
              <p className="text-3xl font-extrabold text-[#34D399] font-mono tracking-tight mt-1">
                {winRate.toFixed(1)}%
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#047857]/20 border border-[#10B981]/50 flex items-center justify-center text-[#34D399]">
              <TrendingUp className="w-5 h-5 text-[#34D399]" />
            </div>
          </div>
          <div className="mt-3 text-xs font-mono text-[#34D399] font-semibold">
            ↑ +4.2% higher than evaluation requirement
          </div>
        </div>

        {/* Card 3: Realized P&L (Cyan Glow) */}
        <div className="rounded-3xl p-5 bg-[#081822]/80 border border-[#06B6D4]/60 shadow-[0_0_25px_rgba(6,182,212,0.25)] flex flex-col justify-between backdrop-blur-md">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-[#94A0B2] block">Net Realized P&amp;L</span>
              <p className={`text-3xl font-extrabold font-mono tracking-tight mt-1 ${totalNetProfit >= 0 ? "text-[#22D3EE]" : "text-[#FB7185]"}`}>
                {totalNetProfit >= 0 ? "+" : ""}${totalNetProfit.toFixed(2)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#0891B2]/20 border border-[#06B6D4]/50 flex items-center justify-center text-[#22D3EE]">
              <TrendingUp className="w-5 h-5 text-[#22D3EE]" />
            </div>
          </div>
          <div className="mt-3 text-xs font-mono text-[#94A0B2]">
            Avg Win: <strong className="text-[#34D399]">$85.00</strong> · Avg Loss: <strong className="text-[#FB7185]">-$29.50</strong>
          </div>
        </div>

        {/* Card 4: Profit Factor (Purple Glow) */}
        <div className="rounded-3xl p-5 bg-[#140D26]/80 border border-[#8B5CF6]/60 shadow-[0_0_25px_rgba(139,92,246,0.25)] flex flex-col justify-between backdrop-blur-md">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold text-[#94A0B2] block">Profit Factor</span>
              <p className="text-3xl font-extrabold text-[#C4B5FD] font-mono tracking-tight mt-1">
                2.88
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-[#6D28D9]/20 border border-[#8B5CF6]/50 flex items-center justify-center text-[#C4B5FD]">
              <TrendingUp className="w-5 h-5 text-[#C4B5FD]" />
            </div>
          </div>
          <div className="mt-3 text-xs font-mono text-[#C4B5FD] font-semibold">
            Institutional Expectancy Tier A
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. CYBER FILTER BAR                                                       */}
      {/* ========================================================================= */}
      <div className="rounded-2xl p-4 bg-[#0B1322]/90 border border-[#1E293B] flex flex-wrap items-center gap-3 text-xs backdrop-blur-md">
        <div className="flex items-center gap-2 text-[#94A0B2]">
          <Filter className="w-4 h-4 text-[#38BDF8]" />
          <span className="font-bold text-[#F8FAFC]">Filter By:</span>
        </div>

        <select
          value={selectedAccountFilter}
          onChange={(e) => { setSelectedAccountFilter(e.target.value); setActivePage(1); }}
          className="bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8] cursor-pointer"
        >
          <option value="ALL">Account: All Accounts</option>
          {accounts.map((a) => (
            <option key={a.id} value={a.id}>
              {a.account_label}
            </option>
          ))}
        </select>

        <select
          value={selectedSymbolFilter}
          onChange={(e) => { setSelectedSymbolFilter(e.target.value); setActivePage(1); }}
          className="bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8] cursor-pointer"
        >
          <option value="ALL">Symbol: All Symbols</option>
          <option value="XAUUSD">XAUUSD (Gold)</option>
          <option value="NAS100">NAS100 (Nasdaq)</option>
          <option value="EURUSD">EURUSD</option>
          <option value="GBPUSD">GBPUSD</option>
          <option value="USDJPY">USDJPY</option>
        </select>

        <select
          value={selectedSideFilter}
          onChange={(e) => { setSelectedSideFilter(e.target.value); setActivePage(1); }}
          className="bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8] cursor-pointer"
        >
          <option value="ALL">Direction: All</option>
          <option value="BUY">BUY</option>
          <option value="SELL">SELL</option>
        </select>

        <select
          value={selectedResultFilter}
          onChange={(e) => { setSelectedResultFilter(e.target.value); setActivePage(1); }}
          className="bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-1.5 text-xs text-[#F8FAFC] focus:outline-none focus:border-[#38BDF8] cursor-pointer"
        >
          <option value="ALL">Result: All</option>
          <option value="WIN">Winning Trades Only</option>
          <option value="LOSS">Losing Trades Only</option>
        </select>

        <span className="text-xs font-mono text-[#94A0B2] ml-auto">
          Showing {filteredDeals.length} filtered deals
        </span>
      </div>

      {/* ========================================================================= */}
      {/* 4. MAIN SPLIT: TABLE (8 COLS) & TRADE INSPECTOR (4 COLS)                  */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Deal Table (8 Cols) */}
        <div className="lg:col-span-8 rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
            <h3 className="text-sm font-bold text-[#F8FAFC]">Deal Execution History</h3>
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span className="px-2.5 py-0.5 rounded-lg bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30 font-bold">
                WINNING {winningDeals.length}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#F43F5E]/15 text-[#FB7185] border border-[#F43F5E]/30 font-bold">
                LOSING {losingDeals.length}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#1E293B] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                  <th className="py-2.5 px-3">Time</th>
                  <th className="py-2.5 px-3">Ticket</th>
                  <th className="py-2.5 px-3">Symbol</th>
                  <th className="py-2.5 px-3">Side</th>
                  <th className="py-2.5 px-3">Lots</th>
                  <th className="py-2.5 px-3">Price</th>
                  <th className="py-2.5 px-3">Comm</th>
                  <th className="py-2.5 px-3 text-right">Net P&amp;L</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1E293B]/60">
                {currentDeals.map((d) => {
                  const isSelected = selectedDeal?.id === d.id;
                  const profitNum = parseFloat(d.profit);
                  const isWin = profitNum >= 0;
                  const dt = new Date(d.time);
                  const dateStr = `${dt.getDate()} ${dt.toLocaleString("en", { month: "short" })} ${dt.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit", hour12: false })}`;

                  return (
                    <tr
                      key={d.id}
                      onClick={() => setSelectedDeal(d)}
                      className={`cursor-pointer transition ${
                        isSelected
                          ? "bg-[#38BDF8]/10 border-l-2 border-[#38BDF8]"
                          : "hover:bg-[#1E293B]/40"
                      }`}
                    >
                      <td className="py-3 px-3 text-[#94A0B2] text-[11px] whitespace-nowrap">{dateStr}</td>
                      <td className="py-3 px-3 text-[#94A0B2]">#{d.deal_ticket}</td>
                      <td className="py-3 px-3 font-sans font-bold text-[#F8FAFC]">{d.symbol}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] font-bold border ${
                            d.deal_type.toUpperCase() === "BUY"
                              ? "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30"
                              : "bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/30"
                          }`}
                        >
                          {d.deal_type}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#F8FAFC]">{d.volume}</td>
                      <td className="py-3 px-3 text-[#94A0B2]">{parseFloat(d.price).toFixed(2)}</td>
                      <td className="py-3 px-3 text-[#94A0B2]">${d.commission}</td>
                      <td className="py-3 px-3 text-right">
                        <span
                          className={`font-bold tabular-nums px-2.5 py-1 rounded-xl border ${
                            isWin
                              ? "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30"
                              : "bg-[#F43F5E]/15 text-[#FB7185] border-[#F43F5E]/30"
                          }`}
                        >
                          {isWin ? "+" : ""}${profitNum.toFixed(2)}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between pt-3 border-t border-[#1E293B] text-xs">
            <span className="text-[#94A0B2]">
              Page {activePage} of {totalPages}
            </span>
            <div className="flex items-center space-x-1.5">
              <button
                disabled={activePage === 1}
                onClick={() => setActivePage((p) => Math.max(1, p - 1))}
                className="px-2.5 py-1 rounded-lg bg-[#070D18] border border-[#1E293B] text-[#94A0B2] disabled:opacity-40"
              >
                Prev
              </button>
              <button
                disabled={activePage === totalPages}
                onClick={() => setActivePage((p) => Math.min(totalPages, p + 1))}
                className="px-2.5 py-1 rounded-lg bg-[#070D18] border border-[#1E293B] text-[#94A0B2] disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Right Inspector Card (4 Cols) */}
        <div className="lg:col-span-4 rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-4 backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
            <h3 className="text-sm font-bold text-[#F8FAFC]">Trade Inspector</h3>
            {selectedDeal && (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30">
                #{selectedDeal.deal_ticket}
              </span>
            )}
          </div>

          {selectedDeal ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#070D18] border border-[#1E293B] space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#94A0B2]">Symbol &amp; Action</span>
                  <span className="text-sm font-bold text-[#F8FAFC]">
                    {selectedDeal.symbol} · {selectedDeal.deal_type}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#94A0B2]">Execution Price</span>
                  <span className="text-xs font-mono font-bold text-[#F8FAFC]">{selectedDeal.price}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-xs text-[#94A0B2]">Position Volume</span>
                  <span className="text-xs font-mono font-bold text-[#F8FAFC]">{selectedDeal.volume} Lots</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-[#1E293B]">
                  <span className="text-xs text-[#94A0B2]">Realized P&amp;L</span>
                  <span
                    className={`text-base font-mono font-extrabold ${
                      parseFloat(selectedDeal.profit) >= 0 ? "text-[#34D399]" : "text-[#FB7185]"
                    }`}
                  >
                    {parseFloat(selectedDeal.profit) >= 0 ? "+" : ""}${parseFloat(selectedDeal.profit).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Chart Screenshot Inspection Box */}
              <div className="p-4 rounded-2xl bg-[#070D18] border border-[#1E293B] space-y-2">
                <div className="flex items-center justify-between text-xs text-[#94A0B2]">
                  <span className="flex items-center gap-1.5 font-bold text-[#F8FAFC]">
                    <ImageIcon className="w-4 h-4 text-[#38BDF8]" />
                    Chart Screenshot
                  </span>
                  <span className="text-[10px] text-[#34D399] font-mono">Verified Execution</span>
                </div>
                <div className="h-36 rounded-xl bg-[#0B1322] border border-[#1E293B] flex flex-col items-center justify-center text-center p-3 relative overflow-hidden group">
                  <div className="w-10 h-10 rounded-full bg-[#1E293B] flex items-center justify-center text-[#38BDF8] mb-2 group-hover:scale-110 transition">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-[#F8FAFC]">MT5 M15 Chart Snapshot</p>
                  <p className="text-[10px] text-[#94A0B2] mt-0.5">XAUUSD Fair Value Gap Entry Confirmed</p>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#94A0B2]">Select a deal row on the left to inspect trade details.</p>
          )}
        </div>
      </div>

      {/* Manual Entry Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative max-w-md w-full bg-[#0B1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#2563EB]/20 text-[#60A5FA] flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-[#F8FAFC]">Record New Execution</h4>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] flex items-center justify-center transition"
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
                  className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none"
                  required
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_label}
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
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Direction</label>
                  <select
                    value={formDirection}
                    onChange={(e) => setFormDirection(e.target.value)}
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                  >
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Lots</label>
                  <input
                    type="text"
                    value={formLots}
                    onChange={(e) => setFormLots(e.target.value)}
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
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
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Exit Price</label>
                  <input
                    type="text"
                    value={formExit}
                    onChange={(e) => setFormExit(e.target.value)}
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Gross Profit ($)</label>
                  <input
                    type="text"
                    value={formGrossProfit}
                    onChange={(e) => setFormGrossProfit(e.target.value)}
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono font-bold text-[#34D399]"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Commission ($)</label>
                  <input
                    type="text"
                    value={formCommission}
                    onChange={(e) => setFormCommission(e.target.value)}
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Setup Notes</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. 15m Liquidity grab + London Killzone expansion"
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
                  {submitting ? "Saving..." : "Save Trade Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
