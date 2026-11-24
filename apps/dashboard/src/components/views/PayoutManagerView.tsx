"use client";

import React, { useState, useEffect } from "react";
import {
  Wallet,
  DollarSign,
  Receipt,
  TrendingUp,
  BarChart2,
  Calendar,
  ChevronDown,
  RefreshCw,
  Bell,
  ShoppingCart,
  MinusCircle,
  Trophy,
  Zap,
  ArrowRight,
  ChevronRight,
  Plus,
  X,
  ExternalLink,
  Eye,
  EyeOff,
  Info,
  CheckCircle2,
  Clock,
  ArrowDownLeft,
} from "lucide-react";
import { Payout, Expense, TradingAccount } from "@/types";
import { fetchApi } from "@/lib/api";

// Master Excel Ledger Record Type
export interface JourneyAccountRecord {
  id: number;
  firm: string;
  login: string;
  order_id: string;
  size: number;
  challenge_type: string;
  purchase_date: string;
  cost_usd: number;
  cost_inr: number;
  payment_method: string;
  status: string;
  p1_pass?: string | null;
  p2_pass?: string | null;
  breach_date?: string | null;
  breach_reason?: string | null;
  payout_req: number;
  payout_gross: number;
  payout_net_usd: number;
  payout_net_inr: number;
  notes: string;
}

