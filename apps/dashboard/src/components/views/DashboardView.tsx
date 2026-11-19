"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  Layers,
  ArrowDownLeft,
  Wallet,
  ShieldAlert,
  Percent,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { DashboardSummary, DashboardAccountCard } from "@/types";
import { fetchApi } from "@/lib/api";
import { NavTab } from "../Sidebar";

interface DashboardViewProps {
  onNavigate: (tab: NavTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState<string>("USD");

  const loadSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<DashboardSummary>("/dashboard/summary");
      setData(res);
      if (res.currencies && res.currencies.length > 0) {
        setSelectedCurrency(res.currencies[0].currency);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load dashboard summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSummary();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center space-y-3">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
          <p className="text-xs text-terminal-muted font-mono">Loading Amar Trading OS metrics...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-6 bg-terminal-rose/10 border border-terminal-rose/30 rounded-lg text-terminal-primary">
        <div className="flex items-center space-x-2 text-terminal-rose mb-2">
          <AlertTriangle className="w-5 h-5" />
          <h3 className="text-sm font-semibold">Error Loading Dashboard</h3>
        </div>
        <p className="text-xs text-terminal-muted">{error || "No data received"}</p>
        <button
          onClick={loadSummary}
          className="mt-4 px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-xs"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  const currStats = data.currencies.find((c) => c.currency === selectedCurrency) || data.currencies[0];
  const netPnlNum = currStats ? parseFloat(currStats.net_pnl) : 0;
  const isPnlPositive = netPnlNum >= 0;

  return (
    <div className="space-y-6">
      {/* Top Banner / Currency Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-terminal-surface border border-terminal-border">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-lg font-semibold text-terminal-primary">Trading Control Center</h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-blue/20 text-terminal-blue border border-terminal-blue/40">
              SINGLE-USER OS
            </span>
          </div>
          <p className="text-xs text-terminal-muted mt-0.5">
            Real-time balance, challenge targets, drawdown guard, and payout ledger.
          </p>
        </div>

        {/* Currency Tabs */}
        <div className="flex items-center space-x-2 bg-terminal-bg p-1 rounded-md border border-terminal-borderSubtle">
          <span className="text-[11px] text-terminal-muted px-2 font-mono">Currency:</span>
          {data.currencies.map((c) => (
            <button
              key={c.currency}
              onClick={() => setSelectedCurrency(c.currency)}
              className={`px-2.5 py-1 text-xs font-mono rounded ${
                selectedCurrency === c.currency
                  ? "bg-terminal-card text-terminal-primary border border-terminal-border shadow-sm font-medium"
                  : "text-terminal-muted hover:text-terminal-primary"
              }`}
            >
              {c.currency}
            </button>
          ))}
        </div>
      </div>

      {/* Primary KPI Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Tracked Equity */}
        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg relative overflow-hidden">
          <div className="flex items-center justify-between text-terminal-muted mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Total Recorded Equity</span>
            <Wallet className="w-4 h-4 text-terminal-blue" />
          </div>
          <div className="text-xl font-bold font-mono text-terminal-primary">
            ${currStats ? parseFloat(currStats.current_equity).toLocaleString("en-US", { minimumFractionDigits: 2 }) : "0.00"}
          </div>
          <div className="mt-2 text-[11px] text-terminal-muted flex items-center justify-between font-mono">
            <span>Starting: ${currStats ? parseFloat(currStats.starting_balance).toLocaleString("en-US", { minimumFractionDigits: 0 }) : "0"}</span>
            <span className={isPnlPositive ? "text-terminal-emerald font-semibold" : "text-terminal-rose font-semibold"}>
              {isPnlPositive ? "+" : ""}${netPnlNum.toLocaleString("en-US", { minimumFractionDigits: 2 })}
            </span>
          </div>
        </div>

        {/* Active Challenges & Phase Progress */}
        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <div className="flex items-center justify-between text-terminal-muted mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Active Challenges</span>
            <Layers className="w-4 h-4 text-terminal-amber" />
          </div>
          <div className="text-xl font-bold font-mono text-terminal-primary">
            {currStats?.active_challenges || 0}{" "}
            <span className="text-xs font-normal text-terminal-muted font-sans">
              / {currStats?.total_accounts || 0} Accounts
            </span>
          </div>
          <div className="mt-2 text-[11px] text-terminal-muted flex items-center justify-between font-mono">
            <span>Funded: {currStats?.funded_accounts || 0}</span>
            <button
              onClick={() => onNavigate("accounts")}
              className="text-terminal-blue hover:underline flex items-center gap-0.5 text-[10px]"
            >
              Manage <ExternalLink className="w-2.5 h-2.5" />
            </button>
          </div>
        </div>

        {/* Payouts: Separated Requested vs Received */}
        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <div className="flex items-center justify-between text-terminal-muted mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Payouts (Received)</span>
            <ArrowDownLeft className="w-4 h-4 text-terminal-emerald" />
          </div>
          <div className="text-xl font-bold font-mono text-terminal-emerald">
            ${data.payouts.received_total.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-[11px] text-terminal-muted flex items-center justify-between font-mono">
            <span className="text-terminal-amber">Pending: ${data.payouts.pending_total.toLocaleString("en-US", { minimumFractionDigits: 0 })}</span>
            <span>Req: ${data.payouts.requested_total.toLocaleString("en-US", { minimumFractionDigits: 0 })}</span>
          </div>
        </div>

        {/* Expenses vs Trading Result */}
        <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg">
          <div className="flex items-center justify-between text-terminal-muted mb-2">
            <span className="text-xs font-medium uppercase tracking-wider">Trading Expenses</span>
            <ShieldAlert className="w-4 h-4 text-terminal-rose" />
          </div>
          <div className="text-xl font-bold font-mono text-terminal-rose">
            ${data.expenses.total_expenses.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </div>
          <div className="mt-2 text-[11px] text-terminal-muted flex items-center justify-between font-mono">
            <span>Win Rate: {data.trading_stats.win_rate}%</span>
            <span>Trades: {data.trading_stats.closed_trades_count}</span>
          </div>
        </div>
      </div>

      {/* Account Cards Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h3 className="text-sm font-semibold text-terminal-primary">Tracked Accounts & Prop Challenges</h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-card border border-terminal-borderSubtle text-terminal-muted">
              {data.accounts.length} Active
            </span>
          </div>
          <button
            onClick={() => onNavigate("accounts")}
            className="text-xs text-terminal-blue hover:text-terminal-blue/80 font-medium transition"
          >
            + Create / Link Account
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {data.accounts.map((acc) => {
            const isProfit = acc.net_pnl >= 0;
            const isDemo = acc.account_label.toUpperCase().includes("DEMO");
            return (
              <div
                key={acc.id}
                className="p-4 bg-terminal-surface hover:bg-terminal-hover/40 border border-terminal-border rounded-lg transition space-y-3 relative overflow-hidden"
              >
                {/* Header row */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <span className="text-xs font-semibold text-terminal-primary">{acc.account_label}</span>
                      {isDemo && (
                        <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-terminal-amber/20 text-terminal-amber border border-terminal-amber/40">
                          DEMO
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-2 mt-0.5 text-[11px] text-terminal-muted font-mono">
                      <span>{acc.firm_name}</span>
                      <span>•</span>
                      <span>#{acc.login_masked}</span>
                    </div>
                  </div>

                  {/* Phase & Risk Badge */}
                  <div className="flex flex-col items-end space-y-1">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                        acc.current_phase === "Funded"
                          ? "bg-terminal-emerald/20 text-terminal-emerald border border-terminal-emerald/40"
                          : acc.current_phase === "Failed"
                          ? "bg-terminal-rose/20 text-terminal-rose border border-terminal-rose/40"
                          : "bg-terminal-blue/20 text-terminal-blue border border-terminal-blue/40"
                      }`}
                    >
                      {acc.current_phase}
                    </span>
                    <span
                      className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${
                        acc.risk_level === "SAFE"
                          ? "text-terminal-emerald bg-terminal-emerald/10"
                          : acc.risk_level === "WARNING"
                          ? "text-terminal-amber bg-terminal-amber/10"
                          : "text-terminal-rose bg-terminal-rose/10"
                      }`}
                    >
                      {acc.risk_level}
                    </span>
                  </div>
                </div>

                {/* Balances */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-terminal-borderSubtle">
                  <div>
                    <span className="text-[10px] text-terminal-muted uppercase">Equity</span>
                    <div className="text-sm font-bold font-mono text-terminal-primary">
                      ${acc.current_equity.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                  <div>
                    <span className="text-[10px] text-terminal-muted uppercase">Net P&L</span>
                    <div className={`text-sm font-bold font-mono ${isProfit ? "text-terminal-emerald" : "text-terminal-rose"}`}>
                      {isProfit ? "+" : ""}${acc.net_pnl.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                    </div>
                  </div>
                </div>

                {/* Target Progress Bar (if evaluation) */}
                {acc.target_amount > 0 && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-terminal-muted font-mono">
                      <span>Target: ${acc.target_amount.toLocaleString()}</span>
                      <span>{acc.target_progress_pct.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-terminal-bg h-1.5 rounded-full overflow-hidden border border-terminal-borderSubtle">
                      <div
                        className="bg-terminal-blue h-full rounded-full transition-all"
                        style={{ width: `${Math.min(100, Math.max(0, acc.target_progress_pct))}%` }}
                      ></div>
                    </div>
                  </div>
                )}

                {/* Daily & Max Loss Limits */}
                <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-terminal-bg/50 p-2 rounded border border-terminal-borderSubtle">
                  <div>
                    <span className="text-terminal-muted">Daily Loss Limit:</span>
                    <div className="text-terminal-primary font-medium mt-0.5">
                      ${acc.daily_loss_used_amount.toFixed(0)} / ${acc.daily_loss_limit_amount.toFixed(0)}
                    </div>
                    <div className="text-terminal-muted text-[9px]">({acc.daily_loss_usage_pct.toFixed(1)}% used)</div>
                  </div>
                  <div>
                    <span className="text-terminal-muted">Max Loss Limit:</span>
                    <div className="text-terminal-primary font-medium mt-0.5">
                      ${acc.max_loss_used_amount.toFixed(0)} / ${acc.max_loss_limit_amount.toFixed(0)}
                    </div>
                    <div className="text-terminal-muted text-[9px]">({acc.max_loss_usage_pct.toFixed(1)}% used)</div>
                  </div>
                </div>

                {/* Quick actions */}
                <div className="flex items-center justify-between pt-1 text-xs">
                  <span className="text-[10px] text-terminal-muted">
                    {acc.is_mt5_linked ? "MT5 Sync Ready" : "Manual Record"}
                  </span>
                  <button
                    onClick={() => onNavigate("risk")}
                    className="text-terminal-blue hover:text-terminal-primary transition text-[11px] font-medium"
                  >
                    View Risk →
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Quick Access Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
        <button
          onClick={() => onNavigate("import")}
          className="p-3 bg-terminal-surface hover:bg-terminal-hover border border-terminal-border rounded-lg text-left transition flex items-center space-x-3"
        >
          <div className="p-2 rounded bg-terminal-blue/10 text-terminal-blue">
            <ArrowDownLeft className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-terminal-primary">Import MT5 History CSV</div>
            <div className="text-[11px] text-terminal-muted">Upload & reconcile broker deals</div>
          </div>
        </button>

        <button
          onClick={() => onNavigate("journal")}
          className="p-3 bg-terminal-surface hover:bg-terminal-hover border border-terminal-border rounded-lg text-left transition flex items-center space-x-3"
        >
          <div className="p-2 rounded bg-terminal-emerald/10 text-terminal-emerald">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-terminal-primary">Trade Journal</div>
            <div className="text-[11px] text-terminal-muted">Reconstructed positions & manual logs</div>
          </div>
        </button>

        <button
          onClick={() => onNavigate("strategies")}
          className="p-3 bg-terminal-surface hover:bg-terminal-hover border border-terminal-border rounded-lg text-left transition flex items-center space-x-3"
        >
          <div className="p-2 rounded bg-terminal-purple/10 text-terminal-purple">
            <Percent className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-semibold text-terminal-primary">Strategy Lab & Backtest</div>
            <div className="text-[11px] text-terminal-muted">Historical simulation & bot tracking</div>
          </div>
        </button>
      </div>
    </div>
  );
};

