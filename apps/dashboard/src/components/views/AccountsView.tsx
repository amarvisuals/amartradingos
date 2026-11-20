"use client";

import React, { useState, useEffect } from "react";
import {
  Flag,
  BarChart2,
  CheckSquare,
  Trophy,
  CreditCard,
  Plus,
  ChevronDown,
  Clock,
  ShieldCheck,
  TrendingUp,
  X,
  RefreshCw,
  Archive,
  ArrowRight,
  AlertTriangle,
  Layers,
  Wallet,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface AccountRule {
  profit_target_pct: number;
  profit_target_amount: number;
  daily_loss_limit_pct: number;
  daily_loss_limit_amount: number;
  max_loss_limit_pct: number;
  max_loss_limit_amount: number;
}

interface TradingAccount {
  id: string;
  firm_id?: string;
  account_label: string;
  login?: string;
  server?: string;
  currency: string;
  starting_balance: number;
  current_balance: number;
  current_equity: number;
  current_phase: string;
  account_type: string;
  is_mt5_linked: boolean;
  is_archived: boolean;
  rules?: AccountRule;
  firm?: { id: string; name: string };
  created_at: string;
}

export const AccountsView: React.FC = () => {
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [firms, setFirms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFirm, setSelectedFirm] = useState("All firms");
  const [selectedStage, setSelectedStage] = useState("All");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newFirmId, setNewFirmId] = useState("");
  const [newBalance, setNewBalance] = useState("100000");
  const [newPhase, setNewPhase] = useState("Phase 1");
  const [newType, setNewType] = useState("Evaluation");
  const [newLogin, setNewLogin] = useState("");
  const [newServer, setNewServer] = useState("");
  const [targetPct, setTargetPct] = useState("8.0");
  const [dailyLossPct, setDailyLossPct] = useState("5.0");
  const [maxLossPct, setMaxLossPct] = useState("10.0");

  const loadData = async () => {
    try {
      setLoading(true);
      const [accRes, firmRes] = await Promise.all([
        fetchApi<TradingAccount[]>("/accounts"),
        fetchApi<any[]>("/prop-firms").catch(() => []),
      ]);
      setAccounts(accRes || []);
      setFirms(firmRes || []);
      if (firmRes && firmRes.length > 0 && !newFirmId) {
        setNewFirmId(firmRes[0].id);
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const balanceNum = parseFloat(newBalance) || 100000;
      const tPct = parseFloat(targetPct) || 8.0;
      const dPct = parseFloat(dailyLossPct) || 5.0;
      const mPct = parseFloat(maxLossPct) || 10.0;

      await fetchApi("/accounts", {
        method: "POST",
        body: JSON.stringify({
          account_label: newLabel || `Account ${accounts.length + 1}`,
          firm_id: newFirmId || undefined,
          starting_balance: balanceNum.toString(),
          current_balance: balanceNum.toString(),
          current_equity: balanceNum.toString(),
          currency: "USD",
          current_phase: newPhase,
          account_type: newType,
          login: newLogin || undefined,
          server: newServer || undefined,
          is_mt5_linked: !!newLogin,
          rules: {
            profit_target_pct: tPct.toString(),
            profit_target_amount: ((balanceNum * tPct) / 100).toString(),
            daily_loss_limit_pct: dPct.toString(),
            daily_loss_limit_amount: ((balanceNum * dPct) / 100).toString(),
            max_loss_limit_pct: mPct.toString(),
            max_loss_limit_amount: ((balanceNum * mPct) / 100).toString(),
            daily_drawdown_type: "BALANCE_START_OF_DAY",
            max_drawdown_type: "STATIC",
            daily_reset_hour_utc: 17,
            min_trading_days: 5,
            max_trading_days: 0,
            payout_frequency_days: 14,
          },
        }),
      });

      setIsModalOpen(false);
      setNewLabel("");
      setNewLogin("");
      setNewServer("");
      await loadData();
    } catch (err: any) {
      alert(`Error creating account: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleAdvanceStage = async (id: string, currentPhase: string) => {
    let nextPhase = "Phase 2";
    if (currentPhase === "Phase 1" || currentPhase === "Step 1" || currentPhase === "Challenge") nextPhase = "Phase 2";
    else if (currentPhase === "Phase 2" || currentPhase === "Step 2") nextPhase = "Funded";
    else if (currentPhase.toLowerCase().includes("funded")) nextPhase = "Funded Scaled";

    const reason = prompt(`Advance stage from "${currentPhase}" to "${nextPhase}". Reason or notes:`, "Passed objectives with verified compliance");
    if (reason === null) return;

    try {
      await fetchApi(`/accounts/${id}/stages`, {
        method: "POST",
        body: JSON.stringify({
          from_phase: currentPhase,
          to_phase: nextPhase,
          reason,
        }),
      });
      await loadData();
    } catch (err: any) {
      alert(`Failed to advance stage: ${err.message}`);
    }
  };

  const handleArchiveAccount = async (id: string, label: string) => {
    if (!confirm(`Are you sure you want to archive account "${label}"? Historical trades and reports remain intact.`)) {
      return;
    }
    try {
      await fetchApi(`/accounts/${id}`, { method: "DELETE" });
      await loadData();
    } catch (err: any) {
      alert(`Failed to archive: ${err.message}`);
    }
  };

  // Stage Summary metrics
  const challengeCount = accounts.filter(
    (a) => a.current_phase.toLowerCase().includes("challenge") || a.current_phase === "Step 1"
  ).length;
  const phase1Count = accounts.filter((a) => a.current_phase === "Phase 1").length;
  const phase2Count = accounts.filter((a) => a.current_phase === "Phase 2" || a.current_phase === "Step 2").length;
  const fundedCount = accounts.filter((a) => a.current_phase.toLowerCase().includes("funded")).length;

  const stageSummary = [
    {
      title: "Challenge",
      count: `${challengeCount} accounts`,
      desc: "Initial evaluation setup",
      icon: Flag,
      color: "#4F8CFF",
    },
    {
      title: "Phase 1",
      count: `${phase1Count} accounts`,
      desc: "Profit target 8–10%",
      icon: BarChart2,
      color: "#4DD6E8",
    },
    {
      title: "Phase 2",
      count: `${phase2Count} accounts`,
      desc: "Profit target 5%",
      icon: CheckSquare,
      color: "#A78BFA",
    },
    {
      title: "Funded",
      count: `${fundedCount} accounts`,
      desc: "Firm capital allocation",
      icon: Trophy,
      color: "#36D399",
    },
    {
      title: "Payout",
      count: `${fundedCount > 0 ? "Active" : "None"}`,
      desc: "Profit split withdrawal",
      icon: CreditCard,
      color: "#F3F6FB",
    },
  ];

  // Filtering
  const filteredAccounts = accounts.filter((a) => {
    const matchFirm = selectedFirm === "All firms" || a.firm?.name === selectedFirm;
    const pLower = a.current_phase.toLowerCase();
    let matchStage = true;
    if (selectedStage === "Challenge") matchStage = pLower.includes("challenge") || a.current_phase === "Step 1";
    else if (selectedStage === "Phase 1") matchStage = a.current_phase === "Phase 1";
    else if (selectedStage === "Phase 2") matchStage = a.current_phase === "Phase 2" || a.current_phase === "Step 2";
    else if (selectedStage === "Funded") matchStage = pLower.includes("funded");
    else if (selectedStage === "Payout") matchStage = pLower.includes("funded");
    return matchFirm && matchStage;
  });

  const totalAllocatedCapital = accounts.reduce((s, a) => s + Number(a.starting_balance), 0);

  return (
    <div className="space-y-6">
      {/* Header matching Slide 04 / 11 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#F3F6FB] tracking-tight">Account Portfolio</h2>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            {accounts.length} active prop &amp; personal accounts · ${totalAllocatedCapital.toLocaleString()} total portfolio allocation
          </p>
        </div>

        <div className="flex items-center space-x-3">
          {/* Refresh Button */}
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          {/* All Firms Filter */}
          <select
            value={selectedFirm}
            onChange={(e) => setSelectedFirm(e.target.value)}
            className="px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] text-xs text-[#F3F6FB] focus:outline-none focus:border-[#4F8CFF] transition cursor-pointer"
          >
            <option value="All firms">All firms</option>
            {firms.map((f) => (
              <option key={f.id} value={f.name}>
                {f.name}
              </option>
            ))}
          </select>

          {/* Add Account Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-white text-xs font-semibold shadow-md shadow-[#4F8CFF]/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* Stage Summary Cards with Interactive Filtering */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {stageSummary.map((s) => {
          const Icon = s.icon;
          const isFilterActive = selectedStage === s.title;
          return (
            <div
              key={s.title}
              onClick={() => setSelectedStage(isFilterActive ? "All" : s.title)}
              className={`p-4 rounded-xl bg-[#151B24] border cursor-pointer transition-all space-y-2 flex flex-col justify-between shadow-sm ${
                isFilterActive
                  ? "border-[#4F8CFF] shadow-lg shadow-[#4F8CFF]/15 ring-2 ring-[#4F8CFF]/30 scale-[1.02]"
                  : "border-[#293343] hover:border-[#4F8CFF]/50"
              }`}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center transition"
                style={{ backgroundColor: `${s.color}20`, color: s.color }}
              >
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-baseline justify-between">
                  <h4 className="text-sm font-bold text-[#F3F6FB]">{s.title}</h4>
                  {isFilterActive && (
                    <span className="text-[9px] font-mono font-bold text-[#4F8CFF]">ACTIVE</span>
                  )}
                </div>
                <p className="text-xs font-bold mt-0.5 text-[#F3F6FB] tabular-nums">{s.count}</p>
                <p className="text-[10px] text-[#94A0B2] mt-0.5">{s.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {selectedStage !== "All" && (
        <div className="flex items-center space-x-2 text-xs">
          <span className="text-[#94A0B2]">Filtered by:</span>
          <span className="px-2 py-0.5 rounded-full font-bold bg-[#4F8CFF]/20 text-[#4F8CFF] border border-[#4F8CFF]/40">
            {selectedStage}
          </span>
          <button
            onClick={() => setSelectedStage("All")}
            className="text-[11px] text-[#94A0B2] hover:text-[#F3F6FB] underline ml-2 cursor-pointer"
          >
            Reset to All Accounts
          </button>
        </div>
      )}

      {/* Account Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAccounts.length === 0 ? (
          <div className="col-span-full p-8 text-center bg-[#151B24] border border-[#293343] rounded-2xl text-xs text-[#94A0B2]">
            No accounts match the current filter. Click &quot;Add Account&quot; to register a new account.
          </div>
        ) : (
          filteredAccounts.map((acc) => {
            const starting = Number(acc.starting_balance);
            const equity = Number(acc.current_equity);
            const balance = Number(acc.current_balance);
            const netPnl = equity - starting;
            const targetAmt = acc.rules?.profit_target_amount ? Number(acc.rules.profit_target_amount) : starting * 0.08;
            const targetProg = targetAmt > 0 ? Math.min(100, Math.max(0, (netPnl / targetAmt) * 100)) : 0;
            const isFunded = acc.current_phase.toLowerCase().includes("funded");

            // Drawdown buffer calculation
            const maxLossAmt = acc.rules?.max_loss_limit_amount ? Number(acc.rules.max_loss_limit_amount) : starting * 0.10;
            const currentDrawdown = Math.max(0, starting - equity);
            const ddUsagePct = maxLossAmt > 0 ? Math.min(100, (currentDrawdown / maxLossAmt) * 100) : 0;
            const remainingBuffer = Math.max(0, maxLossAmt - currentDrawdown);

            const badgeColor = isFunded
              ? "#36D399"
              : acc.current_phase === "Phase 2"
              ? "#A78BFA"
              : "#4F8CFF";

            return (
              <div
                key={acc.id}
                className="p-5 rounded-xl bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF]/50 transition space-y-3.5 shadow-sm flex flex-col justify-between ring-1 ring-white/[0.03]"
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-[#F3F6FB] truncate max-w-[190px]">
                        {acc.account_label}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-0.5 font-mono text-[11px] text-[#94A0B2]">
                        <span>{acc.firm?.name || "Independent"}</span>
                        <span>·</span>
                        <span>#{acc.login || "Manual"}</span>
                      </div>
                    </div>
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-mono font-bold"
                      style={{
                        backgroundColor: `${badgeColor}20`,
                        color: badgeColor,
                        border: `1px solid ${badgeColor}40`,
                      }}
                    >
                      {acc.current_phase.toUpperCase()}
                    </span>
                  </div>

                  {/* Financial Metrics Row */}
                  <div className="grid grid-cols-2 gap-2 pt-3 border-t border-[#293343]/60 mt-3 font-mono">
                    <div>
                      <p className="text-[10px] text-[#94A0B2] font-sans">Current Balance</p>
                      <p className="text-sm font-bold text-[#F3F6FB] mt-0.5">
                        ${balance.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#94A0B2] font-sans">Net P/L</p>
                      <p className={`text-sm font-bold mt-0.5 ${netPnl >= 0 ? "text-[#36D399]" : "text-[#FF647C]"}`}>
                        {netPnl >= 0 ? "+" : ""}${netPnl.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  {/* Dual Metric Bars: Target & Drawdown Buffer */}
                  <div className="space-y-2.5 pt-3 border-t border-[#293343]/60 mt-3 text-xs">
                    {/* Profit Target Bar */}
                    {!isFunded ? (
                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#94A0B2]">Profit target ({targetProg.toFixed(1)}%)</span>
                          <span className="font-bold text-[#36D399] font-mono">
                            ${Math.max(0, netPnl).toFixed(0)} / ${targetAmt.toFixed(0)}
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-[#0B0D12] overflow-hidden">
                          <div
                            className="h-full bg-[#36D399] rounded-full transition-all"
                            style={{ width: `${Math.max(3, targetProg)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between text-[11px] text-[#94A0B2]">
                        <span>Profit split: <strong className="text-[#36D399]">80 / 20</strong></span>
                        <span className="font-mono text-[#36D399] font-bold">Payout Eligible</span>
                      </div>
                    )}

                    {/* Max Loss Buffer Bar */}
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="text-[#94A0B2]">Drawdown buffer</span>
                        <span className="font-bold text-[#FFB454] font-mono">
                          +${remainingBuffer.toFixed(0)} buffer ({ddUsagePct.toFixed(1)}% used)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#0B0D12] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.max(3, ddUsagePct)}%`,
                            backgroundColor: ddUsagePct > 70 ? "#FF647C" : "#FFB454",
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Card Action Buttons */}
                <div className="pt-3 border-t border-[#293343]/60 flex items-center justify-between text-xs">
                  <button
                    onClick={() => handleAdvanceStage(acc.id, acc.current_phase)}
                    className="flex items-center gap-1 text-[11px] font-semibold text-[#4F8CFF] hover:text-[#F3F6FB] transition cursor-pointer"
                  >
                    <span>Advance Stage</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleArchiveAccount(acc.id, acc.account_label)}
                    className="text-[11px] text-[#94A0B2] hover:text-[#FF647C] transition cursor-pointer"
                    title="Archive account safely"
                  >
                    Archive
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Add Account Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#151B24] border border-[#293343] rounded-2xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#293343]">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-[#4F8CFF]" />
                <h3 className="text-sm font-bold text-[#F3F6FB]">Add Trading Account</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-[#94A0B2] hover:text-[#F3F6FB] transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-3.5 text-xs">
              <div>
                <label className="text-[10px] text-[#94A0B2] block mb-1">Account Label</label>
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="e.g. BrightFunded $100k Evaluation"
                  className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">Prop Firm</label>
                  <select
                    value={newFirmId}
                    onChange={(e) => setNewFirmId(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none cursor-pointer"
                  >
                    <option value="">Independent / Self</option>
                    {firms.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">Starting Allocation ($)</label>
                  <input
                    type="number"
                    value={newBalance}
                    onChange={(e) => setNewBalance(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">Phase</label>
                  <select
                    value={newPhase}
                    onChange={(e) => setNewPhase(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none cursor-pointer"
                  >
                    <option value="Challenge">Challenge</option>
                    <option value="Phase 1">Phase 1</option>
                    <option value="Phase 2">Phase 2</option>
                    <option value="Funded">Funded</option>
                  </select>
                </div>
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">Account Type</label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none cursor-pointer"
                  >
                    <option value="Evaluation">Evaluation</option>
                    <option value="Instant Funded">Instant Funded</option>
                    <option value="Direct Personal">Direct Personal</option>
                  </select>
                </div>
              </div>

              {/* Rules Configuration */}
              <div className="p-3 rounded-lg bg-[#0B0D12] border border-[#293343] space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                  Risk &amp; Target Limits
                </span>
                <div className="grid grid-cols-3 gap-2 font-mono">
                  <div>
                    <label className="text-[9px] text-[#94A0B2] block">Target (%)</label>
                    <input
                      type="text"
                      value={targetPct}
                      onChange={(e) => setTargetPct(e.target.value)}
                      className="w-full p-1.5 rounded bg-[#151B24] border border-[#293343] text-[#F3F6FB] text-xs outline-none focus:border-[#4F8CFF]"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-[#94A0B2] block">Daily Loss (%)</label>
                    <input
                      type="text"
                      value={dailyLossPct}
                      onChange={(e) => setDailyLossPct(e.target.value)}
                      className="w-full p-1.5 rounded bg-[#151B24] border border-[#293343] text-[#F3F6FB] text-xs outline-none focus:border-[#4F8CFF]"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-[#94A0B2] block">Max Loss (%)</label>
                    <input
                      type="text"
                      value={maxLossPct}
                      onChange={(e) => setMaxLossPct(e.target.value)}
                      className="w-full p-1.5 rounded bg-[#151B24] border border-[#293343] text-[#F3F6FB] text-xs outline-none focus:border-[#4F8CFF]"
                    />
                  </div>
                </div>
              </div>

              {/* MT5 Telemetry Link (Optional) */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">MT5 Login Ticket</label>
                  <input
                    type="text"
                    value={newLogin}
                    onChange={(e) => setNewLogin(e.target.value)}
                    placeholder="e.g. 286969"
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">Broker Server</label>
                  <input
                    type="text"
                    value={newServer}
                    onChange={(e) => setNewServer(e.target.value)}
                    placeholder="e.g. BrightFunded-Server"
                    className="w-full px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-[#293343]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-[#1C2532] text-[#94A0B2] hover:text-[#F3F6FB] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-1.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-white font-semibold shadow-md shadow-[#4F8CFF]/25 transition cursor-pointer"
                >
                  {submitting ? "Saving..." : "Save Account"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
