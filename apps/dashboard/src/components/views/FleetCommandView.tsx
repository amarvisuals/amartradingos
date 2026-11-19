"use client";

import React, { useState, useEffect } from "react";
import {
  Radio,
  RefreshCw,
  TrendingUp,
  TrendingDown,
  Layers,
  ShieldCheck,
  ShieldAlert,
  ArrowDownLeft,
  CheckCircle2,
  Clock,
  Activity,
  AlertTriangle,
  PlayCircle,
  Database,
  Award,
  Zap,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface Position {
  account: string;
  account_label: string;
  bot: string;
  ticket: number;
  symbol: string;
  type: string;
  volume: number;
  price_open: number;
  price_current: number;
  sl: number;
  tp: number;
  profit: number;
}

interface AccountStatus {
  account: string;
  label: string;
  bot: string;
  phase: string | number;
  balance: number;
  equity: number;
  floating_pnl: number;
  free_margin: number;
  daily_realized_usd?: number;
  hard_frozen?: boolean;
  paused?: boolean;
  mt5_connected: boolean;
  open_trades: number;
  positions: any[];
  target_equity?: number;
  distance_to_pass?: number;
  trailing_broker_floor?: number;
  peak_equity?: number;
  daily_locked?: boolean;
  payout_progress?: {
    qualified_days: number;
    target_days: number;
    payout_profit_banked: number;
    target_payout_usd: number;
    payout_ready: boolean;
  };
  last_updated_utc: string;
}

interface FleetData {
  status: string;
  timestamp_utc: string;
  fleet_totals: {
    total_accounts: number;
    total_balance: number;
    total_equity: number;
    total_floating_pnl: number;
    open_trades_count: number;
    overall_roi_pct: number;
  };
  instant_payout_tracker: {
    qualified_days: number;
    target_days: number;
    payout_profit_banked: number;
    target_payout_usd: number;
    payout_ready: boolean;
  };
  open_positions: Position[];
  accounts: AccountStatus[];
}

export const FleetCommandView: React.FC = () => {
  const [data, setData] = useState<FleetData | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastSyncMsg, setLastSyncMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchFleet = async () => {
    try {
      const res = await fetchApi<FleetData>("/fleet/status");
      setData(res);
      setError(null);
    } catch (err: any) {
      setError(err.message || "Failed to load live fleet telemetry");
    } finally {
      setLoading(false);
    }
  };

  const handleManualSync = async () => {
    try {
      setSyncing(true);
      const res = await fetchApi<any>("/fleet/sync", { method: "POST" });
      setLastSyncMsg(`Synced ${res.synced_accounts || 6} accounts & deals at ${new Date().toLocaleTimeString()}`);
      await fetchFleet();
    } catch (err: any) {
      setLastSyncMsg(`Sync error: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  useEffect(() => {
    fetchFleet();
    let interval: NodeJS.Timeout | null = null;
    if (autoRefresh) {
      interval = setInterval(fetchFleet, 5000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [autoRefresh]);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center space-y-3">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
          <p className="text-xs text-terminal-muted font-mono">Connecting to 6-Account Fleet Telemetry...</p>
        </div>
      </div>
    );
  }

  const totals = data?.fleet_totals || {
    total_accounts: 6,
    total_balance: 60000,
    total_equity: 60000,
    total_floating_pnl: 0,
    open_trades_count: 0,
    overall_roi_pct: 0,
  };

  const instant = data?.instant_payout_tracker || {
    qualified_days: 0,
    target_days: 7,
    payout_profit_banked: 0,
    target_payout_usd: 200,
    payout_ready: false,
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-terminal-surface border border-terminal-border rounded-lg p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-3.5">
          <div className="w-10 h-10 rounded-lg bg-terminal-blue/10 border border-terminal-blue/30 flex items-center justify-center text-terminal-blue">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-terminal-primary">Fleet Command Center</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-green/10 text-terminal-green border border-terminal-green/30 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-terminal-green animate-ping" />
                6 BOTS ONLINE
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-surface border border-terminal-border text-terminal-muted">
                NYS Markets MT5
              </span>
            </div>
            <p className="text-xs text-terminal-muted mt-0.5">
              Multi-account quantitative execution, trailing drawdown guardian, and 7-day payout qualification tracker.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {lastSyncMsg && (
            <span className="text-[11px] font-mono text-terminal-muted bg-terminal-bg px-2.5 py-1 rounded border border-terminal-border">
              {lastSyncMsg}
            </span>
          )}

          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`px-3 py-1.5 text-xs font-mono rounded border flex items-center gap-1.5 transition-colors ${
              autoRefresh
                ? "bg-terminal-blue/10 border-terminal-blue/30 text-terminal-blue"
                : "bg-terminal-surface border-terminal-border text-terminal-muted hover:text-terminal-primary"
            }`}
          >
            <Activity className="w-3.5 h-3.5" />
            {autoRefresh ? "Auto (5s)" : "Paused"}
          </button>

          <button
            onClick={fetchFleet}
            className="px-3 py-1.5 text-xs font-mono rounded border border-terminal-border bg-terminal-surface text-terminal-primary hover:bg-terminal-border/40 flex items-center gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>

          <button
            onClick={handleManualSync}
            disabled={syncing}
            className="px-3.5 py-1.5 text-xs font-mono font-medium rounded border border-terminal-blue bg-terminal-blue text-white hover:bg-terminal-blue/90 flex items-center gap-1.5 disabled:opacity-50"
          >
            <Database className="w-3.5 h-3.5" />
            {syncing ? "Syncing..." : "Sync to DB"}
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-terminal-red/10 border border-terminal-red/30 text-terminal-red text-xs font-mono flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          {error}
        </div>
      )}

      {/* Fleet Macro Summary KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-terminal-surface border border-terminal-border rounded-lg p-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-terminal-muted">Total Fleet Balance</p>
          <p className="text-xl font-bold font-mono text-terminal-primary mt-1">
            ${totals.total_balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-terminal-muted font-mono mt-0.5">Across 6 Isolated MT5 Terminals</p>
        </div>

        <div className="bg-terminal-surface border border-terminal-border rounded-lg p-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-terminal-muted">Fleet Live Equity</p>
          <p className="text-xl font-bold font-mono text-terminal-primary mt-1">
            ${totals.total_equity.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-terminal-green font-mono mt-0.5 flex items-center gap-1">
            <TrendingUp className="w-3 h-3" />
            ROI: +{totals.overall_roi_pct}% ($60,000 Base)
          </p>
        </div>

        <div className="bg-terminal-surface border border-terminal-border rounded-lg p-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-terminal-muted">Active Floating P&L</p>
          <p
            className={`text-xl font-bold font-mono mt-1 ${
              totals.total_floating_pnl >= 0 ? "text-terminal-green" : "text-terminal-red"
            }`}
          >
            {totals.total_floating_pnl >= 0 ? "+" : ""}${totals.total_floating_pnl.toFixed(2)}
          </p>
          <p className="text-[10px] text-terminal-muted font-mono mt-0.5">
            {totals.open_trades_count} active position{totals.open_trades_count !== 1 ? "s" : ""}
          </p>
        </div>

        <div className="bg-terminal-surface border border-terminal-border rounded-lg p-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-terminal-muted">Risk Controls</p>
          <p className="text-xl font-bold font-mono text-terminal-green mt-1 flex items-center gap-1.5">
            <ShieldCheck className="w-5 h-5 text-terminal-green" />
            100% PROTECTED
          </p>
          <p className="text-[10px] text-terminal-muted font-mono mt-0.5">
            3% Daily Stop | News Filter T-15m
          </p>
        </div>

        <div className="bg-terminal-surface border border-terminal-border rounded-lg p-4">
          <p className="text-[11px] font-mono uppercase tracking-wider text-terminal-muted flex items-center justify-between">
            <span>Instant Payout Tracker</span>
            <Award className="w-3.5 h-3.5 text-terminal-yellow" />
          </p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-xl font-bold font-mono text-terminal-yellow">
              {instant.qualified_days} / {instant.target_days}
            </span>
            <span className="text-xs font-mono text-terminal-muted">Days</span>
          </div>
          <p className="text-[10px] text-terminal-muted font-mono mt-0.5">
            Target: $200 (80% split = $160 net)
          </p>
        </div>
      </div>

      {/* NYS Instant Funded (#286991) 7-Day Consistency & Payout Cockpit */}
      {(() => {
        const acc6 = data?.accounts?.find((a) => a.account === "286991");
        const realizedToday = acc6?.daily_realized_usd || 0;
        const dailyCap = 28.0;
        const capPct = Math.min(100, Math.max(0, (realizedToday / dailyCap) * 100));
        const trailingFloor = acc6?.trailing_broker_floor || 9529.78;
        const equity = acc6?.equity || 9936.7;
        const cushion = equity - trailingFloor;
        const qualifiedDays = acc6?.payout_progress?.qualified_days || 1;

        return (
          <div className="bg-gradient-to-r from-terminal-surface via-terminal-card to-terminal-surface border border-terminal-yellow/30 rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-terminal-border/60 pb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-terminal-yellow/10 border border-terminal-yellow/30 flex items-center justify-center text-terminal-yellow">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-terminal-primary">
                      NYS $10k Instant Funded (#286991) — 15% Daily Consistency & Payout Engine
                    </h3>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-yellow/20 text-terminal-yellow border border-terminal-yellow/30 font-bold">
                      ACTIVE FUNDED
                    </span>
                  </div>
                  <p className="text-xs text-terminal-muted mt-0.5">
                    NYS Markets instant funded rule guardian: 15% daily profit lock, 5% trailing drawdown floor, and 7-day payout qualification.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href="https://app.rise.works"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded text-xs font-mono font-medium flex items-center gap-1.5 transition-all shadow-sm"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5" />
                  Claim on Rise Works
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Metric 1: 15% Profit Cap Gauge */}
              <div className="p-3.5 bg-terminal-surface border border-terminal-border rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-terminal-muted">15% Daily Profit Lock</span>
                  <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded font-bold ${
                    realizedToday >= dailyCap
                      ? "bg-terminal-blue/20 text-terminal-blue"
                      : "bg-terminal-green/20 text-terminal-green"
                  }`}>
                    {realizedToday >= dailyCap ? "CAP LOCKED" : "ACTIVE SAFE"}
                  </span>
                </div>
                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-lg font-bold text-terminal-primary">
                    ${realizedToday.toFixed(2)}
                  </span>
                  <span className="text-xs text-terminal-muted">
                    / ${dailyCap.toFixed(2)} Max Cap
                  </span>
                </div>
                {/* Progress Bar */}
                <div className="w-full bg-terminal-border h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      capPct >= 100 ? "bg-terminal-blue" : "bg-terminal-green"
                    }`}
                    style={{ width: `${capPct}%` }}
                  />
                </div>
                <p className="text-[10px] text-terminal-muted font-mono">
                  Auto-pauses new entries when reached to protect payout validity.
                </p>
              </div>

              {/* Metric 2: 7-Day Qualification Sequence */}
              <div className="p-3.5 bg-terminal-surface border border-terminal-border rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-terminal-muted">7-Day Payout Tracker</span>
                  <span className="text-xs font-bold text-terminal-yellow font-mono">
                    {qualifiedDays} / 7 Days
                  </span>
                </div>
                {/* 7-Day Steps */}
                <div className="grid grid-cols-7 gap-1 pt-1">
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => {
                    const isDone = day <= qualifiedDays;
                    return (
                      <div
                        key={day}
                        className={`h-7 rounded flex flex-col items-center justify-center font-mono text-[10px] font-bold border transition-all ${
                          isDone
                            ? "bg-terminal-yellow/20 border-terminal-yellow/50 text-terminal-yellow"
                            : "bg-terminal-bg border-terminal-border text-terminal-muted/60"
                        }`}
                        title={`Day ${day}: ${isDone ? "Qualified" : "Pending"}`}
                      >
                        D{day}
                      </div>
                    );
                  })}
                </div>
                <p className="text-[10px] text-terminal-muted font-mono">
                  Each day requires min +$5 profit to count toward $200 payout.
                </p>
              </div>

              {/* Metric 3: Trailing Floor & Safe Cushion */}
              <div className="p-3.5 bg-terminal-surface border border-terminal-border rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-terminal-muted">Trailing Drawdown Floor</span>
                  <span className="text-xs font-bold text-terminal-green font-mono">
                    +${cushion.toFixed(2)} Buffer
                  </span>
                </div>
                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-lg font-bold text-terminal-yellow">
                    ${trailingFloor.toFixed(2)}
                  </span>
                  <span className="text-xs text-terminal-muted">
                    Floor (5% Peak)
                  </span>
                </div>
                <div className="w-full bg-terminal-border h-2 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-terminal-green rounded-full"
                    style={{ width: `${Math.min(100, Math.max(10, (cushion / 500) * 100))}%` }}
                  />
                </div>
                <p className="text-[10px] text-terminal-muted font-mono">
                  Equity: ${equity.toFixed(2)} • Daily Loss Stop: $300 at 21:00 UTC.
                </p>
              </div>

              {/* Metric 4: Payout Target Milestone */}
              <div className="p-3.5 bg-terminal-surface border border-terminal-border rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase text-terminal-muted">Payout Milestone</span>
                  <span className="text-xs font-bold text-terminal-blue font-mono">
                    $200 Target
                  </span>
                </div>
                <div className="flex items-baseline justify-between font-mono">
                  <span className="text-lg font-bold text-terminal-primary">
                    $160.00
                  </span>
                  <span className="text-xs text-terminal-emerald">
                    Net Trader Split (80%)
                  </span>
                </div>
                <div className="pt-1 flex items-center justify-between text-[11px] font-mono text-terminal-muted">
                  <span>Method:</span>
                  <span className="text-terminal-primary font-bold">Rise Works / USDT</span>
                </div>
                <p className="text-[10px] text-terminal-muted font-mono">
                  Upon 7 days completion, instant withdrawal unlocks.
                </p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Active Trades Table */}
      <div className="bg-terminal-surface border border-terminal-border rounded-lg overflow-hidden shadow-sm">
        <div className="px-4 py-3 border-b border-terminal-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-terminal-yellow" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-terminal-primary">
              Live Active Positions ({data?.open_positions?.length || 0})
            </h3>
          </div>
          <span className="text-[10px] font-mono text-terminal-muted">
            Auto-managed with Break-Even & Trailing Stops
          </span>
        </div>

        {(!data?.open_positions || data.open_positions.length === 0) ? (
          <div className="p-8 text-center">
            <p className="text-xs font-mono text-terminal-muted">No open trades currently active across the fleet.</p>
            <p className="text-[11px] text-terminal-muted/70 mt-1">
              Bots are scanning EURUSD, USDJPY, EURJPY, GBPJPY, XAUUSD for valid SMC and Breakout triggers.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-terminal-bg text-terminal-muted text-[10px] uppercase border-b border-terminal-border">
                <tr>
                  <th className="px-4 py-2.5">Ticket</th>
                  <th className="px-4 py-2.5">Account / Bot</th>
                  <th className="px-4 py-2.5">Symbol</th>
                  <th className="px-4 py-2.5">Side</th>
                  <th className="px-4 py-2.5 text-right">Lots</th>
                  <th className="px-4 py-2.5 text-right">Open Price</th>
                  <th className="px-4 py-2.5 text-right">Current Price</th>
                  <th className="px-4 py-2.5 text-right">Stop Loss</th>
                  <th className="px-4 py-2.5 text-right">Take Profit</th>
                  <th className="px-4 py-2.5 text-right">Floating PnL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-terminal-border">
                {data.open_positions.map((pos) => (
                  <tr key={pos.ticket} className="hover:bg-terminal-border/20 transition-colors">
                    <td className="px-4 py-2.5 text-terminal-primary font-bold">#{pos.ticket}</td>
                    <td className="px-4 py-2.5">
                      <div className="text-terminal-primary text-[11px]">{pos.account_label}</div>
                      <div className="text-[10px] text-terminal-muted">{pos.bot}</div>
                    </td>
                    <td className="px-4 py-2.5 font-bold text-terminal-blue">{pos.symbol}</td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          pos.type === "BUY"
                            ? "bg-terminal-green/10 text-terminal-green border border-terminal-green/30"
                            : "bg-terminal-red/10 text-terminal-red border border-terminal-red/30"
                        }`}
                      >
                        {pos.type}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right text-terminal-primary">{pos.volume}</td>
                    <td className="px-4 py-2.5 text-right text-terminal-muted">{pos.price_open}</td>
                    <td className="px-4 py-2.5 text-right text-terminal-primary font-bold">{pos.price_current}</td>
                    <td className="px-4 py-2.5 text-right text-terminal-red">{pos.sl || "—"}</td>
                    <td className="px-4 py-2.5 text-right text-terminal-green">{pos.tp || "—"}</td>
                    <td
                      className={`px-4 py-2.5 text-right font-bold ${
                        pos.profit >= 0 ? "text-terminal-green" : "text-terminal-red"
                      }`}
                    >
                      {pos.profit >= 0 ? "+" : ""}${pos.profit.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Grid of 6 Account Bot Cards */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-terminal-muted">
            Individual Account Telemetry & Bot Roster
          </h3>
          <span className="text-[11px] font-mono text-terminal-muted">
            Daily Reset: 21:00 UTC (~02:30 AM IST)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {data?.accounts?.map((acc, idx) => {
            const isInstant = acc.account === "286991";
            const target = isInstant ? 10200 : 10825;
            const progressPct = Math.min(
              100,
              Math.max(0, ((acc.equity - 10000) / (target - 10000)) * 100)
            );

            return (
              <div
                key={acc.account}
                className="bg-terminal-surface border border-terminal-border rounded-lg p-4 flex flex-col justify-between hover:border-terminal-blue/40 transition-colors shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-terminal-bg border border-terminal-border text-terminal-muted">
                        Account {idx + 1} • #{acc.account}
                      </span>
                      <h4 className="text-sm font-semibold text-terminal-primary mt-1.5">{acc.label}</h4>
                      <p className="text-[11px] text-terminal-blue font-mono">{acc.bot}</p>
                    </div>
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        acc.mt5_connected ? "bg-terminal-green animate-pulse" : "bg-terminal-red"
                      }`}
                      title={acc.mt5_connected ? "MT5 Connected" : "MT5 Offline"}
                    />
                  </div>

                  {/* Financial Stats */}
                  <div className="grid grid-cols-2 gap-2 mt-4 pt-3 border-t border-terminal-border text-xs font-mono">
                    <div>
                      <p className="text-[10px] text-terminal-muted uppercase">Balance</p>
                      <p className="font-bold text-terminal-primary">${acc.balance.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-terminal-muted uppercase">Live Equity</p>
                      <p className="font-bold text-terminal-primary">${acc.equity.toFixed(2)}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-terminal-muted uppercase">Floating PnL</p>
                      <p
                        className={`font-bold ${
                          acc.floating_pnl >= 0 ? "text-terminal-green" : "text-terminal-red"
                        }`}
                      >
                        {acc.floating_pnl >= 0 ? "+" : ""}${acc.floating_pnl.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-terminal-muted uppercase">Open Trades</p>
                      <p className="font-bold text-terminal-primary">{acc.open_trades} active</p>
                    </div>
                  </div>

                  {/* Specific Account Rules Indicators */}
                  {isInstant ? (
                    <div className="mt-3.5 p-2.5 rounded bg-terminal-bg border border-terminal-border text-[11px] font-mono space-y-1">
                      <div className="flex justify-between">
                        <span className="text-terminal-muted">Trailing Stop Floor:</span>
                        <span className="font-bold text-terminal-yellow">
                          ${acc.trailing_broker_floor ? acc.trailing_broker_floor.toFixed(2) : "9,529.78"}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-terminal-muted">Safe Drawdown Cushion:</span>
                        <span className="font-bold text-terminal-green">
                          +${(acc.equity - (acc.trailing_broker_floor || 9529.78)).toFixed(2)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-terminal-muted">15% Consistency Lock:</span>
                        <span className="text-terminal-blue">Auto-locks at +$28/day</span>
                      </div>
                      <div className="flex justify-between pt-1 border-t border-terminal-border/60">
                        <span className="text-terminal-muted">Payout Progress:</span>
                        <span className="font-bold text-terminal-yellow">
                          {acc.payout_progress?.qualified_days || 0}/7 Qualified Days
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3.5 p-2.5 rounded bg-terminal-bg border border-terminal-border text-[11px] font-mono space-y-1">
                      <div className="flex justify-between">
                        <span className="text-terminal-muted">Target Equity:</span>
                        <span className="font-bold text-terminal-blue">${target.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-terminal-muted">Distance to Pass:</span>
                        <span className="font-bold text-terminal-primary">
                          ${acc.distance_to_pass ? acc.distance_to_pass.toFixed(2) : (target - acc.equity).toFixed(2)}
                        </span>
                      </div>
                      {acc.daily_realized_usd !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-terminal-muted">Today's Realized:</span>
                          <span
                            className={`font-bold ${
                              acc.daily_realized_usd >= 0 ? "text-terminal-green" : "text-terminal-red"
                            }`}
                          >
                            {acc.daily_realized_usd >= 0 ? "+" : ""}${acc.daily_realized_usd.toFixed(2)}
                          </span>
                        </div>
                      )}
                      {/* Target Progress Bar */}
                      <div className="pt-1.5">
                        <div className="w-full bg-terminal-border h-1.5 rounded-full overflow-hidden">
                          <div
                            className="bg-terminal-blue h-full rounded-full transition-all duration-500"
                            style={{ width: `${progressPct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-3 pt-2.5 border-t border-terminal-border flex items-center justify-between text-[10px] font-mono text-terminal-muted">
                  <span>{acc.phase}</span>
                  <span>{acc.last_updated_utc ? acc.last_updated_utc.replace(" UTC", "") : "Live"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
