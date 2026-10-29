"use client";

import React, { useState, useEffect } from "react";
import {
  BookOpen,
  Plus,
  Filter,
  Download,
  Search,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Layers,
  RefreshCw,
  X,
} from "lucide-react";
import { TradingPosition, TradingDeal, BalanceLedgerEntry, TradingAccount } from "@/types";
import { fetchApi } from "@/lib/api";

export const TradeJournalView: React.FC = () => {
  const [subTab, setSubTab] = useState<"positions" | "deals" | "ledger" | "analytics">("positions");
  const [positions, setPositions] = useState<TradingPosition[]>([]);
  const [deals, setDeals] = useState<TradingDeal[]>([]);
  const [ledger, setLedger] = useState<BalanceLedgerEntry[]>([]);
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filterSymbol, setFilterSymbol] = useState("");
  const [filterAccount, setFilterAccount] = useState("");

  // Modals
  const [isManualTradeOpen, setIsManualTradeOpen] = useState(false);
  const [isLedgerOpen, setIsLedgerOpen] = useState(false);

  // Manual trade form
  const [tradeAccount, setTradeAccount] = useState("");
  const [tradeSymbol, setTradeSymbol] = useState("XAUUSD");
  const [tradeDirection, setTradeDirection] = useState("BUY");
  const [tradeVolume, setTradeVolume] = useState("1.00");
  const [tradeOpenPrice, setTradeOpenPrice] = useState("2740.00");
  const [tradeClosePrice, setTradeClosePrice] = useState("2755.00");
  const [tradeGrossProfit, setTradeGrossProfit] = useState("1500.00");
  const [tradeCommission, setTradeCommission] = useState("-7.00");
  const [tradeSwap, setTradeSwap] = useState("0.00");
  const [tradeNotes, setTradeNotes] = useState("");
  const [manualLoading, setManualLoading] = useState(false);

  // Ledger form
  const [ledgerAccount, setLedgerAccount] = useState("");
  const [ledgerType, setLedgerType] = useState("DEPOSIT");
  const [ledgerAmount, setLedgerAmount] = useState("1000");
  const [ledgerReason, setLedgerReason] = useState("");
  const [ledgerLoading, setLedgerLoading] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [posRes, dealRes, ledRes, accRes] = await Promise.all([
        fetchApi<TradingPosition[]>("/trades/positions"),
        fetchApi<TradingDeal[]>("/trades/deals"),
        fetchApi<BalanceLedgerEntry[]>("/trades/ledger"),
        fetchApi<TradingAccount[]>("/accounts"),
      ]);
      setPositions(posRes);
      setDeals(dealRes);
      setLedger(ledRes);
      setAccounts(accRes);
      if (accRes.length > 0) {
        setTradeAccount(accRes[0].id);
        setLedgerAccount(accRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load journal records");
    } finally {
      setLoading(false);
    }
  };

  const loadAnalytics = async () => {
    try {
      setAnalyticsLoading(true);
      const query = filterAccount ? `?account_id=${filterAccount}` : "";
      const res = await fetchApi<any>(`/trades/analytics${query}`);
      setAnalyticsData(res);
    } catch {
      // ignore
    } finally {
      setAnalyticsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (subTab === "analytics") {
      loadAnalytics();
    }
  }, [subTab, filterAccount]);

  const handleCreateManualTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setManualLoading(true);
      const now = new Date();
      await fetchApi("/trades/manual", {
        method: "POST",
        body: JSON.stringify({
          account_id: tradeAccount,
          symbol: tradeSymbol,
          direction: tradeDirection,
          volume: tradeVolume,
          open_time: new Date(now.getTime() - 3600000).toISOString(),
          close_time: now.toISOString(),
          open_price: tradeOpenPrice,
          close_price: tradeClosePrice,
          gross_profit: tradeGrossProfit,
          commission: tradeCommission,
          swap: tradeSwap,
          notes: tradeNotes || undefined,
        }),
      });
      setIsManualTradeOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error creating manual trade: ${err.message}`);
    } finally {
      setManualLoading(false);
    }
  };

  const handleAddLedger = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLedgerLoading(true);
      await fetchApi("/trades/ledger", {
        method: "POST",
        body: JSON.stringify({
          account_id: ledgerAccount,
          entry_type: ledgerType,
          amount: ledgerAmount,
          reason: ledgerReason || `${ledgerType} adjustment`,
        }),
      });
      setIsLedgerOpen(false);
      loadData();
    } catch (err: any) {
      alert(`Error creating ledger entry: ${err.message}`);
    } finally {
      setLedgerLoading(false);
    }
  };

  const filteredPositions = positions.filter((p) => {
    if (filterSymbol && !p.symbol.toLowerCase().includes(filterSymbol.toLowerCase())) return false;
    if (filterAccount && p.account_id !== filterAccount) return false;
    return true;
  });

  const filteredDeals = deals.filter((d) => {
    if (filterSymbol && d.symbol && !d.symbol.toLowerCase().includes(filterSymbol.toLowerCase())) return false;
    if (filterAccount && d.account_id !== filterAccount) return false;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header and Subtabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-terminal-surface border border-terminal-border">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-terminal-emerald" />
            Trade Journal & History
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Audit reconstructed trades, raw broker deals, and balance adjustments without P&L distortion.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsManualTradeOpen(true)}
            className="px-3 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded text-xs font-medium flex items-center space-x-1.5 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Trade</span>
          </button>
          <button
            onClick={() => setIsLedgerOpen(true)}
            className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border text-terminal-primary rounded text-xs font-medium flex items-center space-x-1.5 transition"
          >
            <DollarSign className="w-3.5 h-3.5 text-terminal-amber" />
            <span>Balance Entry</span>
          </button>
        </div>
      </div>

      {/* Subtab Navigation & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-terminal-surface p-3 rounded-lg border border-terminal-border">
        <div className="flex space-x-2">
          <button
            onClick={() => setSubTab("positions")}
            className={`px-3 py-1.5 rounded text-xs font-mono transition ${
              subTab === "positions"
                ? "bg-terminal-card border border-terminal-border text-terminal-blue font-semibold shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary"
            }`}
          >
            Reconstructed Trades ({positions.length})
          </button>
          <button
            onClick={() => setSubTab("deals")}
            className={`px-3 py-1.5 rounded text-xs font-mono transition ${
              subTab === "deals"
                ? "bg-terminal-card border border-terminal-border text-terminal-blue font-semibold shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary"
            }`}
          >
            MT5 Raw Deals ({deals.length})
          </button>
          <button
            onClick={() => setSubTab("ledger")}
            className={`px-3 py-1.5 rounded text-xs font-mono transition ${
              subTab === "ledger"
                ? "bg-terminal-card border border-terminal-border text-terminal-blue font-semibold shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary"
            }`}
          >
            Balance Ledger ({ledger.length})
          </button>
          <button
            onClick={() => setSubTab("analytics")}
            className={`px-3 py-1.5 rounded text-xs font-mono transition ${
              subTab === "analytics"
                ? "bg-terminal-card border border-terminal-border text-terminal-blue font-semibold shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary"
            }`}
          >
            Session & Edge Analytics
          </button>
        </div>

        {/* Filter controls */}
        <div className="flex items-center space-x-2 text-xs">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-2.5 top-2 text-terminal-muted" />
            <input
              type="text"
              value={filterSymbol}
              onChange={(e) => setFilterSymbol(e.target.value)}
              placeholder="Filter symbol (XAUUSD)..."
              className="bg-terminal-bg border border-terminal-border rounded pl-8 pr-2.5 py-1 text-terminal-primary focus:outline-none focus:border-terminal-blue text-xs font-mono"
            />
          </div>
          <select
            value={filterAccount}
            onChange={(e) => setFilterAccount(e.target.value)}
            className="bg-terminal-bg border border-terminal-border rounded px-2.5 py-1 text-terminal-primary focus:outline-none focus:border-terminal-blue text-xs font-mono"
          >
            <option value="">All Accounts</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>
                {a.account_label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
        </div>
      ) : subTab === "positions" ? (
        /* Reconstructed Trades Table */
        <div className="bg-terminal-surface border border-terminal-border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-terminal-card/80 border-b border-terminal-border text-terminal-muted font-mono uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Open Time (UTC)</th>
                <th className="py-2.5 px-3">Symbol</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Lots</th>
                <th className="py-2.5 px-3">Open</th>
                <th className="py-2.5 px-3">Close</th>
                <th className="py-2.5 px-3">Gross P&L</th>
                <th className="py-2.5 px-3">Comm / Swap</th>
                <th className="py-2.5 px-3">Net P&L</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terminal-borderSubtle font-mono">
              {filteredPositions.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-terminal-muted">
                    No trade positions recorded.
                  </td>
                </tr>
              ) : (
                filteredPositions.map((pos) => {
                  const net = parseFloat(pos.net_profit);
                  const isWin = net >= 0;
                  return (
                    <tr key={pos.id} className="hover:bg-terminal-hover/40 transition">
                      <td className="py-2 px-3 text-terminal-muted">{new Date(pos.open_time).toLocaleString()}</td>
                      <td className="py-2 px-3 font-bold text-terminal-primary">{pos.symbol}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            pos.direction === "BUY"
                              ? "bg-terminal-emerald/10 text-terminal-emerald border border-terminal-emerald/30"
                              : "bg-terminal-rose/10 text-terminal-rose border border-terminal-rose/30"
                          }`}
                        >
                          {pos.direction}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-terminal-primary">{parseFloat(pos.volume).toFixed(2)}</td>
                      <td className="py-2 px-3 text-terminal-muted">{parseFloat(pos.open_price).toFixed(2)}</td>
                      <td className="py-2 px-3 text-terminal-muted">{pos.close_price ? parseFloat(pos.close_price).toFixed(2) : "-"}</td>
                      <td className="py-2 px-3 text-terminal-primary">${parseFloat(pos.gross_profit).toFixed(2)}</td>
                      <td className="py-2 px-3 text-terminal-muted">
                        ${(parseFloat(pos.total_commission) + parseFloat(pos.total_swap)).toFixed(2)}
                      </td>
                      <td className={`py-2 px-3 font-bold ${isWin ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                        {isWin ? "+" : ""}${net.toFixed(2)}
                      </td>
                      <td className="py-2 px-3">
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-terminal-card border border-terminal-borderSubtle text-terminal-muted">
                          {pos.status}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-[10px] text-terminal-muted">{pos.source}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : subTab === "deals" ? (
        /* Raw Deals Table */
        <div className="bg-terminal-surface border border-terminal-border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-terminal-card/80 border-b border-terminal-border text-terminal-muted font-mono uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Deal Ticket</th>
                <th className="py-2.5 px-3">Time</th>
                <th className="py-2.5 px-3">Symbol</th>
                <th className="py-2.5 px-3">Type</th>
                <th className="py-2.5 px-3">Entry</th>
                <th className="py-2.5 px-3">Volume</th>
                <th className="py-2.5 px-3">Price</th>
                <th className="py-2.5 px-3">Comm</th>
                <th className="py-2.5 px-3">Swap</th>
                <th className="py-2.5 px-3">Profit</th>
                <th className="py-2.5 px-3">Comment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terminal-borderSubtle font-mono">
              {filteredDeals.length === 0 ? (
                <tr>
                  <td colSpan={11} className="py-8 text-center text-terminal-muted">
                    No MT5 deals found.
                  </td>
                </tr>
              ) : (
                filteredDeals.map((deal) => {
                  const p = parseFloat(deal.profit);
                  const isProfit = p >= 0;
                  return (
                    <tr key={deal.id} className="hover:bg-terminal-hover/40 transition">
                      <td className="py-2 px-3 text-terminal-blue font-bold">#{deal.deal_ticket}</td>
                      <td className="py-2 px-3 text-terminal-muted">{new Date(deal.time).toLocaleString()}</td>
                      <td className="py-2 px-3 text-terminal-primary">{deal.symbol || "-"}</td>
                      <td className="py-2 px-3 text-terminal-muted">{deal.deal_type}</td>
                      <td className="py-2 px-3 text-terminal-muted">{deal.entry_type}</td>
                      <td className="py-2 px-3 text-terminal-primary">{parseFloat(deal.volume).toFixed(2)}</td>
                      <td className="py-2 px-3 text-terminal-muted">{parseFloat(deal.price).toFixed(2)}</td>
                      <td className="py-2 px-3 text-terminal-muted">${parseFloat(deal.commission).toFixed(2)}</td>
                      <td className="py-2 px-3 text-terminal-muted">${parseFloat(deal.swap).toFixed(2)}</td>
                      <td className={`py-2 px-3 font-semibold ${isProfit ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                        {isProfit ? "+" : ""}${p.toFixed(2)}
                      </td>
                      <td className="py-2 px-3 text-terminal-muted truncate max-w-[150px]">{deal.comment || "-"}</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : subTab === "ledger" ? (
        /* Balance Ledger Table */
        <div className="bg-terminal-surface border border-terminal-border rounded-lg overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-terminal-card/80 border-b border-terminal-border text-terminal-muted font-mono uppercase text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Entry Type</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Reason / Description</th>
                <th className="py-2.5 px-3">Audit Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terminal-borderSubtle font-mono">
              {ledger.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-terminal-muted">
                    No balance adjustments recorded.
                  </td>
                </tr>
              ) : (
                ledger.map((entry) => {
                  const isDeposit = entry.entry_type === "DEPOSIT" || entry.entry_type === "CREDIT";
                  return (
                    <tr key={entry.id} className="hover:bg-terminal-hover/40 transition">
                      <td className="py-2 px-3 text-terminal-muted">{new Date(entry.timestamp).toLocaleString()}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] ${
                            isDeposit
                              ? "bg-terminal-emerald/10 text-terminal-emerald border border-terminal-emerald/30"
                              : "bg-terminal-rose/10 text-terminal-rose border border-terminal-rose/30"
                          }`}
                        >
                          {entry.entry_type}
                        </span>
                      </td>
                      <td className={`py-2 px-3 font-bold ${isDeposit ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                        {isDeposit ? "+" : "-"}${parseFloat(entry.amount).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </td>
                      <td className="py-2 px-3 text-terminal-primary">{entry.reason}</td>
                      <td className="py-2 px-3 text-terminal-muted text-[10px]">{entry.id.slice(0, 8)}...</td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      ) : (
        /* Edge & Session Analytics View */
        <div className="space-y-4">
          {analyticsLoading ? (
            <div className="flex justify-center py-12">
              <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
            </div>
          ) : !analyticsData ? (
            <div className="p-6 bg-terminal-surface border border-terminal-border rounded text-center text-terminal-muted text-xs">
              No analytics data available yet.
            </div>
          ) : (
            <>
              {/* Session Edge Grid */}
              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-terminal-primary uppercase tracking-wider font-mono">
                  Trading Session Performance (UTC)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {analyticsData.sessions?.map((sess: any) => {
                    const isWin = sess.pnl >= 0;
                    return (
                      <div key={sess.session} className="p-3 bg-terminal-surface border border-terminal-border rounded-lg space-y-1.5">
                        <div className="text-[11px] font-semibold text-terminal-primary truncate">{sess.session}</div>
                        <div className="flex justify-between items-baseline font-mono">
                          <span className="text-[10px] text-terminal-muted">{sess.trades} Trades</span>
                          <span className={`text-xs font-bold ${isWin ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                            {isWin ? "+" : ""}${sess.pnl.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px] text-terminal-muted font-mono pt-1 border-t border-terminal-borderSubtle">
                          <span>Win Rate: <strong className="text-terminal-primary">{sess.win_rate}%</strong></span>
                          <span>PF: <strong className="text-terminal-primary">{sess.profit_factor}</strong></span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Day of Week & Direction Edge */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Day of Week */}
                <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg space-y-3">
                  <h4 className="text-xs font-semibold text-terminal-primary uppercase tracking-wider font-mono">
                    Performance by Day of Week
                  </h4>
                  <div className="space-y-2 font-mono text-xs">
                    {analyticsData.days_of_week?.map((d: any) => (
                      <div key={d.day} className="flex items-center justify-between py-1 border-b border-terminal-borderSubtle last:border-none">
                        <span className="text-terminal-muted w-24">{d.day}</span>
                        <span className="text-terminal-muted text-[11px]">{d.trades} trades</span>
                        <span className="text-terminal-primary font-medium">{d.win_rate}% WR</span>
                        <span className={`font-bold w-20 text-right ${d.pnl >= 0 ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                          {d.pnl >= 0 ? "+" : ""}${d.pnl.toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Duration & Discipline */}
                <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg space-y-3">
                  <h4 className="text-xs font-semibold text-terminal-primary uppercase tracking-wider font-mono">
                    Holding Duration & Discipline Score
                  </h4>
                  <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                    <div className="p-3 bg-terminal-bg border border-terminal-borderSubtle rounded">
                      <span className="text-[10px] text-terminal-muted block">Avg Winning Hold</span>
                      <span className="text-sm font-bold text-terminal-emerald">
                        {analyticsData.holding_time?.avg_win_duration_minutes} min
                      </span>
                    </div>
                    <div className="p-3 bg-terminal-bg border border-terminal-borderSubtle rounded">
                      <span className="text-[10px] text-terminal-muted block">Avg Losing Hold</span>
                      <span className="text-sm font-bold text-terminal-rose">
                        {analyticsData.holding_time?.avg_loss_duration_minutes} min
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-terminal-card border border-terminal-borderSubtle rounded text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] text-terminal-muted">Execution Discipline:</span>
                      <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded ${
                        analyticsData.holding_time?.discipline_score === "EXCELLENT"
                          ? "bg-terminal-emerald/10 text-terminal-emerald border border-terminal-emerald/30"
                          : "bg-terminal-amber/10 text-terminal-amber border border-terminal-amber/30"
                      }`}>
                        {analyticsData.holding_time?.discipline_score}
                      </span>
                    </div>
                    <p className="text-[10px] text-terminal-muted pt-1">
                      {analyticsData.holding_time?.discipline_score === "EXCELLENT"
                        ? "Losses are cut expeditiously without letting underwater positions drag down account equity."
                        : "Losing trades are being held significantly longer than winners. Consider tightening stop execution."}
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Manual Trade Modal */}
      {isManualTradeOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-lg w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">Record Manual Trade</h3>
              <button onClick={() => setIsManualTradeOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateManualTrade} className="space-y-3 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Target Account</label>
                <select
                  value={tradeAccount}
                  onChange={(e) => setTradeAccount(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  required
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_label} ({a.currency})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Symbol</label>
                  <input
                    type="text"
                    value={tradeSymbol}
                    onChange={(e) => setTradeSymbol(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Direction</label>
                  <select
                    value={tradeDirection}
                    onChange={(e) => setTradeDirection(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  >
                    <option value="BUY">BUY</option>
                    <option value="SELL">SELL</option>
                  </select>
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Volume (Lots)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tradeVolume}
                    onChange={(e) => setTradeVolume(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Open Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tradeOpenPrice}
                    onChange={(e) => setTradeOpenPrice(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Close Price</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tradeClosePrice}
                    onChange={(e) => setTradeClosePrice(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Gross Profit ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tradeGrossProfit}
                    onChange={(e) => setTradeGrossProfit(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Commission ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tradeCommission}
                    onChange={(e) => setTradeCommission(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  />
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Swap ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={tradeSwap}
                    onChange={(e) => setTradeSwap(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Trade Journal Notes</label>
                <textarea
                  value={tradeNotes}
                  onChange={(e) => setTradeNotes(e.target.value)}
                  placeholder="Strategy setup, execution quality, emotional discipline..."
                  rows={2}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-terminal-border">
                <button
                  type="button"
                  onClick={() => setIsManualTradeOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={manualLoading}
                  className="px-3.5 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {manualLoading ? "Recording..." : "Save Trade Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Balance Ledger Adjustment Modal */}
      {isLedgerOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-terminal-surface border border-terminal-border rounded-lg max-w-md w-full p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-terminal-border pb-3">
              <h3 className="text-sm font-semibold text-terminal-primary">Add Balance Adjustment</h3>
              <button onClick={() => setIsLedgerOpen(false)} className="text-terminal-muted hover:text-terminal-primary">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddLedger} className="space-y-3 text-xs">
              <div>
                <label className="block text-terminal-muted mb-1">Target Account</label>
                <select
                  value={ledgerAccount}
                  onChange={(e) => setLedgerAccount(e.target.value)}
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  required
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.account_label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-terminal-muted mb-1">Entry Type</label>
                  <select
                    value={ledgerType}
                    onChange={(e) => setLedgerType(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                  >
                    <option value="DEPOSIT">DEPOSIT</option>
                    <option value="WITHDRAWAL">WITHDRAWAL</option>
                    <option value="CREDIT">CREDIT</option>
                    <option value="CORRECTION">CORRECTION</option>
                    <option value="RESET_FEE">RESET_FEE</option>
                  </select>
                </div>
                <div>
                  <label className="block text-terminal-muted mb-1">Amount</label>
                  <input
                    type="number"
                    step="0.01"
                    value={ledgerAmount}
                    onChange={(e) => setLedgerAmount(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-terminal-muted mb-1">Reason / Reference</label>
                <input
                  type="text"
                  value={ledgerReason}
                  onChange={(e) => setLedgerReason(e.target.value)}
                  placeholder="e.g. Account reset balance injection or wire transfer"
                  className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-1.5 text-terminal-primary focus:outline-none focus:border-terminal-blue"
                  required
                />
              </div>

              <div className="p-3 bg-terminal-card border border-terminal-borderSubtle rounded text-[11px] text-terminal-muted">
                ℹ️ Balance adjustments update recorded account balance without distorting trading win-rate or gross strategy P&L.
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-terminal-border">
                <button
                  type="button"
                  onClick={() => setIsLedgerOpen(false)}
                  className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={ledgerLoading}
                  className="px-3.5 py-1.5 bg-terminal-emerald hover:bg-terminal-emerald/90 text-white rounded font-medium disabled:opacity-50"
                >
                  {ledgerLoading ? "Recording..." : "Save Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