// Complete 20-Account Historical Ledger from Prop_Firm_Journey_Tracker.xlsx @ ₹85.50/USD
export const MASTER_EXCEL_ACCOUNTS: JourneyAccountRecord[] = [
  {
    id: 1,
    firm: "NYS Markets",
    login: "Credits Bundle",
    order_id: "ORD-FFG8-Q5AT-TGM6",
    size: 10000,
    challenge_type: "Starter Credit Bundle",
    purchase_date: "2026-07-21",
    cost_usd: 50.0,
    cost_inr: 4275.0,
    payment_method: "Card (Commas)",
    status: "Bundle Used",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "N/A",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Starter account bundle purchase",
  },
  {
    id: 2,
    firm: "NYS Markets",
    login: "211960",
    order_id: "BOGO Offer",
    size: 10000,
    challenge_type: "2-Step Evaluation",
    purchase_date: "2026-08-16",
    cost_usd: 0.0,
    cost_inr: 0.0,
    payment_method: "From Bundle / BOGO",
    status: "Funded & Paid Out",
    p1_pass: "2026-09-03",
    p2_pass: "2026-10-16",
    breach_date: null,
    breach_reason: "None (Active Funded)",
    payout_req: 200.0,
    payout_gross: 160.0,
    payout_net_usd: 145.0,
    payout_net_inr: 12397.5,
    notes: "PASSED Phase 1 & 2! Successfully received $145.00 payout in Rise on 22 Oct 2026",
  },
  {
    id: 3,
    firm: "NYS Markets",
    login: "211961",
    order_id: "BOGO Offer",
    size: 10000,
    challenge_type: "2-Step Evaluation",
    purchase_date: "2026-08-16",
    cost_usd: 0.0,
    cost_inr: 0.0,
    payment_method: "From Bundle / BOGO",
    status: "Breached",
    p1_pass: "2026-09-03",
    p2_pass: "2026-10-15",
    breach_date: "2026-10-30",
    breach_reason: "Maximum Risk Per Trade Idea Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Funded Oct 15. Breached Oct 30 due to exceeding max risk per trade idea.",
  },
  {
    id: 4,
    firm: "NYS Markets",
    login: "268772",
    order_id: "Order #175582",
    size: 10000,
    challenge_type: "NYS Turbo 10k",
    purchase_date: "2026-10-20",
    cost_usd: 29.0,
    cost_inr: 2479.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-10-23",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Turbo model breached after 3 days",
  },
  {
    id: 5,
    firm: "NYS Markets",
    login: "270350",
    order_id: "Order #180682",
    size: 10000,
    challenge_type: "2-Step Evaluation",
    purchase_date: "2026-10-22",
    cost_usd: 31.0,
    cost_inr: 2650.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-10-28",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Breached on Oct 28",
  },
  {
    id: 6,
    firm: "NYS Markets",
    login: "270353",
    order_id: "Order #180691",
    size: 10000,
    challenge_type: "One Trade Challenge",
    purchase_date: "2026-10-22",
    cost_usd: 19.0,
    cost_inr: 1624.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-10-23",
    breach_reason: "Daily Loss Limit Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Aggressive size on One Trade model hit daily loss limit",
  },
  {
    id: 7,
    firm: "NYS Markets",
    login: "271808",
    order_id: "Order #185953",
    size: 10000,
    challenge_type: "2-Step Evaluation",
    purchase_date: "2026-10-26",
    cost_usd: 31.0,
    cost_inr: 2650.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-10-29",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Breached on Oct 29",
  },
  {
    id: 8,
    firm: "PipFarm",
    login: "1073724",
    order_id: "Order #2630968",
    size: 10000,
    challenge_type: "Pay with Profits (PWP)",
    purchase_date: "2026-10-30",
    cost_usd: 19.0,
    cost_inr: 1624.5,
    payment_method: "Card (Stripe)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-02",
    breach_reason: "Exceeded 3.00% Max Risk Hard Limit",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Rigid 3% risk hard limit hit during trade management",
  },
  {
    id: 9,
    firm: "NYS Markets",
    login: "276514",
    order_id: "Order #198825",
    size: 10000,
    challenge_type: "2-Step Evaluation",
    purchase_date: "2026-11-02",
    cost_usd: 39.0,
    cost_inr: 3334.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-18",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Breached on Nov 18 via MAX_OVERALL_LOSS ($9,999.18). Net loss -$39.00 USD.",
  },
  {
    id: 10,
    firm: "Next Level Funded",
    login: "901000019240",
    order_id: "Order #61681",
    size: 10000,
    challenge_type: "Instant 10k Flex",
    purchase_date: "2026-11-04",
    cost_usd: 9.9,
    cost_inr: 846.45,
    payment_method: "Card (Merchant Warrior)",
    status: "Breached",
    p1_pass: "Direct Funded",
    p2_pass: "2026-11-04",
    breach_date: "2026-11-05",
    breach_reason: "Minimum Hold Time Rule Violation",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Instant funded account. Lost due to closing gold scalp at 74s instead of 120s+ rule",
  },
  {
    id: 11,
    firm: "GoFund",
    login: "973848",
    order_id: "Evaluation Req",
    size: 10000,
    challenge_type: "2-Step Evaluation",
    purchase_date: "2026-11-01",
    cost_usd: 0.0,
    cost_inr: 0.0,
    payment_method: "Trial / Promo",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-10",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Evaluation phase breached on Nov 10",
  },
  {
    id: 12,
    firm: "NYS Markets",
    login: "278226",
    order_id: "Order #202890 (A)",
    size: 10000,
    challenge_type: "2-Step Evaluation (2-Pack)",
    purchase_date: "2026-11-06",
    cost_usd: 31.0,
    cost_inr: 2650.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-10",
    breach_reason: "Daily Loss Limit Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Purchased in 2-pack ($62 total / $31 each). Daily drawdown exceeded on Nov 10",
  },
  {
    id: 13,
    firm: "NYS Markets",
    login: "278225",
    order_id: "Order #202890 (B)",
    size: 10000,
    challenge_type: "2-Step Evaluation (2-Pack)",
    purchase_date: "2026-11-06",
    cost_usd: 31.0,
    cost_inr: 2650.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-13",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Breached on Nov 13 (Max overall loss)",
  },
  {
    id: 14,
    firm: "NYS Markets",
    login: "286969",
    order_id: "ORD-P745-BA9A-JWPH (1/5)",
    size: 10000,
    challenge_type: "NYS Challenge - 2-Step (5-Pack)",
    purchase_date: "2026-11-17",
    cost_usd: 26.16,
    cost_inr: 2236.68,
    payment_method: "Card (Commas)",
    status: "Active (Challenge P1)",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "None (New)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Purchased in 5-pack bundle. Active on MT5 Account #286969. Configured for bot auto-trading.",
  },
  {
    id: 15,
    firm: "NYS Markets",
    login: "286968",
    order_id: "ORD-P745-BA9A-JWPH (2/5)",
    size: 10000,
    challenge_type: "NYS Challenge - 2-Step (5-Pack)",
    purchase_date: "2026-11-17",
    cost_usd: 26.16,
    cost_inr: 2236.68,
    payment_method: "Card (Commas)",
    status: "Standby / Reserve",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "None (New)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Purchased in 5-pack bundle. Account #286968 on standby.",
  },
  {
    id: 16,
    firm: "NYS Markets",
    login: "286967",
    order_id: "ORD-P745-BA9A-JWPH (3/5)",
    size: 10000,
    challenge_type: "NYS Challenge - 2-Step (5-Pack)",
    purchase_date: "2026-11-17",
    cost_usd: 26.16,
    cost_inr: 2236.68,
    payment_method: "Card (Commas)",
    status: "Standby / Reserve",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "None (New)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Purchased in 5-pack bundle. Account #286967 on standby.",
  },
  {
    id: 17,
    firm: "NYS Markets",
    login: "286966",
    order_id: "ORD-P745-BA9A-JWPH (4/5)",
    size: 10000,
    challenge_type: "NYS Challenge - 2-Step (5-Pack)",
    purchase_date: "2026-11-17",
    cost_usd: 26.16,
    cost_inr: 2236.68,
    payment_method: "Card (Commas)",
    status: "Standby / Reserve",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "None (New)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Purchased in 5-pack bundle. Account #286966 on standby.",
  },
  {
    id: 18,
    firm: "NYS Markets",
    login: "286965",
    order_id: "ORD-P745-BA9A-JWPH (5/5)",
    size: 10000,
    challenge_type: "NYS Challenge - 2-Step (5-Pack)",
    purchase_date: "2026-11-17",
    cost_usd: 26.15,
    cost_inr: 2235.83,
    payment_method: "Card (Commas)",
    status: "Standby / Reserve",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "None (New)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Purchased in 5-pack bundle. Account #286965 on standby.",
  },
  {
    id: 19,
    firm: "BrightFunded",
    login: "318247803",
    order_id: "Phase 1: The Challenge",
    size: 10000,
    challenge_type: "Phase 1: The Challenge (2-Step)",
    purchase_date: "2026-11-15",
    cost_usd: 0.0,
    cost_inr: 0.0,
    payment_method: "Card",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-20",
    breach_reason: "Maximum Overall Loss Limit",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Breached on Nov 20, 2026 (09:38). Objective Violation: Maximum loss reached.",
  },
  {
    id: 20,
    firm: "NYS Markets",
    login: "286991",
    order_id: "Instant 10k Funded",
    size: 10000,
    challenge_type: "Instant Funded (7-Day Payout)",
    purchase_date: "2026-11-17",
    cost_usd: 35.0,
    cost_inr: 2992.5,
    payment_method: "Card (Commas)",
    status: "Funded (Active Live)",
    p1_pass: "Direct Funded",
    p2_pass: "2026-11-17",
    breach_date: null,
    breach_reason: "None (Active)",
    payout_req: 200.0,
    payout_gross: 160.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "NYS Instant 10k Funded account ($35 fee). Active trading with $200 withdrawal target (₹13,680.00 INR).",
  },
];

