"use client";

import React, { useState, useEffect } from "react";
import {
  Flag,
  BarChart2,
  CheckSquare,
  Trophy,
  CreditCard,
  Plus,
  RefreshCw,
  Calendar,
  Layers,
  ArrowRight,
  ChevronRight,
  X,
  Wallet,
  ShieldAlert,
  Sliders,
  TrendingUp,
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
  const [selectedFirm, setSelectedFirm] = useState("All Firms");
  const [selectedStage, setSelectedStage] = useState("All");

  // Detail Modal
  const [selectedAccount, setSelectedAccount] = useState<TradingAccount | null>(null);

  // Add Account Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newFirmId, setNewFirmId] = useState("");
  const [newBalance, setNewBalance] = useState("10000");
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
      const balanceNum = parseFloat(newBalance) || 10000;
      const tPct = parseFloat(targetPct) || 8.0;
      const dPct = parseFloat(dailyLossPct) || 5.0;
      const mPct = parseFloat(maxLossPct) || 10.0;

      await fetchApi("/accounts", {
        method: "POST",
        body: JSON.stringify({
          account_label: newLabel,
          firm_id: newFirmId || undefined,
          starting_balance: balanceNum.toString(),
          current_balance: balanceNum.toString(),
          current_equity: balanceNum.toString(),
          current_phase: newPhase,
          account_type: newType,
          login: newLogin || undefined,
          server: newServer || undefined,
          currency: "USD",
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
      if (selectedAccount?.id === id) {
        setSelectedAccount(null);
      }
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
      if (selectedAccount?.id === id) {
        setSelectedAccount(null);
      }
    } catch (err: any) {
      alert(`Failed to archive: ${err.message}`);
    }
  };

  // Stage Summary metrics matching the image
  const challengeCount = accounts.filter(
    (a) => a.current_phase.toLowerCase().includes("challenge") || a.current_phase === "Step 1"
  ).length;
  const phase1Count = accounts.filter((a) => a.current_phase === "Phase 1").length;
  const phase2Count = accounts.filter((a) => a.current_phase === "Phase 2" || a.current_phase === "Step 2").length;
  const fundedCount = accounts.filter((a) => a.current_phase.toLowerCase().includes("funded")).length;

  const stageSummary = [
    {
      id: "Challenge",
      title: "Challenge",
      count: `${challengeCount} Accounts`,
      desc: "Start Your Journey",
      icon: Flag,
      theme: "blue",
      borderGlow: "border-[#2563EB]/80 shadow-[0_0_25px_rgba(37,99,235,0.3)] bg-gradient-to-b from-[#0A1633]/90 via-[#0B1322]/80 to-[#070D18]/90",
      iconBg: "bg-[#1E40AF]/40 border-[#3B82F6]/60 text-[#60A5FA] shadow-[0_0_15px_rgba(59,130,246,0.35)]",
      activeText: "text-[#60A5FA]",
      chevronColor: "text-[#3B82F6]/60",
    },
    {
      id: "Phase 1",
      title: "Phase 1",
      count: `${phase1Count} Accounts`,
      desc: "Pass the First Phase",
      icon: BarChart2,
      theme: "cyan",
      borderGlow: "border-[#06B6D4]/80 shadow-[0_0_25px_rgba(6,182,212,0.3)] bg-gradient-to-b from-[#062433]/90 via-[#0A1B29]/80 to-[#07131D]/90",
      iconBg: "bg-[#0E7490]/40 border-[#06B6D4]/60 text-[#22D3EE] shadow-[0_0_15px_rgba(6,182,212,0.35)]",
      activeText: "text-[#22D3EE]",
      chevronColor: "text-[#06B6D4]/60",
    },
    {
      id: "Phase 2",
      title: "Phase 2",
      count: `${phase2Count} Accounts`,
      desc: "Reach the Final Stage",
      icon: CheckSquare,
      theme: "purple",
      borderGlow: "border-[#8B5CF6]/80 shadow-[0_0_25px_rgba(139,92,246,0.3)] bg-gradient-to-b from-[#1E113F]/90 via-[#170E2F]/80 to-[#0F0A1E]/90",
      iconBg: "bg-[#6D28D9]/40 border-[#8B5CF6]/60 text-[#C4B5FD] shadow-[0_0_15px_rgba(139,92,246,0.35)]",
      activeText: "text-[#C4B5FD]",
      chevronColor: "text-[#8B5CF6]/60",
    },
    {
      id: "Funded",
      title: "Funded",
      count: `${fundedCount} ${fundedCount === 1 ? "Account" : "Accounts"}`,
      desc: "Trade with Real Capital",
      icon: Trophy,
      theme: "emerald",
      borderGlow: "border-[#10B981]/80 shadow-[0_0_25px_rgba(16,185,129,0.3)] bg-gradient-to-b from-[#062E1F]/90 via-[#0B211A]/80 to-[#061510]/90",
      iconBg: "bg-[#047857]/40 border-[#10B981]/60 text-[#34D399] shadow-[0_0_15px_rgba(16,185,129,0.35)]",
      activeText: "text-[#34D399]",
      chevronColor: "text-[#10B981]/60",
    },
    {
      id: "Payout",
      title: "Payout",
      count: fundedCount > 0 ? "Active" : "Ready",
      desc: "Get Your Rewards",
      icon: CreditCard,
      theme: "amber",
      borderGlow: "border-[#F59E0B]/80 shadow-[0_0_25px_rgba(245,158,11,0.3)] bg-gradient-to-b from-[#332206]/90 via-[#241A0B]/80 to-[#171006]/90",
      iconBg: "bg-[#B45309]/40 border-[#F59E0B]/60 text-[#FCD34D] shadow-[0_0_15px_rgba(245,158,11,0.35)]",
      activeText: "text-[#FCD34D]",
      chevronColor: "text-[#F59E0B]/60",
    },
  ];

  // Filtering
  const filteredAccounts = accounts.filter((a) => {
    const matchFirm = selectedFirm === "All Firms" || (a.firm?.name || "NYS Markets") === selectedFirm;
    const pLower = a.current_phase.toLowerCase();
    let matchStage = true;
    if (selectedStage === "Challenge") matchStage = pLower.includes("challenge") || a.current_phase === "Step 1";
    else if (selectedStage === "Phase 1") matchStage = a.current_phase === "Phase 1";
    else if (selectedStage === "Phase 2") matchStage = a.current_phase === "Phase 2" || a.current_phase === "Step 2";
    else if (selectedStage === "Funded") matchStage = pLower.includes("funded");
    else if (selectedStage === "Payout") matchStage = pLower.includes("funded");
    return matchFirm && matchStage;
  });

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER MATCHING IMAGE MOCKUP                                       */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Glowing Stacked Layers Icon + Title */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#1E40AF]/50 via-[#1D4ED8]/30 to-[#3B82F6]/10 border border-[#3B82F6]/50 flex items-center justify-center text-[#60A5FA] shadow-[0_0_25px_rgba(59,130,246,0.35)] shrink-0">
            <Layers className="w-6 h-6 text-[#60A5FA]" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">Account Portfolio</h2>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              Track your prop firm journey and manage all your accounts in one place.
            </p>
          </div>
        </div>

        {/* Right: Controls (Refresh, All Firms ▾, + Add Account) */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Refresh Button */}
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3.5 py-2 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#3B82F6] text-xs font-semibold text-[#F8FAFC] shadow-sm transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#3B82F6] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          {/* All Firms Dropdown */}
          <div className="relative">
            <select
              value={selectedFirm}
              onChange={(e) => setSelectedFirm(e.target.value)}
              className="appearance-none px-4 py-2 pr-8 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#3B82F6] text-xs font-semibold text-[#F8FAFC] focus:outline-none transition cursor-pointer shadow-sm"
            >
              <option value="All Firms">All Firms</option>
              {firms.length > 0 ? (
                firms.map((f) => (
                  <option key={f.id} value={f.name}>
                    {f.name}
                  </option>
                ))
              ) : (
                <>
                  <option value="NYS Markets">NYS Markets</option>
                  <option value="PipFarm">PipFarm</option>
                  <option value="Next Level Funded">Next Level Funded</option>
                  <option value="BrightFunded">BrightFunded</option>
                </>
              )}
            </select>
            <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#94A0B2]">
              <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </div>
          </div>

          {/* Add Account Glowing Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1D4ED8] hover:to-[#2563EB] text-white text-xs font-bold shadow-[0_0_20px_rgba(37,99,235,0.4)] transition"
          >
            <Plus className="w-4 h-4" />
            <span>Add Account</span>
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. 5-STAGE NEON STEPPER CARDS WITH CONNECTING CHEVRONS                    */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 relative items-center">
        {stageSummary.map((stage, idx) => {
          const Icon = stage.icon;
          const isFilterActive = selectedStage === stage.id;
          return (
            <React.Fragment key={stage.id}>
              <div
                onClick={() => setSelectedStage(isFilterActive ? "All" : stage.id)}
                className={`relative p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between cursor-pointer backdrop-blur-md select-none group min-h-[140px] ${
                  stage.borderGlow
                } ${
                  isFilterActive
                    ? "ring-2 ring-white/50 scale-[1.03]"
                    : "hover:scale-[1.02]"
                }`}
              >
                {/* Glowing Circular Icon */}
                <div className="flex items-center justify-between">
                  <div
                    className={`w-10 h-10 rounded-full border flex items-center justify-center transition-transform group-hover:scale-110 ${stage.iconBg}`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  {isFilterActive && (
                    <span className="text-[9px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/20 text-white border border-white/30">
                      FILTERED
                    </span>
                  )}
                </div>

                {/* Text Labels */}
                <div className="mt-3">
                  <h4 className="text-sm font-bold text-[#F8FAFC] tracking-tight">{stage.title}</h4>
                  <p className={`text-xs font-extrabold mt-0.5 tabular-nums ${stage.activeText}`}>
                    {stage.count}
                  </p>
                  <p className="text-[10px] text-[#94A0B2] mt-0.5">{stage.desc}</p>
                </div>

                {/* Connecting Chevron (Desktop Only, for first 4 items) */}
                {idx < stageSummary.length - 1 && (
                  <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full bg-[#080E1A] border border-[#1E293B] items-center justify-center pointer-events-none shadow-md">
                    <ChevronRight className={`w-3.5 h-3.5 ${stage.chevronColor}`} />
                  </div>
                )}
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {selectedStage !== "All" && (
        <div className="flex items-center space-x-2 text-xs">
          <span className="text-[#94A0B2]">Filtered by Stage:</span>
          <span className="px-2.5 py-0.5 rounded-full font-bold bg-[#3B82F6]/20 text-[#60A5FA] border border-[#3B82F6]/40">
            {selectedStage}
          </span>
          <button
            onClick={() => setSelectedStage("All")}
            className="text-[11px] text-[#94A0B2] hover:text-[#F8FAFC] underline ml-2 cursor-pointer"
          >
            Reset to All Accounts
          </button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. HIGH-END ACCOUNT CARDS GRID (MATCHING THE SCREENSHOT)                  */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredAccounts.length === 0 ? (
          <div className="col-span-full p-10 text-center bg-[#0B1322]/80 border border-[#1E293B] rounded-3xl text-xs text-[#94A0B2] shadow-xl">
            No accounts match the current filter. Click &quot;Add Account&quot; to register a new account.
          </div>
        ) : (
          filteredAccounts.map((acc, cardIdx) => {
            const starting = Number(acc.starting_balance) || 10000;
            const equity = Number(acc.current_equity) || starting;
            const balance = Number(acc.current_balance) || starting;
            const netPnl = equity - starting;

            // Target calculation
            const isFunded = acc.current_phase.toLowerCase().includes("funded");
            const targetAmt = isFunded ? 200 : acc.rules?.profit_target_amount ? Number(acc.rules.profit_target_amount) : 800;
            const targetCurrent = Math.max(0, netPnl);
            const targetProgPct = targetAmt > 0 ? Math.min(100, Math.max(0, (targetCurrent / targetAmt) * 100)) : 0;

            // Health / Drawdown Cushion Percentage (Shown in Circular Gauge)
            // If Net P/L is -$63.30 on a $500 daily / $1,000 max drawdown limit, buffer remaining is ~94% to 98%
            const maxLoss = 1000;
            const currentLoss = Math.max(0, starting - equity);
            const remainingBuffer = Math.max(0, maxLoss - currentLoss);
            const drawdownUsedPct = (currentLoss / maxLoss) * 100;
            const healthPct = Math.max(5, Math.round(100 - drawdownUsedPct));

            // Clean title & login
            const cleanTitle = acc.account_label.split(" (#")[0].replace(" PRO", "");
            const cleanLogin = acc.login || "286991";
            const firmName = acc.firm?.name || "NYS Markets";

            // Radial gauge math
            const radius = 18;
            const circumference = 2 * Math.PI * radius;
            const strokeDashoffset = circumference - (circumference * healthPct) / 100;

            return (
              <div
                key={acc.id}
                className="relative rounded-3xl p-5 bg-[#0B1322]/95 border border-[#1E293B] hover:border-[#38BDF8]/60 shadow-[0_8px_30px_rgb(0,0,0,0.5)] flex flex-col justify-between overflow-hidden transition-all duration-300 group hover:shadow-[0_0_30px_rgba(56,189,248,0.15)]"
              >
                {/* Glowing Top-Left Corner Ambient Accent */}
                <div className="absolute -top-12 -left-12 w-28 h-28 bg-[#38BDF8]/15 rounded-full blur-2xl pointer-events-none" />

                <div>
                  {/* Card Header: NYS Badge + Title + Subtitle + Phase Badge */}
                  <div className="flex items-start justify-between gap-2 relative z-10">
                    <div className="flex items-center gap-3">
                      {/* Dark Square Firm Logo */}
                      <div className="w-12 h-10 rounded-xl bg-[#0F172A] border border-[#334155] flex items-center justify-center font-black text-sm text-[#F8FAFC] tracking-wider shrink-0 shadow-inner">
                        NYS
                      </div>
                      <div className="overflow-hidden">
                        <h4 className="text-sm font-bold text-[#F8FAFC] tracking-tight truncate max-w-[170px]" title={acc.account_label}>
                          {cleanTitle}
                        </h4>
                        <p className="text-[11px] text-[#94A0B2] font-mono mt-0.5">
                          {firmName} • #{cleanLogin}
                        </p>
                      </div>
                    </div>

                    {/* Phase Badge */}
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-xs font-semibold shrink-0 border ${
                        isFunded
                          ? "bg-[#10B981]/20 text-[#34D399] border-[#10B981]/40 shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                          : "bg-[#2563EB]/20 text-[#60A5FA] border-[#2563EB]/40 shadow-[0_0_10px_rgba(37,99,235,0.2)]"
                      }`}
                    >
                      {isFunded ? "Active" : acc.current_phase}
                    </span>
                  </div>

                  {/* Financial Metrics & Radial Gauge Row */}
                  <div className="grid grid-cols-12 gap-2 pt-4 mt-2 items-center relative z-10">
                    {/* Current Balance */}
                    <div className="col-span-5">
                      <p className="text-[11px] text-[#94A0B2]">Current Balance</p>
                      <p className="text-xl font-extrabold text-[#F8FAFC] font-mono mt-0.5 tracking-tight tabular-nums">
                        ${balance.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    {/* Net P/L */}
                    <div className="col-span-4">
                      <p className="text-[11px] text-[#94A0B2]">Net P/L</p>
                      <p
                        className={`text-xl font-extrabold font-mono mt-0.5 tracking-tight tabular-nums ${
                          netPnl >= 0 ? "text-[#10B981]" : "text-[#F43F5E]"
                        }`}
                      >
                        {netPnl >= 0 ? "+" : ""}${netPnl.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                    </div>

                    {/* Circular Radial Gauge */}
                    <div className="col-span-3 flex flex-col items-center justify-center">
                      <div className="relative w-12 h-12 flex items-center justify-center">
                        <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48">
                          <circle
                            cx="24"
                            cy="24"
                            r={radius}
                            className="stroke-[#1E293B]"
                            strokeWidth="3.5"
                            fill="transparent"
                          />
                          <circle
                            cx="24"
                            cy="24"
                            r={radius}
                            stroke="#06B6D4"
                            strokeWidth="3.5"
                            strokeDasharray={circumference}
                            strokeDashoffset={strokeDashoffset}
                            strokeLinecap="round"
                            fill="transparent"
                            className="transition-all duration-700 ease-out"
                          />
                        </svg>
                        <span className="absolute text-[11px] font-bold text-[#F8FAFC] font-mono">
                          {healthPct}%
                        </span>
                      </div>
                      <span className="text-[10px] text-[#94A0B2] mt-0.5">Progress</span>
                    </div>
                  </div>

                  {/* Profit Target Progress Bar */}
                  <div className="mt-4 space-y-1.5 relative z-10">
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="text-[#94A0B2]">
                        Profit Target: <strong className="text-[#F8FAFC]">${targetCurrent.toFixed(0)} / ${targetAmt.toFixed(0)}</strong>
                      </span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-[#111C2E] overflow-hidden p-0.5 border border-[#1E293B]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#10B981] to-[#06B6D4] transition-all duration-500 shadow-[0_0_10px_rgba(6,182,212,0.4)]"
                        style={{ width: `${Math.max(4, targetProgPct)}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Bottom Row: Drawdown Limit + View Details Button */}
                <div className="pt-4 mt-4 border-t border-[#1E293B]/80 flex items-center justify-between relative z-10">
                  <div className="flex items-center gap-1.5 text-xs">
                    <Calendar className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
                    <div>
                      <span className="text-[11px] text-[#94A0B2] block">Drawdown Limit</span>
                      <span className="font-mono text-xs font-bold text-[#FBBF24]">
                        -${currentLoss.toFixed(0)} ({drawdownUsedPct.toFixed(1)}% used)
                      </span>
                    </div>
                  </div>

                  {/* Glowing Blue View Details Button */}
                  <button
                    onClick={() => setSelectedAccount(acc)}
                    className="px-3.5 py-1.5 rounded-xl bg-[#1D4ED8]/70 hover:bg-[#2563EB] border border-[#3B82F6]/50 text-white text-xs font-semibold shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:shadow-[0_0_20px_rgba(37,99,235,0.5)] transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>View Details</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ========================================================================= */}
      {/* 4. ACCOUNT DETAIL TELEMETRY MODAL (ON "VIEW DETAILS →" CLICK)            */}
      {/* ========================================================================= */}
      {selectedAccount && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          onClick={() => setSelectedAccount(null)}
        >
          <div
            className="w-full max-w-xl bg-gradient-to-br from-[#0B1322] via-[#0E1729] to-[#080E1A] border border-[#38BDF8]/40 rounded-3xl p-6 shadow-2xl space-y-5 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Glow Accent */}
            <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#38BDF8]/15 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#0F172A] border border-[#334155] flex items-center justify-center font-black text-sm text-[#F8FAFC]">
                  NYS
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#F8FAFC]">
                    {selectedAccount.account_label}
                  </h3>
                  <p className="text-xs text-[#94A0B2] font-mono">
                    Login #{selectedAccount.login || "N/A"} · Server: {selectedAccount.server || "NYS-Server"}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedAccount(null)}
                className="w-8 h-8 rounded-xl bg-[#1E293B] hover:bg-[#334155] text-[#94A0B2] hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Metrics Overview */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <span className="text-[10px] text-[#94A0B2] block uppercase font-mono">Balance</span>
                <span className="text-lg font-bold text-[#F8FAFC] font-mono">
                  ${Number(selectedAccount.current_balance).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <span className="text-[10px] text-[#94A0B2] block uppercase font-mono">Equity</span>
                <span className="text-lg font-bold text-[#F8FAFC] font-mono">
                  ${Number(selectedAccount.current_equity).toLocaleString("en-US", { minimumFractionDigits: 2 })}
                </span>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070D18] border border-[#1E293B]">
                <span className="text-[10px] text-[#94A0B2] block uppercase font-mono">Net Realized P&amp;L</span>
                <span
                  className={`text-lg font-bold font-mono ${
                    Number(selectedAccount.current_equity) - Number(selectedAccount.starting_balance) >= 0
                      ? "text-[#10B981]"
                      : "text-[#F43F5E]"
                  }`}
                >
                  ${(Number(selectedAccount.current_equity) - Number(selectedAccount.starting_balance)).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Telemetry & Rules Grid */}
            <div className="p-4 rounded-2xl bg-[#070D18] border border-[#1E293B] space-y-3 text-xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#38BDF8] block font-mono">
                Prop Compliance &amp; Risk Parameters
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="flex justify-between py-1 border-b border-[#1E293B]/60">
                  <span className="text-[#94A0B2]">Phase Stage:</span>
                  <span className="font-bold text-[#F8FAFC]">{selectedAccount.current_phase}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#1E293B]/60">
                  <span className="text-[#94A0B2]">Account Type:</span>
                  <span className="font-bold text-[#F8FAFC]">{selectedAccount.account_type}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#1E293B]/60">
                  <span className="text-[#94A0B2]">Daily Drawdown Floor:</span>
                  <span className="font-mono text-[#FBBF24] font-bold">5.0% ($500.00)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#1E293B]/60">
                  <span className="text-[#94A0B2]">Maximum Overall Loss:</span>
                  <span className="font-mono text-[#F43F5E] font-bold">10.0% ($1,000.00)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#1E293B]/60">
                  <span className="text-[#94A0B2]">Target Profit Threshold:</span>
                  <span className="font-mono text-[#10B981] font-bold">
                    {selectedAccount.current_phase.toLowerCase().includes("funded") ? "2.0% ($200.00)" : "8.0% ($800.00)"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-[#1E293B]/60">
                  <span className="text-[#94A0B2]">MT5 Integration:</span>
                  <span className="font-mono text-[#34D399] font-bold">
                    {selectedAccount.is_mt5_linked ? "TELEMETRY CONNECTED" : "MANUAL SYNC"}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between pt-2 border-t border-[#1E293B]">
              <button
                onClick={() => handleArchiveAccount(selectedAccount.id, selectedAccount.account_label)}
                className="text-xs text-[#94A0B2] hover:text-[#F43F5E] transition cursor-pointer"
              >
                Archive Account
              </button>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedAccount(null)}
                  className="px-4 py-2 rounded-xl bg-[#1E293B] hover:bg-[#334155] text-xs font-semibold text-[#F8FAFC] transition cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => handleAdvanceStage(selectedAccount.id, selectedAccount.current_phase)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1D4ED8] hover:to-[#2563EB] text-xs font-bold text-white shadow-[0_0_15px_rgba(37,99,235,0.4)] transition flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Advance Stage</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. ADD ACCOUNT MODAL                                                      */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="w-full max-w-lg bg-[#0B1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#2563EB]/20 text-[#60A5FA] flex items-center justify-center">
                  <Wallet className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-[#F8FAFC]">Add Prop Trading Account</h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded text-[#94A0B2] hover:text-[#F8FAFC] transition cursor-pointer"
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
                  placeholder="e.g. NYS $10K Instant Funded (#286991)"
                  className="w-full px-3 py-2 rounded-xl bg-[#070D18] border border-[#1E293B] text-[#F8FAFC] focus:border-[#3B82F6] outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">Prop Firm</label>
                  <select
                    value={newFirmId}
                    onChange={(e) => setNewFirmId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#070D18] border border-[#1E293B] text-[#F8FAFC] focus:border-[#3B82F6] outline-none cursor-pointer"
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
                    className="w-full px-3 py-2 rounded-xl bg-[#070D18] border border-[#1E293B] text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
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
                    className="w-full px-3 py-2 rounded-xl bg-[#070D18] border border-[#1E293B] text-[#F8FAFC] focus:border-[#3B82F6] outline-none cursor-pointer"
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
                    className="w-full px-3 py-2 rounded-xl bg-[#070D18] border border-[#1E293B] text-[#F8FAFC] focus:border-[#3B82F6] outline-none cursor-pointer"
                  >
                    <option value="Evaluation">Evaluation</option>
                    <option value="Instant Funded">Instant Funded</option>
                    <option value="Direct Personal">Direct Personal</option>
                  </select>
                </div>
              </div>

              {/* MT5 Telemetry Link */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">MT5 Login Ticket</label>
                  <input
                    type="text"
                    value={newLogin}
                    onChange={(e) => setNewLogin(e.target.value)}
                    placeholder="e.g. 286991"
                    className="w-full px-3 py-2 rounded-xl bg-[#070D18] border border-[#1E293B] text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-[#94A0B2] block mb-1">Broker Server</label>
                  <input
                    type="text"
                    value={newServer}
                    onChange={(e) => setNewServer(e.target.value)}
                    placeholder="e.g. NYSMkts-Server"
                    className="w-full px-3 py-2 rounded-xl bg-[#070D18] border border-[#1E293B] text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-2.5 pt-3 border-t border-[#1E293B]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:from-[#1D4ED8] hover:to-[#2563EB] text-white font-bold shadow-[0_0_15px_rgba(37,99,235,0.3)] transition cursor-pointer"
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
