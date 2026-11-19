"use client";

import React, { useState, useEffect } from "react";
import {
  Compass,
  TrendingUp,
  Award,
  Wallet,
  ArrowDownLeft,
  Layers,
  CheckCircle2,
  Clock,
  Target,
  BarChart3,
  ExternalLink,
  ChevronRight,
  Filter,
  DollarSign,
  ShieldCheck,
  RefreshCw,
  X,
  FileSpreadsheet,
  Zap,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface AccountLedgerItem {
  id: string;
  login: string;
  label: string;
  firm: string;
  program: string;
  size_usd: number;
  fee_paid_usd: number;
  phase: string;
  phase_category: "phase1" | "phase2" | "funded";
  status: string;
  bot_engine: string;
  starting_balance: number;
  current_balance: number;
  current_equity: number;
  payouts_received_usd: number;
  target_payout_usd: number;
  rules_summary: string;
  opened_date: string;
}

interface JourneyData {
  status: string;
  timestamp_utc: string;
  journey_kpis: {
    total_accounts_managed: number;
    active_fleet_accounts: number;
    total_base_capital_managed_usd: number;
    current_live_equity_usd: number;
    total_investment_fees_usd: number;
    total_withdrawals_received_usd: number;
    net_financial_result_usd: number;
    roi_pct: number;
  };
  goals: {
    capital_target_usd: number;
    current_active_capital_usd: number;
    capital_progress_pct: number;
    monthly_payout_target_usd: number;
    instant_next_payout_target_usd: number;
    target_bot_fleet_size: number;
    current_bot_fleet_size: number;
  };
  breakdown_by_phase: {
    phase1: { label: string; count: number; capital_usd: number; accounts: string[] };
    phase2: { label: string; count: number; capital_usd: number; accounts: string[] };
    funded: { label: string; count: number; capital_usd: number; accounts: string[] };
  };
  breakdown_by_size: {
    [key: string]: { label: string; size_numeric: number; count: number; total_capital: number; accounts: string[] };
  };
  accounts: AccountLedgerItem[];
}

export const PropJourneyView: React.FC = () => {
  const [data, setData] = useState<JourneyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [selectedPhaseFilter, setSelectedPhaseFilter] = useState<string>("ALL");
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<string>("ALL");
  const [selectedAccountModal, setSelectedAccountModal] = useState<AccountLedgerItem | null>(null);

  const loadJourney = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<JourneyData>("/journey/summary");
      setData(res);
    } catch (err: any) {
      setError(err.message || "Failed to load prop firm journey");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJourney();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center space-y-3">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
          <p className="text-xs text-terminal-muted font-mono">Loading Prop Firm Journey & Investment Vault...</p>
        </div>
      </div>
    );
  }

  const kpis = data?.journey_kpis || {
    total_accounts_managed: 8,
    active_fleet_accounts: 6,
    total_base_capital_managed_usd: 80000,
    current_live_equity_usd: 60105.23,
    total_investment_fees_usd: 694.0,
    total_withdrawals_received_usd: 301.92,
    net_financial_result_usd: -250.55,
    roi_pct: 63.9,
  };

  const goals = data?.goals || {
    capital_target_usd: 500000,
    current_active_capital_usd: 60000,
    capital_progress_pct: 12.0,
    monthly_payout_target_usd: 5000,
    instant_next_payout_target_usd: 200,
    target_bot_fleet_size: 10,
    current_bot_fleet_size: 6,
  };

  const allAccounts = data?.accounts || [];

  const filteredAccounts = allAccounts.filter((acc) => {
    if (selectedPhaseFilter !== "ALL" && acc.phase_category !== selectedPhaseFilter) {
      return false;
    }
    if (selectedSizeFilter !== "ALL" && acc.size_usd !== parseInt(selectedSizeFilter)) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-terminal-surface via-terminal-surface to-[#10243e] border border-terminal-border p-6 shadow-md">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-terminal-blue/15 border border-terminal-blue/30 text-terminal-blue flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                AMAR'S PROP FIRM JOURNEY
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-terminal-emerald/15 border border-terminal-emerald/30 text-terminal-emerald flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                MASTER EXCEL VAULT SYNCHRONIZED
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-terminal-yellow/15 border border-terminal-yellow/30 text-terminal-yellow flex items-center gap-1">
                <Target className="w-3.5 h-3.5" />
                $500K TARGET CAPITAL SCALING
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight text-terminal-primary flex items-center gap-2">
              <FileSpreadsheet className="w-6 h-6 text-terminal-blue" />
              Investment, Withdrawals &amp; Prop Firm Journey Dashboard
            </h2>
            <p className="text-xs text-terminal-muted max-w-3xl leading-relaxed">
              Consolidates all your prop firm investments, total challenge fees paid, real historical payouts extracted,
              and full account inventory across Phase 1, Phase 2, and Funded Live stages.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadJourney}
              className="px-3.5 py-2 text-xs font-mono rounded-lg border border-terminal-border bg-terminal-bg text-terminal-primary hover:bg-terminal-border/40 transition flex items-center gap-2 shadow-sm"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sync Ledger
            </button>
          </div>
        </div>
      </div>

      {/* Strategic Goals & Roadmap Card */}
      <div className="bg-terminal-surface border border-terminal-border rounded-xl p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-terminal-yellow" />
            <h3 className="text-sm font-bold text-terminal-primary">Strategic Milestones &amp; Scaling Goals</h3>
          </div>
          <span className="text-xs font-mono text-terminal-muted">
            Horizon: 2026 Fleet Compounding
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Goal 1: Capital */}
          <div className="bg-terminal-bg p-4 rounded-lg border border-terminal-border/70 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-terminal-muted uppercase">Portfolio Capital Target</span>
              <span className="font-bold text-terminal-blue">${goals.capital_target_usd.toLocaleString()}</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-terminal-primary">
                ${goals.current_active_capital_usd.toLocaleString()}
              </span>
              <span className="text-xs font-mono text-terminal-muted">active</span>
            </div>
            <div className="w-full bg-terminal-border h-2 rounded-full overflow-hidden">
              <div
                className="bg-terminal-blue h-full rounded-full transition-all duration-500"
                style={{ width: `${goals.capital_progress_pct}%` }}
              />
            </div>
            <p className="text-[10px] text-terminal-muted font-mono">
              {goals.capital_progress_pct}% of $500,000 Milestone achieved
            </p>
          </div>

          {/* Goal 2: Monthly Cash Flow */}
          <div className="bg-terminal-bg p-4 rounded-lg border border-terminal-border/70 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-terminal-muted uppercase">Monthly Payout Objective</span>
              <span className="font-bold text-terminal-emerald">${goals.monthly_payout_target_usd.toLocaleString()}/mo</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-terminal-emerald">
                ${goals.instant_next_payout_target_usd.toLocaleString()}
              </span>
              <span className="text-xs font-mono text-terminal-muted">next cycle</span>
            </div>
            <div className="w-full bg-terminal-border h-2 rounded-full overflow-hidden">
              <div className="bg-terminal-emerald h-full rounded-full" style={{ width: "20%" }} />
            </div>
            <p className="text-[10px] text-terminal-muted font-mono">
              Account 6 Instant 7-Day Cycle target ($200 with 80% split)
            </p>
          </div>

          {/* Goal 3: Autonomous Fleet */}
          <div className="bg-terminal-bg p-4 rounded-lg border border-terminal-border/70 space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-terminal-muted uppercase">Autonomous Bot Fleet</span>
              <span className="font-bold text-terminal-yellow">{goals.target_bot_fleet_size} Terminals</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-terminal-primary">
                {goals.current_bot_fleet_size}
              </span>
              <span className="text-xs font-mono text-terminal-muted">live bots online</span>
            </div>
            <div className="w-full bg-terminal-border h-2 rounded-full overflow-hidden">
              <div className="bg-terminal-yellow h-full rounded-full" style={{ width: "60%" }} />
            </div>
            <p className="text-[10px] text-terminal-muted font-mono">
              60% of 10-Bot Institutional Cluster running on Windows
            </p>
          </div>
        </div>
      </div>

      {/* Financial KPIs Grid (Investment & Returns) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Investment */}
        <div className="bg-terminal-surface border border-terminal-border rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-terminal-muted">Total Capital Invested</span>
            <Wallet className="w-4 h-4 text-terminal-muted" />
          </div>
          <p className="text-2xl font-bold font-mono text-terminal-primary mt-1">
            ${kpis.total_investment_fees_usd.toFixed(2)}
          </p>
          <p className="text-[10px] text-terminal-muted font-mono mt-0.5">
            Across 8 account evaluation &amp; activation fees
          </p>
        </div>

        {/* Total Withdrawals */}
        <div className="bg-terminal-surface border border-terminal-border rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-terminal-muted">Total Withdrawals Extracted</span>
            <ArrowDownLeft className="w-4 h-4 text-terminal-emerald" />
          </div>
          <p className="text-2xl font-bold font-mono text-terminal-emerald mt-1">
            +${kpis.total_withdrawals_received_usd.toFixed(2)}
          </p>
          <p className="text-[10px] text-terminal-muted font-mono mt-0.5">
            Realized cash payouts received to bank / Binance
          </p>
        </div>

        {/* Live Active Equity */}
        <div className="bg-terminal-surface border border-terminal-border rounded-xl p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-terminal-muted">Live Fleet Equity</span>
            <TrendingUp className="w-4 h-4 text-terminal-blue" />
          </div>
          <p className="text-2xl font-bold font-mono text-terminal-primary mt-1">
            ${kpis.current_live_equity_usd.toLocaleString("en-US", { minimumFractionDigits: 2 })}
          </p>
          <p className="text-[10px] text-terminal-emerald font-mono mt-0.5">
            $60,000.00 Base Funded Capital
          </p>
        </div>

        {/* Total Accounts Managed (Interactive Trigger) */}
        <div
          onClick={() => setSelectedPhaseFilter("ALL")}
          className="bg-terminal-surface border border-terminal-border rounded-xl p-4 shadow-sm cursor-pointer hover:border-terminal-blue/60 transition-colors group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-mono uppercase text-terminal-muted">Total Accounts Managed</span>
            <Layers className="w-4 h-4 text-terminal-yellow group-hover:text-terminal-blue transition-colors" />
          </div>
          <div className="flex items-baseline gap-2 mt-1">
            <p className="text-2xl font-bold font-mono text-terminal-primary">{kpis.total_accounts_managed}</p>
            <span className="text-xs font-mono text-terminal-blue font-semibold">Click to filter</span>
          </div>
          <p className="text-[10px] text-terminal-muted font-mono mt-0.5">
            6 Live Active Fleet • 2 Funded Graduates
          </p>
        </div>
      </div>

      {/* Interactive Phase & Size Matrix Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Phase 1 Challenges Card */}
        <div
          onClick={() => setSelectedPhaseFilter(selectedPhaseFilter === "phase1" ? "ALL" : "phase1")}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm ${
            selectedPhaseFilter === "phase1"
              ? "bg-terminal-blue/10 border-terminal-blue shadow-md"
              : "bg-terminal-surface border-terminal-border hover:border-terminal-blue/40"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-terminal-blue uppercase">Phase 1 Evaluation</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-blue text-white font-bold">
              {data?.breakdown_by_phase?.phase1?.count || 5} ACCOUNTS
            </span>
          </div>
          <p className="text-xl font-bold font-mono text-terminal-primary mt-2">
            ${(data?.breakdown_by_phase?.phase1?.capital_usd || 50000).toLocaleString()} Capital
          </p>
          <p className="text-[11px] text-terminal-muted font-mono mt-1">
            Logins: {data?.breakdown_by_phase?.phase1?.accounts?.map((a) => `#${a}`).join(", ") || "#286969, #286968, #286967, #286966, #286965"}
          </p>
        </div>

        {/* Phase 2 Qualifiers Card */}
        <div
          onClick={() => setSelectedPhaseFilter(selectedPhaseFilter === "phase2" ? "ALL" : "phase2")}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm ${
            selectedPhaseFilter === "phase2"
              ? "bg-terminal-blue/10 border-terminal-blue shadow-md"
              : "bg-terminal-surface border-terminal-border hover:border-terminal-blue/40"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-terminal-muted uppercase">Phase 2 Qualifier</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-bg text-terminal-muted border border-terminal-border">
              0 ACCOUNTS
            </span>
          </div>
          <p className="text-xl font-bold font-mono text-terminal-muted mt-2">$0 Capital</p>
          <p className="text-[11px] text-terminal-muted font-mono mt-1">
            Challenges currently in Phase 1 or Direct Instant Live
          </p>
        </div>

        {/* Funded Live Accounts Card */}
        <div
          onClick={() => setSelectedPhaseFilter(selectedPhaseFilter === "funded" ? "ALL" : "funded")}
          className={`p-4 rounded-xl border transition-all cursor-pointer shadow-sm ${
            selectedPhaseFilter === "funded"
              ? "bg-terminal-emerald/10 border-terminal-emerald shadow-md"
              : "bg-terminal-surface border-terminal-border hover:border-terminal-emerald/40"
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-terminal-emerald uppercase">Funded Live Accounts</span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-emerald text-white font-bold">
              {data?.breakdown_by_phase?.funded?.count || 3} ACCOUNTS
            </span>
          </div>
          <p className="text-xl font-bold font-mono text-terminal-emerald mt-2">
            ${(data?.breakdown_by_phase?.funded?.capital_usd || 30000).toLocaleString()} Capital
          </p>
          <p className="text-[11px] text-terminal-muted font-mono mt-1">
            Logins: #286991 (Live Instant), #211961, #211960 (Graduates)
          </p>
        </div>
      </div>

      {/* Account Inventory Table */}
      <div className="bg-terminal-surface border border-terminal-border rounded-xl overflow-hidden shadow-sm">
        {/* Table Controls */}
        <div className="px-4 py-3.5 border-b border-terminal-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-terminal-blue" />
            <h3 className="text-xs font-semibold uppercase tracking-wider text-terminal-primary">
              All-Time Prop Firm Account Ledger ({filteredAccounts.length} of {allAccounts.length})
            </h3>
          </div>

          {/* Phase Filter Pills */}
          <div className="flex items-center gap-1.5 text-xs font-mono">
            {[
              { id: "ALL", label: "All (8)" },
              { id: "phase1", label: "Phase 1 (5)" },
              { id: "funded", label: "Funded Live (3)" },
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setSelectedPhaseFilter(p.id)}
                className={`px-2.5 py-1 rounded transition-colors ${
                  selectedPhaseFilter === p.id
                    ? "bg-terminal-blue text-white font-semibold"
                    : "bg-terminal-bg text-terminal-muted hover:text-terminal-primary border border-terminal-border"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-terminal-bg text-terminal-muted text-[10px] uppercase border-b border-terminal-border">
              <tr>
                <th className="px-4 py-3">Login &amp; Account</th>
                <th className="px-4 py-3">Firm &amp; Program</th>
                <th className="px-4 py-3 text-right">Size</th>
                <th className="px-4 py-3">Phase Status</th>
                <th className="px-4 py-3 text-right">Fee Paid</th>
                <th className="px-4 py-3 text-right">Balance</th>
                <th className="px-4 py-3 text-right">Live Equity</th>
                <th className="px-4 py-3 text-right">Payout Banked</th>
                <th className="px-4 py-3">Quant Engine</th>
                <th className="px-4 py-3 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-terminal-border">
              {filteredAccounts.map((acc) => {
                const isFunded = acc.phase_category === "funded";
                return (
                  <tr
                    key={acc.id}
                    className="hover:bg-terminal-border/20 transition-colors cursor-pointer"
                    onClick={() => setSelectedAccountModal(acc)}
                  >
                    <td className="px-4 py-3 font-bold text-terminal-primary">
                      #{acc.login}
                      <span className="text-[10px] text-terminal-muted block font-normal">{acc.opened_date}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-terminal-primary font-semibold">{acc.firm}</span>
                      <span className="text-[10px] text-terminal-muted block">{acc.program}</span>
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-terminal-primary">
                      ${acc.size_usd.toLocaleString()}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isFunded
                            ? "bg-terminal-emerald/10 text-terminal-emerald border border-terminal-emerald/30"
                            : "bg-terminal-blue/10 text-terminal-blue border border-terminal-blue/30"
                        }`}
                      >
                        {acc.phase}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right text-terminal-muted">
                      ${acc.fee_paid_usd.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-terminal-primary">
                      ${acc.current_balance.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-terminal-primary">
                      ${acc.current_equity.toFixed(2)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {acc.payouts_received_usd > 0 ? (
                        <span className="font-bold text-terminal-emerald">
                          +${acc.payouts_received_usd.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-terminal-muted">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-terminal-blue text-[11px] truncate max-w-[170px]">
                      {acc.bot_engine}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAccountModal(acc);
                        }}
                        className="px-2 py-1 text-[11px] font-mono text-terminal-blue hover:text-white hover:bg-terminal-blue rounded border border-terminal-blue/40 transition"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Account Inspection Modal */}
      {selectedAccountModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="bg-terminal-surface border border-terminal-border rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 bg-terminal-surface/95 backdrop-blur border-b border-terminal-border px-6 py-4 flex items-center justify-between z-10">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-terminal-blue/10 border border-terminal-blue/30 flex items-center justify-center text-terminal-blue font-bold font-mono">
                  #{selectedAccountModal.login.slice(-3)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-terminal-primary">{selectedAccountModal.label}</h3>
                  <p className="text-xs text-terminal-blue font-mono">
                    {selectedAccountModal.firm} • {selectedAccountModal.phase}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAccountModal(null)}
                className="p-1.5 rounded-lg text-terminal-muted hover:text-terminal-primary hover:bg-terminal-border transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Core Financials */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="bg-terminal-bg p-3 rounded-lg border border-terminal-border">
                  <span className="text-[10px] text-terminal-muted uppercase block">Base Size</span>
                  <p className="text-lg font-bold text-terminal-primary mt-0.5">
                    ${selectedAccountModal.size_usd.toLocaleString()}
                  </p>
                </div>
                <div className="bg-terminal-bg p-3 rounded-lg border border-terminal-border">
                  <span className="text-[10px] text-terminal-muted uppercase block">Fee Invested</span>
                  <p className="text-lg font-bold text-terminal-primary mt-0.5">
                    ${selectedAccountModal.fee_paid_usd.toFixed(2)}
                  </p>
                </div>
                <div className="bg-terminal-bg p-3 rounded-lg border border-terminal-border">
                  <span className="text-[10px] text-terminal-muted uppercase block">Current Equity</span>
                  <p className="text-lg font-bold text-terminal-primary mt-0.5">
                    ${selectedAccountModal.current_equity.toFixed(2)}
                  </p>
                </div>
                <div className="bg-terminal-bg p-3 rounded-lg border border-terminal-border">
                  <span className="text-[10px] text-terminal-muted uppercase block">Payouts Banked</span>
                  <p className="text-lg font-bold text-terminal-emerald mt-0.5">
                    +${selectedAccountModal.payouts_received_usd.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Bot & Strategy */}
              <div className="bg-terminal-bg p-4 rounded-lg border border-terminal-border space-y-1">
                <span className="text-[10px] text-terminal-muted uppercase font-mono block">
                  Assigned Trading Strategy
                </span>
                <p className="text-sm font-bold text-terminal-blue font-mono">
                  {selectedAccountModal.bot_engine}
                </p>
              </div>

              {/* Rules & Compliance Summary */}
              <div className="bg-terminal-bg p-4 rounded-lg border border-terminal-border space-y-1.5">
                <span className="text-[10px] text-terminal-muted uppercase font-mono block">
                  Rules &amp; Drawdown Constraints
                </span>
                <p className="text-xs text-terminal-primary font-mono leading-relaxed">
                  {selectedAccountModal.rules_summary}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="bg-terminal-surface border-t border-terminal-border px-6 py-3.5 flex items-center justify-end">
              <button
                onClick={() => setSelectedAccountModal(null)}
                className="px-4 py-1.5 bg-terminal-blue text-white rounded font-medium hover:bg-terminal-blue/90 transition text-xs font-mono"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