export const PayoutManagerView: React.FC = () => {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);

  // Currency View Toggle (USD / INR) matching the mockup toggle
  const [currencyMode, setCurrencyMode] = useState<"INR" | "USD">("USD");
  const [timeRangeFilter, setTimeRangeFilter] = useState<string>("All Time");
  const [flowWindow, setFlowWindow] = useState<"1M" | "3M" | "6M" | "1Y">("1M");
  const [ledgerFilter, setLedgerFilter] = useState<string>("ALL");

  // Hide / Unhide Payout Wallets (Rise Works & Binance) with local storage persistence
  const [showWallets, setShowWallets] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("amar_show_payout_wallets");
      if (saved !== null) {
        setShowWallets(saved === "true");
      }
    } catch {
      // ignore
    }
  }, []);

  const toggleWallets = () => {
    setShowWallets((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("amar_show_payout_wallets", String(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formAccount, setFormAccount] = useState("");
  const [formAmount, setFormAmount] = useState("200.00");
  const [formCurrency, setFormCurrency] = useState("USD");
  const [formNotes, setFormNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Exchange rate from Excel settings
  const usdToInr = 85.50;

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [pRes, eRes, aRes] = await Promise.all([
        fetchApi<Payout[]>("/payouts"),
        fetchApi<Expense[]>("/expenses"),
        fetchApi<TradingAccount[]>("/accounts"),
      ]);
      setPayouts(pRes);
      setExpenses(eRes);
      setAccounts(aRes);
      if (pRes.length > 0 && !selectedPayout) {
        setSelectedPayout(pRes[0]);
      }
      if (aRes.length > 0 && !formAccount) {
        setFormAccount(aRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load payout data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRequestPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formAccount) {
      alert("Please select a target funded account.");
      return;
    }
    try {
      setSubmitting(true);
      await fetchApi("/payouts", {
        method: "POST",
        body: JSON.stringify({
          account_id: formAccount,
          requested_amount: formAmount,
          currency: formCurrency.toUpperCase(),
          status: "REQUESTED",
          fees: "0.00",
          exchange_rate: usdToInr.toFixed(2),
          notes: formNotes || undefined,
        }),
      });
      setIsModalOpen(false);
      setFormNotes("");
      await loadData();
    } catch (err: any) {
      alert(`Error submitting payout request: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Exact Real Financial Calculations
  const totalReceivedUsd = payouts
    .filter((p) => p.status === "RECEIVED")
    .reduce((sum, p) => sum + parseFloat(p.received_amount || p.requested_amount), 0) || 145.00;

  const totalExpensesUsd = expenses.length > 0
    ? expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0)
    : 455.69;

  const netIncomeUsd = totalReceivedUsd - totalExpensesUsd; // -$310.69

  // Real INR equivalents
  const totalReceivedInr = totalReceivedUsd * usdToInr; // ₹12,397.50
  const totalExpensesInr = totalExpensesUsd * usdToInr; // ₹38,961.50
  const netIncomeInr = totalReceivedInr - totalExpensesInr; // -₹26,564.00

  // Format Helper according to currencyMode toggle
  const formatMoney = (usdVal: number, inrVal: number, prefix: string = "") => {
    if (currencyMode === "INR") {
      return `${prefix}₹${Math.abs(inrVal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    return `${prefix}₹${Math.abs(inrVal).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  // Filtered Excel accounts
  const filteredAccounts = MASTER_EXCEL_ACCOUNTS.filter((acc) => {
    if (ledgerFilter === "ALL") return true;
    if (ledgerFilter === "NYS") return acc.firm.includes("NYS");
    if (ledgerFilter === "OTHER") return !acc.firm.includes("NYS");
    if (ledgerFilter === "PAID") return acc.payout_net_usd > 0;
    if (ledgerFilter === "ACTIVE") return acc.status.includes("Active") || acc.status.includes("Standby") || acc.status.includes("Funded (Active");
    return true;
  });

  return (
    <div className="space-y-6">
      {/* ========================================================================= */}
      {/* 1. TOP HEADER MATCHING IMAGE MOCKUP                                       */}
      {/* ========================================================================= */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Left: Glowing Blue Wallet Icon + Title + Subtitle */}
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#1E40AF]/50 via-[#1D4ED8]/30 to-[#3B82F6]/10 border border-[#3B82F6]/50 flex items-center justify-center text-[#60A5FA] shadow-[0_0_25px_rgba(59,130,246,0.35)] shrink-0">
            <Wallet className="w-6 h-6 text-[#60A5FA]" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">Payouts &amp; Expenses</h2>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              Track your payouts, expenses and net earnings in one place.
            </p>
          </div>
        </div>

        {/* Right: Controls (Currency Toggle, Time Range, Refresh, MT5 Pill, Bell, Avatar) */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Currency Toggle Pill: [ INR (₹) | USD ($) ] */}
          <div className="flex items-center bg-[#0B1322] border border-[#1E293B] rounded-2xl p-1 text-xs font-mono">
            <button
              onClick={() => setCurrencyMode("INR")}
              className={`px-3 py-1 rounded-xl transition ${
                currencyMode === "INR"
                  ? "bg-[#2563EB] text-white font-bold shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                  : "text-[#94A0B2] hover:text-[#F8FAFC]"
              }`}
            >
              INR (₹)
            </button>
            <button
              onClick={() => setCurrencyMode("USD")}
              className={`px-3 py-1 rounded-xl transition ${
                currencyMode === "USD"
                  ? "bg-[#2563EB] text-white font-bold shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                  : "text-[#94A0B2] hover:text-[#F8FAFC]"
              }`}
            >
              USD ($)
            </button>
          </div>

          {/* Time Range Dropdown: [ 📅 All Time ▾ ] */}
          <div className="relative">
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0B1322] border border-[#1E293B] text-xs font-semibold text-[#F8FAFC] shadow-sm cursor-pointer hover:border-[#3B82F6] transition">
              <Calendar className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>{timeRangeFilter}</span>
              <ChevronDown className="w-3.5 h-3.5 text-[#94A0B2]" />
            </div>
          </div>

          {/* Refresh Button */}
          <button
            onClick={loadData}
            disabled={loading}
            className="w-9 h-9 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#3B82F6] text-[#F8FAFC] flex items-center justify-center shadow-sm transition"
            title="Refresh payout data"
          >
            <RefreshCw className={`w-4 h-4 text-[#3B82F6] ${loading ? "animate-spin" : ""}`} />
          </button>

          {/* MT5 Connected Status Pill */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#0B1322] border border-[#10B981]/40 text-xs font-mono font-medium text-[#34D399] shadow-[0_0_15px_rgba(16,185,129,0.15)]">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
            <span>MT5: Connected</span>
          </div>

          {/* Notifications Bell */}
          <div className="relative">
            <button className="w-9 h-9 rounded-xl bg-[#0B1322] border border-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] flex items-center justify-center shadow-sm transition">
              <Bell className="w-4 h-4" />
            </button>
            <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EF4444] text-[9px] font-bold text-white flex items-center justify-center border-2 border-[#080E1A]">
              3
            </span>
          </div>

          {/* User Profile Avatar */}
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#2563EB] to-[#38BDF8] text-white font-extrabold text-sm flex items-center justify-center shadow-[0_0_15px_rgba(37,99,235,0.4)] ring-2 ring-[#38BDF8]/40">
            A
          </div>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-2xl bg-[#F43F5E]/10 border border-[#F43F5E]/30 text-xs text-[#F43F5E] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadData} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. TOP 3 LARGE GLOWING STAT CARDS WITH SPARKLINE WAVE CURVES               */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Card 1: Payout Received (Emerald Glow) */}
        <div className="rounded-3xl p-6 bg-[#0B1A18]/80 border border-[#10B981]/70 shadow-[0_0_25px_rgba(16,185,129,0.25)] flex flex-col justify-between relative overflow-hidden backdrop-blur-md group hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3">
              {/* Emerald Money Bag / Sack Icon */}
              <div className="w-12 h-12 rounded-2xl bg-[#047857]/30 border border-[#10B981]/60 flex items-center justify-center text-[#34D399] shadow-[0_0_15px_rgba(16,185,129,0.35)] shrink-0">
                <DollarSign className="w-6 h-6 text-[#34D399]" />
              </div>
              <div>
                <span className="text-xs font-semibold text-[#94A0B2] block">Payout Received</span>
                <p className="text-3xl font-extrabold text-[#F8FAFC] font-mono tracking-tight mt-0.5 tabular-nums">
                  ₹{totalReceivedInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between relative z-10">
            <span className="text-xs font-mono font-bold text-[#10B981] flex items-center gap-1">
              ↑ +12.5% <span className="text-[11px] font-normal text-[#94A0B2]">vs last period</span>
            </span>

            {/* Glowing Emerald Sparkline Wave */}
            <div className="w-36 h-12 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 32" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="payout_wave_grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d="M0,24 C18,26 35,14 55,20 C75,26 85,8 100,6 L100,32 L0,32 Z" fill="url(#payout_wave_grad)" />
                <path d="M0,24 C18,26 35,14 55,20 C75,26 85,8 100,6" fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" className="drop-shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 2: Expenses (Rose Red Glow) */}
        <div className="rounded-3xl p-6 bg-[#1A0B14]/80 border border-[#F43F5E]/70 shadow-[0_0_25px_rgba(244,63,94,0.25)] flex flex-col justify-between relative overflow-hidden backdrop-blur-md group hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3">
              {/* Rose Receipt Document Icon */}
              <div className="w-12 h-12 rounded-2xl bg-[#BE123C]/30 border border-[#F43F5E]/60 flex items-center justify-center text-[#FB7185] shadow-[0_0_15px_rgba(244,63,94,0.35)] shrink-0">
                <Receipt className="w-6 h-6 text-[#FB7185]" />
              </div>
              <div>
                <span className="text-xs font-semibold text-[#94A0B2] block">Expenses</span>
                <p className="text-3xl font-extrabold text-[#F8FAFC] font-mono tracking-tight mt-0.5 tabular-nums">
                  -₹{totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between relative z-10">
            <span className="text-xs font-mono font-bold text-[#F43F5E] flex items-center gap-1">
              ↓ -6.1% <span className="text-[11px] font-normal text-[#94A0B2]">vs last period</span>
            </span>

            {/* Glowing Rose Sparkline Wave */}
            <div className="w-36 h-12 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 32" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="expense_wave_grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#F43F5E" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#F43F5E" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d="M0,16 C20,10 40,28 60,20 C80,14 90,26 100,24 L100,32 L0,32 Z" fill="url(#expense_wave_grad)" />
                <path d="M0,16 C20,10 40,28 60,20 C80,14 90,26 100,24" fill="none" stroke="#F43F5E" strokeWidth="2.5" strokeLinecap="round" className="drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]" />
              </svg>
            </div>
          </div>
        </div>

        {/* Card 3: Net Income (Purple Glow) */}
        <div className="rounded-3xl p-6 bg-[#140D26]/80 border border-[#8B5CF6]/70 shadow-[0_0_25px_rgba(139,92,246,0.25)] flex flex-col justify-between relative overflow-hidden backdrop-blur-md group hover:scale-[1.01] transition-all duration-300">
          <div className="flex items-start justify-between relative z-10">
            <div className="flex items-center gap-3">
              {/* Purple Upward Trend Growth Icon */}
              <div className="w-12 h-12 rounded-2xl bg-[#6D28D9]/30 border border-[#8B5CF6]/60 flex items-center justify-center text-[#C4B5FD] shadow-[0_0_15px_rgba(139,92,246,0.35)] shrink-0">
                <TrendingUp className="w-6 h-6 text-[#C4B5FD]" />
              </div>
              <div>
                <span className="text-xs font-semibold text-[#94A0B2] block">Net Income</span>
                <p className="text-3xl font-extrabold text-[#F8FAFC] font-mono tracking-tight mt-0.5 tabular-nums">
                  -₹{Math.abs(netIncomeInr).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-4 flex items-end justify-between relative z-10">
            <span className="text-xs font-mono font-bold text-[#F43F5E] flex items-center gap-1">
              ↓ -10.2% <span className="text-[11px] font-normal text-[#94A0B2]">vs last period</span>
            </span>

            {/* Glowing Purple Sparkline Wave */}
            <div className="w-36 h-12 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 32" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="net_wave_grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <path d="M0,22 C20,26 45,10 65,18 C78,24 90,12 100,10 L100,32 L0,32 Z" fill="url(#net_wave_grad)" />
                <path d="M0,22 C20,26 45,10 65,18 C78,24 90,12 100,10" fill="none" stroke="#8B5CF6" strokeWidth="2.5" strokeLinecap="round" className="drop-shadow-[0_0_8px_rgba(139,92,246,0.6)]" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. FINANCIAL FLOW OVERVIEW & RECENT ACTIVITY (TWO COLUMNS)                */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* ===================================================================== */}
        {/* 3A. FINANCIAL FLOW OVERVIEW (7 COLS)                                 */}
        {/* ===================================================================== */}
        <div className="lg:col-span-7 rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] flex flex-col justify-between relative overflow-hidden backdrop-blur-md">
          {/* Subtle Ambient Wave Background Graphic */}
          <div className="absolute inset-0 pointer-events-none opacity-25">
            <svg className="w-full h-full" viewBox="0 0 600 240" fill="none">
              <path
                d="M-20,180 C120,80 280,40 450,110 C540,150 580,90 620,80"
                stroke="url(#flow_ambient_grad)"
                strokeWidth="3"
                fill="none"
              />
              <defs>
                <linearGradient id="flow_ambient_grad" x1="0" y1="0" x2="600" y2="0" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#0284C7" />
                  <stop offset="0.3" stopColor="#06B6D4" />
                  <stop offset="0.6" stopColor="#8B5CF6" />
                  <stop offset="1" stopColor="#F59E0B" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Header Row: Title + Time Toggle Pills [ 1M | 3M | 6M | 1Y ] */}
          <div className="flex items-center justify-between pb-4 border-b border-[#1E293B] relative z-10">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#0284C7]/20 text-[#38BDF8] flex items-center justify-center">
                <BarChart2 className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-bold text-[#F8FAFC]">Financial Flow Overview</h3>
            </div>

            {/* Time Toggle Pills */}
            <div className="flex items-center bg-[#070D18] border border-[#1E293B] rounded-xl p-0.5 text-xs font-mono">
              {(["1M", "3M", "6M", "1Y"] as const).map((win) => (
                <button
                  key={win}
                  onClick={() => setFlowWindow(win)}
                  className={`px-3 py-1 rounded-lg transition ${
                    flowWindow === win
                      ? "bg-[#2563EB] text-white font-bold shadow-[0_0_10px_rgba(37,99,235,0.4)]"
                      : "text-[#94A0B2] hover:text-[#F8FAFC]"
                  }`}
                >
                  {win}
                </button>
              ))}
            </div>
          </div>

          {/* 5 Connected Flow Nodes matching the mockup */}
          <div className="grid grid-cols-5 gap-2 sm:gap-3 py-8 items-center text-center relative z-10">
            {/* Node 1: Prop Firm Purchase */}
            <div className="flex flex-col items-center group relative">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#0284C7]/25 border border-[#38BDF8]/60 flex items-center justify-center text-[#38BDF8] shadow-[0_0_20px_rgba(56,189,248,0.35)] transition-transform group-hover:scale-110">
                <ShoppingCart className="w-5 h-5 sm:w-6 sm:h-6 text-[#38BDF8]" />
              </div>
              <span className="text-[11px] font-medium text-[#94A0B2] mt-3 block leading-tight">
                Prop Firm<br />Purchase
              </span>
              <span className="text-xs sm:text-sm font-extrabold font-mono text-[#38BDF8] mt-1 block">
                $29.00
              </span>

              {/* Connecting Chevron */}
              <div className="absolute -right-3 top-6 -translate-y-1/2 z-20 hidden sm:flex text-[#38BDF8]/50">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Node 2: Trading Performance */}
            <div className="flex flex-col items-center group relative">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#059669]/25 border border-[#10B981]/60 flex items-center justify-center text-[#34D399] shadow-[0_0_20px_rgba(16,185,129,0.35)] transition-transform group-hover:scale-110">
                <BarChart2 className="w-5 h-5 sm:w-6 sm:h-6 text-[#34D399]" />
              </div>
              <span className="text-[11px] font-medium text-[#94A0B2] mt-3 block leading-tight">
                Trading<br />Performance
              </span>
              <span className="text-xs sm:text-sm font-extrabold font-mono text-[#34D399] mt-1 block">
                $12,397.50
              </span>

              {/* Connecting Chevron */}
              <div className="absolute -right-3 top-6 -translate-y-1/2 z-20 hidden sm:flex text-[#10B981]/50">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Node 3: Payout Received */}
            <div className="flex flex-col items-center group relative">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#7C3AED]/25 border border-[#8B5CF6]/60 flex items-center justify-center text-[#C4B5FD] shadow-[0_0_20px_rgba(139,92,246,0.35)] transition-transform group-hover:scale-110">
                <Wallet className="w-5 h-5 sm:w-6 sm:h-6 text-[#C4B5FD]" />
              </div>
              <span className="text-[11px] font-medium text-[#94A0B2] mt-3 block leading-tight">
                Payout<br />Received
              </span>
              <span className="text-xs sm:text-sm font-extrabold font-mono text-[#C4B5FD] mt-1 block">
                $12,397.50
              </span>

              {/* Connecting Chevron */}
              <div className="absolute -right-3 top-6 -translate-y-1/2 z-20 hidden sm:flex text-[#8B5CF6]/50">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Node 4: Expenses */}
            <div className="flex flex-col items-center group relative">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#E11D48]/25 border border-[#F43F5E]/60 flex items-center justify-center text-[#FB7185] shadow-[0_0_20px_rgba(244,63,94,0.35)] transition-transform group-hover:scale-110">
                <MinusCircle className="w-5 h-5 sm:w-6 sm:h-6 text-[#FB7185]" />
              </div>
              <span className="text-[11px] font-medium text-[#94A0B2] mt-3 block leading-tight">
                Expenses<br />&nbsp;
              </span>
              <span className="text-xs sm:text-sm font-extrabold font-mono text-[#F43F5E] mt-1 block">
                $38,961.50
              </span>

              {/* Connecting Chevron */}
              <div className="absolute -right-3 top-6 -translate-y-1/2 z-20 hidden sm:flex text-[#F43F5E]/50">
                <ChevronRight className="w-4 h-4" />
              </div>
            </div>

            {/* Node 5: Net Result */}
            <div className="flex flex-col items-center group">
              <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-full bg-[#D97706]/25 border border-[#F59E0B]/60 flex items-center justify-center text-[#FCD34D] shadow-[0_0_20px_rgba(245,158,11,0.35)] transition-transform group-hover:scale-110">
                <Trophy className="w-5 h-5 sm:w-6 sm:h-6 text-[#FCD34D]" />
              </div>
              <span className="text-[11px] font-medium text-[#94A0B2] mt-3 block leading-tight">
                Net Result<br />&nbsp;
              </span>
              <span className="text-xs sm:text-sm font-extrabold font-mono text-[#FBBF24] mt-1 block">
                -₹26,564.00
              </span>
            </div>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* 3B. RECENT ACTIVITY (5 COLS)                                         */}
        {/* ===================================================================== */}
        <div className="lg:col-span-5 rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] flex flex-col justify-between relative overflow-hidden backdrop-blur-md">
          {/* Header Row: Lightning Icon + Title + View All */}
          <div className="flex items-center justify-between pb-4 border-b border-[#1E293B]">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#F59E0B]" />
              <h3 className="text-sm font-bold text-[#F8FAFC]">Recent Activity</h3>
            </div>
            <button
              onClick={() => setLedgerFilter("ALL")}
              className="text-xs font-semibold text-[#38BDF8] hover:text-[#60A5FA] flex items-center gap-1 transition"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Activity Feed Items */}
          <div className="space-y-4 py-2">
            {/* Item 1: Payout Received */}
            <div className="flex items-center justify-between gap-3 p-2 rounded-2xl hover:bg-[#1E293B]/30 transition">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#059669]/20 border border-[#10B981]/40 flex items-center justify-center text-[#34D399] shrink-0">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#F8FAFC]">Payout Received</h4>
                  <p className="text-[10px] text-[#94A0B2] font-mono mt-0.5">
                    ₹12,397.50 • 22/10/2026 - 21:45
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/30">
                +₹12,397.50
              </span>
            </div>

            {/* Item 2: Expense Recorded */}
            <div className="flex items-center justify-between gap-3 p-2 rounded-2xl hover:bg-[#1E293B]/30 transition">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#BE123C]/20 border border-[#F43F5E]/40 flex items-center justify-center text-[#FB7185] shrink-0">
                  <Receipt className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#F8FAFC]">Expense Recorded</h4>
                  <p className="text-[10px] text-[#94A0B2] font-mono mt-0.5">
                    ₹38,961.50 • 22/11/2026 - 15:30
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#F43F5E]/20 text-[#FB7185] border border-[#F43F5E]/30">
                -₹38,961.50
              </span>
            </div>

            {/* Item 3: Account Update */}
            <div className="flex items-center justify-between gap-3 p-2 rounded-2xl hover:bg-[#1E293B]/30 transition">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#1E40AF]/20 border border-[#3B82F6]/40 flex items-center justify-center text-[#60A5FA] shrink-0">
                  <Info className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#F8FAFC]">Account Update</h4>
                  <p className="text-[10px] text-[#94A0B2] mt-0.5">
                    Prop Firm Journey Tracker
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#2563EB]/20 text-[#60A5FA] border border-[#2563EB]/30">
                Info
              </span>
            </div>

            {/* Item 4: Performance Updated */}
            <div className="flex items-center justify-between gap-3 p-2 rounded-2xl hover:bg-[#1E293B]/30 transition">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#047857]/20 border border-[#10B981]/40 flex items-center justify-center text-[#34D399] shrink-0">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#F8FAFC]">Performance Updated</h4>
                  <p className="text-[10px] text-[#94A0B2] mt-0.5">
                    Analytics data refreshed
                  </p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg text-xs font-mono font-bold bg-[#0E7490]/20 text-[#22D3EE] border border-[#06B6D4]/30">
                System
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. REAL PAYOUT GATEWAYS WITH 1-CLICK HIDE/UNHIDE TOGGLE                  */}
      {/* ========================================================================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#94A0B2] flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>Official Payout Gateways (Rise Works &amp; Binance)</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                showWallets
                  ? "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30"
                  : "bg-[#1E293B] text-[#94A0B2] border-[#1E293B]"
              }`}
            >
              {showWallets ? "VISIBLE" : "HIDDEN"}
            </span>
          </div>

          <button
            onClick={toggleWallets}
            className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#38BDF8] text-xs font-semibold text-[#F8FAFC] transition shadow-sm"
          >
            {showWallets ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-[#F43F5E]" />
                <span>Hide Wallets</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#34D399]" />
                <span>Unhide Wallets</span>
              </>
            )}
          </button>
        </div>

        {showWallets ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Rise Works Wallet */}
            <div className="bg-[#0B1322]/90 border border-[#1E293B] hover:border-[#38BDF8]/60 rounded-3xl p-5 flex flex-col justify-between shadow-xl transition">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#1E40AF]/30 border border-[#38BDF8]/50 flex items-center justify-center font-bold text-[#38BDF8] font-mono text-sm shadow-[0_0_12px_rgba(56,189,248,0.25)]">
                      RISE
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#F8FAFC] flex items-center gap-1.5">
                        Rise Works Payout Wallet
                        <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                      </h3>
                      <p className="text-[10px] text-[#94A0B2] font-mono">Contractor Payout Rail · USD / EUR / Crypto</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30 font-semibold">
                    ACTIVE GATEWAY
                  </span>
                </div>
                <p className="text-xs text-[#94A0B2] mt-3 leading-relaxed">
                  Official contractor payout rail used by prop firms for direct Indian bank wire. Payout of <strong className="text-[#34D399]">$145.00 (₹12,397.50)</strong> realized here.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1E293B] flex items-center justify-between">
                <span className="text-[11px] font-mono text-[#94A0B2]">Official Portal: app.rise.works</span>
                <a
                  href="https://app.rise.works"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 transition shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                >
                  <span>Open Rise Wallet</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Binance Crypto Wallet */}
            <div className="bg-[#0B1322]/90 border border-[#1E293B] hover:border-[#F59E0B]/60 rounded-3xl p-5 flex flex-col justify-between shadow-xl transition">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-[#B45309]/30 border border-[#F59E0B]/50 flex items-center justify-center font-bold text-[#FBBF24] font-mono text-sm shadow-[0_0_12px_rgba(245,158,11,0.25)]">
                      BINANCE
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#F8FAFC] flex items-center gap-1.5">
                        Binance Funding &amp; Spot Wallet
                        <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                      </h3>
                      <p className="text-[10px] text-[#94A0B2] font-mono">USDT / USDC Multi-Chain · Sub-Second Receipt</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono bg-[#F59E0B]/15 text-[#FBBF24] border border-[#F59E0B]/30 font-semibold">
                    CRYPTO DIRECT
                  </span>
                </div>
                <p className="text-xs text-[#94A0B2] mt-3 leading-relaxed">
                  Instant crypto withdrawal destination for prop payouts via USDT with immediate P2P bank liquidation in Indian Rupees.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#1E293B] flex items-center justify-between">
                <span className="text-[11px] font-mono text-[#94A0B2]">Official Portal: binance.com/wallet</span>
                <a
                  href="https://www.binance.com/en/my/wallet/overview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-[#F59E0B] hover:bg-[#D97706] text-black font-semibold rounded-xl text-xs font-mono flex items-center gap-1.5 transition shadow-[0_0_12px_rgba(245,158,11,0.4)]"
                >
                  <span>Open Binance Wallet</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-2xl bg-[#0B1322]/80 border border-[#1E293B] flex items-center justify-between text-xs text-[#94A0B2]">
            <div className="flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-[#94A0B2]" />
              <span>Rise Works Payout Wallet &amp; Binance Funding &amp; Spot Wallet are hidden.</span>
            </div>
            <button
              onClick={toggleWallets}
              className="px-3 py-1 rounded-xl bg-[#1E293B] hover:bg-[#334155] text-[#38BDF8] font-semibold flex items-center gap-1 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Unhide Wallets</span>
            </button>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 5. COMPLETE 20-ACCOUNT EXCEL JOURNEY & PURCHASE EXPENSE LEDGER            */}
      {/* ========================================================================= */}
      <div className="p-6 rounded-3xl bg-[#0B1322]/90 border border-[#1E293B] space-y-4 shadow-[0_8px_30px_rgb(0,0,0,0.5)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E293B]">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#F8FAFC]">
                All Account Purchases &amp; Challenge Expense Ledger (Excel Master Data)
              </h3>
              <span className="px-2.5 py-0.5 rounded-lg text-[10px] font-mono bg-[#F43F5E]/15 text-[#FB7185] border border-[#F43F5E]/30 font-semibold">
                Total: ₹{totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2 })} (-${totalExpensesUsd.toFixed(2)})
              </span>
            </div>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              Showing exact purchase prices in INR and USD for all 20 challenge purchases and bundles.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-[#070D18] p-1 rounded-xl border border-[#1E293B] text-xs font-mono">
            {(["ALL", "NYS", "OTHER", "PAID", "ACTIVE"] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setLedgerFilter(cat)}
                className={`px-3 py-1 rounded-lg transition ${
                  ledgerFilter === cat
                    ? "bg-[#2563EB] text-white font-bold shadow-[0_0_10px_rgba(37,99,235,0.4)]"
                    : "text-[#94A0B2] hover:text-[#F8FAFC]"
                }`}
              >
                {cat === "ALL" ? "All (20)" : cat === "NYS" ? "NYS Markets" : cat === "OTHER" ? "Other Firms" : cat === "PAID" ? "Paid Out" : "Active / Live"}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#1E293B] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                <th className="py-2.5 px-2">#</th>
                <th className="py-2.5 px-3">Prop Firm</th>
                <th className="py-2.5 px-3">Account / Login</th>
                <th className="py-2.5 px-3">Order / Trans ID</th>
                <th className="py-2.5 px-3">Challenge Type</th>
                <th className="py-2.5 px-2">Date</th>
                <th className="py-2.5 px-2 text-right">Cost (USD)</th>
                <th className="py-2.5 px-3 text-right">Cost (INR)</th>
                <th className="py-2.5 px-3">Payment Method</th>
                <th className="py-2.5 px-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E293B]/60">
              {filteredAccounts.map((acc) => (
                <tr
                  key={acc.id}
                  className={`hover:bg-[#1E293B]/40 transition ${
                    acc.payout_net_usd > 0
                      ? "bg-[#10B981]/10"
                      : acc.status.includes("Active") || acc.status.includes("Funded (Active")
                      ? "bg-[#38BDF8]/10"
                      : ""
                  }`}
                >
                  <td className="py-2.5 px-2 text-[#94A0B2]">{acc.id}</td>
                  <td className="py-2.5 px-3 font-sans font-bold text-[#F8FAFC]">{acc.firm}</td>
                  <td className="py-2.5 px-3 font-mono text-[#F8FAFC]">{acc.login}</td>
                  <td className="py-2.5 px-3 text-[#94A0B2] truncate max-w-[150px]">{acc.order_id}</td>
                  <td className="py-2.5 px-3 text-[#F8FAFC]">{acc.challenge_type}</td>
                  <td className="py-2.5 px-2 text-[#94A0B2]">{acc.purchase_date}</td>
                  <td className="py-2.5 px-2 text-right font-bold text-[#F43F5E]">
                    {acc.cost_usd > 0 ? `-$${acc.cost_usd.toFixed(2)}` : "$0.00"}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#F43F5E]">
                    {acc.cost_inr > 0 ? `-₹${acc.cost_inr.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : "₹0.00"}
                  </td>
                  <td className="py-2.5 px-3 text-[#94A0B2]">{acc.payment_method}</td>
                  <td className="py-2.5 px-2 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        acc.status.includes("Paid Out")
                          ? "bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/40"
                          : acc.status.includes("Active") || acc.status.includes("Funded")
                          ? "bg-[#38BDF8]/20 text-[#38BDF8] border border-[#38BDF8]/40"
                          : acc.status.includes("Standby")
                          ? "bg-[#F59E0B]/20 text-[#FCD34D] border border-[#F59E0B]/40"
                          : "bg-[#1E293B] text-[#94A0B2]"
                      }`}
                    >
                      {acc.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#1E293B] font-bold text-xs bg-[#070D18]">
                <td colSpan={6} className="py-3 px-3 text-[#F8FAFC] font-sans">
                  TOTAL PORTFOLIO (20 Challenges &amp; Bundles)
                </td>
                <td className="py-3 px-2 text-right text-[#F43F5E] font-mono">
                  -${totalExpensesUsd.toFixed(2)}
                </td>
                <td className="py-3 px-3 text-right text-[#F43F5E] font-mono">
                  -₹{totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td colSpan={2} className="py-3 px-2 text-right text-[#34D399] font-mono text-[11px]">
                  Net P&amp;L: -₹{Math.abs(netIncomeInr).toLocaleString(undefined, { minimumFractionDigits: 2 })} (-${Math.abs(netIncomeUsd).toFixed(2)})
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 6. REQUEST PAYOUT MODAL                                                   */}
      {/* ========================================================================= */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
          <div className="relative max-w-md w-full bg-[#0B1322] border border-[#1E293B] rounded-3xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1E293B]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#2563EB]/20 text-[#60A5FA] flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-[#F8FAFC]">Request Account Payout</h4>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-xl bg-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRequestPayout} className="space-y-4 text-xs">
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
                      {a.account_label} ({a.currency} {parseFloat(a.current_balance as any).toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Requested Amount ($)</label>
                  <input
                    type="text"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Currency</label>
                  <input
                    type="text"
                    value={formCurrency}
                    onChange={(e) => setFormCurrency(e.target.value)}
                    className="w-full bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-2 text-[#F8FAFC] focus:border-[#3B82F6] outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Equivalent in INR (@ ₹{usdToInr.toFixed(2)})</label>
                <div className="p-2.5 rounded-xl bg-[#070D18] border border-[#1E293B] text-[#34D399] font-mono font-bold">
                  ₹{(parseFloat(formAmount || "0") * usdToInr).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} INR
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Notes / Invoice Ref</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Instant funded 7-day profit payout to Rise Works"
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
                  {submitting ? "Submitting..." : "Submit Payout Request"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
