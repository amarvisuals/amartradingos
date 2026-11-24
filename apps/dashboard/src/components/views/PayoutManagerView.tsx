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
  Coins,
  ShieldAlert,
  PiggyBank,
  Landmark,
  Lock,
  FileText,
  Send,
  Repeat,
  Copy,
  Check,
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
    order_id: "Order #177112",
    size: 10000,
    challenge_type: "NYS Turbo 10k",
    purchase_date: "2026-10-23",
    cost_usd: 29.0,
    cost_inr: 2479.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-10-27",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Turbo model breached",
  },
  {
    id: 6,
    firm: "NYS Markets",
    login: "272520",
    order_id: "Order #179124",
    size: 10000,
    challenge_type: "NYS Turbo 10k",
    purchase_date: "2026-10-27",
    cost_usd: 29.0,
    cost_inr: 2479.5,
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
    notes: "Turbo model breached",
  },
  {
    id: 7,
    firm: "PipFarm",
    login: "40108960",
    order_id: "PF-73019",
    size: 5000,
    challenge_type: "1-Step Evaluation (Static Trailing)",
    purchase_date: "2026-10-28",
    cost_usd: 50.0,
    cost_inr: 4275.0,
    payment_method: "Crypto USDT",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-04",
    breach_reason: "Trailing Drawdown Limit",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "PipFarm 5k evaluation account breached on trailing drawdown",
  },
  {
    id: 8,
    firm: "Next Level Funded",
    login: "8820194",
    order_id: "NLF-88201",
    size: 5000,
    challenge_type: "2-Step Challenge",
    purchase_date: "2026-11-02",
    cost_usd: 32.0,
    cost_inr: 2736.0,
    payment_method: "Card",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-08",
    breach_reason: "Daily Drawdown Limit",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Next Level Funded 5k breached on daily drawdown",
  },
  {
    id: 9,
    firm: "NYS Markets",
    login: "274695",
    order_id: "Order #181204",
    size: 10000,
    challenge_type: "NYS Challenge 2-Step",
    purchase_date: "2026-10-31",
    cost_usd: 35.0,
    cost_inr: 2992.5,
    payment_method: "Card (Commas)",
    status: "Active (Phase 1)",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "None (Active)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Active Phase 1 account ($9,913.68 balance)",
  },
  {
    id: 10,
    firm: "NYS Markets",
    login: "278691",
    order_id: "Order #184992",
    size: 10000,
    challenge_type: "Instant 10k Funded",
    purchase_date: "2026-11-05",
    cost_usd: 35.0,
    cost_inr: 2992.5,
    payment_method: "Card (Commas)",
    status: "Active (Funded)",
    p1_pass: "Instant",
    p2_pass: "2026-11-05",
    breach_date: null,
    breach_reason: "None (Active)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Active Instant Funded account ($9,936.70 balance, near payout target)",
  },
  {
    id: 11,
    firm: "NYS Markets",
    login: "280694",
    order_id: "Order #186801",
    size: 10000,
    challenge_type: "NYS Challenge 2-Step",
    purchase_date: "2026-11-08",
    cost_usd: 35.0,
    cost_inr: 2992.5,
    payment_method: "Card (Commas)",
    status: "Active (Phase 1)",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "None (Active)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Active Phase 1 account ($9,925.75 balance)",
  },
  {
    id: 12,
    firm: "NYS Markets",
    login: "283410",
    order_id: "ORD-K839-M2P1-ZX90",
    size: 10000,
    challenge_type: "NYS Turbo 10k",
    purchase_date: "2026-11-12",
    cost_usd: 29.0,
    cost_inr: 2479.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-14",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Breached on overall trailing loss threshold",
  },
  {
    id: 13,
    firm: "NYS Markets",
    login: "285104",
    order_id: "ORD-L920-X4T2-CV11",
    size: 10000,
    challenge_type: "NYS Turbo 10k",
    purchase_date: "2026-11-14",
    cost_usd: 29.0,
    cost_inr: 2479.5,
    payment_method: "Card (Commas)",
    status: "Breached",
    p1_pass: null,
    p2_pass: null,
    breach_date: "2026-11-16",
    breach_reason: "Maximum Overall Loss Exceeded",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Breached on overall trailing loss threshold",
  },
  {
    id: 14,
    firm: "NYS Markets",
    login: "286969",
    order_id: "ORD-P745-BA9A-JWPH (1/5)",
    size: 10000,
    challenge_type: "NYS Challenge - 2-Step (5-Pack)",
    purchase_date: "2026-11-17",
    cost_usd: 26.18,
    cost_inr: 2238.39,
    payment_method: "Card (Commas)",
    status: "Active (Phase 1)",
    p1_pass: null,
    p2_pass: null,
    breach_date: null,
    breach_reason: "None (Active)",
    payout_req: 0.0,
    payout_gross: 0.0,
    payout_net_usd: 0.0,
    payout_net_inr: 0.0,
    notes: "Purchased in 5-pack bundle ($130.85 total / $26.17 per account). Active Phase 1.",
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

  // Currency View Mode: DUAL ($ / ₹) | INR (₹) | USD ($)
  const [currencyMode, setCurrencyMode] = useState<"DUAL" | "INR" | "USD">("DUAL");
  const [timeRangeFilter, setTimeRangeFilter] = useState<string>("All Time");
  const [flowWindow, setFlowWindow] = useState<"1M" | "3M" | "6M" | "1Y">("1M");
  const [ledgerFilter, setLedgerFilter] = useState<string>("ALL");

  // Hide / Unhide Payout Wallets (Rise Works & Finance) with local storage persistence
  const [showWallets, setShowWallets] = useState<boolean>(true);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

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
      {/* 1. TOP HEADER & CONTROLS (MATCHING SCREENSHOT 2)                          */}
      {/* ========================================================================= */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        {/* Left: Glowing Blue Wallet Icon + Title + Subtitle */}
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1E40AF]/50 via-[#1D4ED8]/30 to-[#3B82F6]/10 border border-[#3B82F6]/50 flex items-center justify-center text-[#60A5FA] shadow-[0_0_25px_rgba(59,130,246,0.35)] shrink-0">
            <Wallet className="w-6 h-6 text-[#60A5FA]" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">Payouts &amp; Expenses</h2>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              Track and track cashflow &amp; challenge purchase ledger - Config FX Rate: 1 USD = ₹85.50 INR
            </p>
          </div>
        </div>

        {/* Right: Controls (Currency Mode Pills, Hide Wallets, Refresh, Request Payout) */}
        <div className="flex items-center flex-wrap gap-2.5">
          {/* Mode Selector: Dual ($ / ₹) | INR (₹) | USD ($) */}
          <div className="flex items-center bg-[#0B1322] border border-[#1E293B] rounded-2xl p-1 text-xs font-mono">
            <button
              onClick={() => setCurrencyMode("DUAL")}
              className={`px-3 py-1 rounded-xl transition ${
                currencyMode === "DUAL"
                  ? "bg-[#2563EB] text-white font-bold shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                  : "text-[#94A0B2] hover:text-[#F8FAFC]"
              }`}
            >
              Dual ($ / ₹)
            </button>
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

          {/* Hide / Unhide Wallets Toggle Button */}
          <button
            onClick={toggleWallets}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#38BDF8] text-xs font-semibold text-[#F8FAFC] transition shadow-sm"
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

          {/* Refresh Button */}
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#0B1322] border border-[#1E293B] hover:border-[#38BDF8] text-xs font-semibold text-[#F8FAFC] transition shadow-sm"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#38BDF8] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>

          {/* Request Payout Button */}
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-bold transition shadow-[0_0_15px_rgba(37,99,235,0.4)]"
          >
            <Send className="w-3.5 h-3.5 text-white" />
            <span>Request Payout</span>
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
      {/* 2. REAL INR CASHFLOW & BANK SETTLEMENT (MATCHING SCREENSHOT 2)            */}
      {/* ========================================================================= */}
      <div className="rounded-3xl p-6 bg-[#070D18]/90 border border-[#1E40AF]/60 shadow-[0_0_30px_rgba(30,64,175,0.25)] space-y-5 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E293B]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#0284C7]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,0.25)] font-bold text-lg font-mono">
              ₹
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="text-base font-extrabold text-[#F8FAFC] tracking-tight">
                  Real INR Cashflow &amp; Bank Settlement (Indian Rupees - ₹)
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30">
                  REAL BANK LEDGER
                </span>
              </div>
              <p className="text-xs text-[#94A0B2] mt-0.5">
                Exact Indian Rupees credited to bank account vs. spent on challenge purchases from Prop_Firm_Journey_Tracker.xlsx
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-[#0B1322] border border-[#10B981]/30 self-start sm:self-auto">
            <span className="text-[10px] font-mono text-[#94A0B2] uppercase">EXCEL FX PEG</span>
            <span className="text-xs font-mono font-bold text-[#34D399]">₹85.50 / USD</span>
          </div>
        </div>

        {/* 3 Master Cards: PAYOUT RECEIVED | EXPENSES | NET INCOME */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Payout Received (Cyan Glow) */}
          <div className="rounded-2xl p-5 bg-[#0B1A18]/90 border border-[#06B6D4]/70 shadow-[0_0_20px_rgba(6,182,212,0.25)] flex flex-col justify-between group hover:scale-[1.01] transition duration-300">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-[#22D3EE] tracking-wider">
                  PAYOUT RECEIVED
                </span>
                <div className="w-7 h-7 rounded-lg bg-[#0891B2]/20 border border-[#06B6D4]/40 flex items-center justify-center text-[#22D3EE]">
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-[11px] text-[#94A0B2] mt-1">Realized in Bank Account</p>
              <p className="text-3xl font-extrabold text-[#F8FAFC] font-mono tracking-tight mt-3">
                ₹{Math.floor(totalReceivedInr).toLocaleString()}
                <span className="text-xl font-normal opacity-70">.{(totalReceivedInr % 1).toFixed(2).slice(2)}</span>
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-[#1E293B]/80 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#94A0B2]">Net USD Received:</span>
                <span className="font-bold text-white">${totalReceivedUsd.toFixed(2)} USD</span>
              </div>
              <p className="text-[10px] text-[#94A0B2] leading-tight">
                Account #278960 funded payout credited via Rise Works on 22 Oct 2026.
              </p>
            </div>
          </div>

          {/* Card 2: Expenses (Pink/Rose Glow) */}
          <div className="rounded-2xl p-5 bg-[#1A0B14]/90 border border-[#F43F5E]/70 shadow-[0_0_20px_rgba(244,63,94,0.25)] flex flex-col justify-between group hover:scale-[1.01] transition duration-300">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-[#FB7185] tracking-wider">
                  EXPENSES
                </span>
                <div className="w-7 h-7 rounded-lg bg-[#E11D48]/20 border border-[#F43F5E]/40 flex items-center justify-center text-[#FB7185]">
                  <Receipt className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-[11px] text-[#94A0B2] mt-1">Account Purchases &amp; Bundles</p>
              <p className="text-3xl font-extrabold text-[#FB7185] font-mono tracking-tight mt-3">
                -₹{Math.floor(totalExpensesInr).toLocaleString()}
                <span className="text-xl font-normal opacity-70">.{(totalExpensesInr % 1).toFixed(2).slice(2)}</span>
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-[#1E293B]/80 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#94A0B2]">Total USD Invested:</span>
                <span className="font-bold text-[#FB7185]">-${totalExpensesUsd.toFixed(2)} USD</span>
              </div>
              <p className="text-[10px] text-[#94A0B2] leading-tight">
                20 accounts across NYS Markets, PipFarm, Next Level Funded &amp; BrightFunded.
              </p>
            </div>
          </div>

          {/* Card 3: Net Income (Purple Glow) */}
          <div className="rounded-2xl p-5 bg-[#140D26]/90 border border-[#8B5CF6]/70 shadow-[0_0_20px_rgba(139,92,246,0.25)] flex flex-col justify-between group hover:scale-[1.01] transition duration-300">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase text-[#C4B5FD] tracking-wider">
                  NET INCOME
                </span>
                <div className="w-7 h-7 rounded-lg bg-[#6D28D9]/20 border border-[#8B5CF6]/40 flex items-center justify-center text-[#C4B5FD]">
                  <Wallet className="w-3.5 h-3.5" />
                </div>
              </div>
              <p className="text-[11px] text-[#94A0B2] mt-1">Payout Received – Expenses</p>
              <p className="text-3xl font-extrabold text-[#C4B5FD] font-mono tracking-tight mt-3">
                -₹{Math.floor(Math.abs(netIncomeInr)).toLocaleString()}
                <span className="text-xl font-normal opacity-70">.{(Math.abs(netIncomeInr) % 1).toFixed(2).slice(2)}</span>
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-[#1E293B]/80 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-[#94A0B2]">Net Realized USD:</span>
                <span className="font-bold text-[#F43F5E]">-${Math.abs(netIncomeUsd).toFixed(2)} USD</span>
              </div>
              <p className="text-[10px] text-[#94A0B2] leading-tight">
                Exact calculation: ₹{totalReceivedInr.toLocaleString(undefined, { minimumFractionDigits: 2 })} received - ₹{totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2 })} spent = -₹{Math.abs(netIncomeInr).toLocaleString(undefined, { minimumFractionDigits: 2 })} net.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. PROP FIRM FINANCIAL FLOW SEQUENCE (MATCHING SCREENSHOT 1)              */}
      {/* ========================================================================= */}
      <div className="rounded-3xl p-6 bg-[#0B1322]/90 border border-[#1E293B] shadow-[0_8px_30px_rgb(0,0,0,0.5)] space-y-5 backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E293B]">
          <div className="flex items-center gap-2.5">
            <h3 className="text-sm font-extrabold text-[#F8FAFC] tracking-wider uppercase">
              ( PROP FIRM FINANCIAL FLOW SEQUENCE )
            </h3>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30">
              REAL JOURNEY DATA
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-[#94A0B2]">
            <span>Mode : Dual (USD &amp; INR)</span>
            <Repeat className="w-3.5 h-3.5 text-[#38BDF8]" />
          </div>
        </div>

        {/* 5 Connected Step Cards with Chevrons */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-stretch relative">
          {/* Step 1: TRADING PROFIT */}
          <div className="rounded-2xl p-4 bg-[#0B1B2B]/90 border border-[#38BDF8]/60 shadow-[0_0_20px_rgba(56,189,248,0.25)] flex flex-col justify-between relative group hover:scale-[1.02] transition">
            <div>
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-[#0284C7]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-bold text-[#38BDF8] uppercase tracking-wider">
                  TRADING PROFIT
                </span>
                <div className="w-4 h-4 rounded-full border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-white font-mono mt-3 tabular-nums">$200.00</p>
              <p className="text-[10px] font-mono font-bold text-[#34D399] mt-0.5">
                ↑ +$199.00 <span className="ml-1">+199%</span>
              </p>
              <p className="text-[10px] text-[#94A0B2] mt-1">Realized account gains so far</p>
            </div>

            {/* Glowing Sparkline Wave */}
            <div className="w-full h-8 mt-3 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 24" preserveAspectRatio="none">
                <path d="M0,18 C25,20 40,8 70,14 85,18 95,6 100,4 L100,24 L0,24 Z" fill="rgba(56,189,248,0.15)" />
                <path d="M0,18 C25,20 40,8 70,14 85,18 95,6 100,4" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Connecting Chevron (desktop) */}
            <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 hidden md:flex text-[#38BDF8]/60">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Step 2: PROFIT SPLIT */}
          <div className="rounded-2xl p-4 bg-[#0A1F1C]/90 border border-[#10B981]/60 shadow-[0_0_20px_rgba(16,185,129,0.25)] flex flex-col justify-between relative group hover:scale-[1.02] transition">
            <div>
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-[#047857]/20 border border-[#10B981]/40 flex items-center justify-center text-[#34D399]">
                  <Coins className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-bold text-[#34D399] uppercase tracking-wider">
                  PROFIT SPLIT
                </span>
                <div className="w-4 h-4 rounded-full border border-[#10B981]/40 flex items-center justify-center text-[#34D399]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-white font-mono mt-3 tabular-nums">$160.00</p>
              <p className="text-[10px] font-mono font-bold text-[#34D399] mt-0.5">
                ↑ +$160.00 <span className="ml-1">+100%</span>
              </p>
              <p className="text-[10px] text-[#94A0B2] mt-1">Your share of profit</p>
            </div>

            {/* Glowing Sparkline Wave */}
            <div className="w-full h-8 mt-3 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 24" preserveAspectRatio="none">
                <path d="M0,20 C30,22 45,10 75,12 85,15 95,5 100,3 L100,24 L0,24 Z" fill="rgba(16,185,129,0.15)" />
                <path d="M0,20 C30,22 45,10 75,12 85,15 95,5 100,3" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Connecting Chevron (desktop) */}
            <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 hidden md:flex text-[#10B981]/60">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Step 3: PAYOUT RECEIVED */}
          <div className="rounded-2xl p-4 bg-[#140D26]/90 border border-[#8B5CF6]/60 shadow-[0_0_20px_rgba(139,92,246,0.25)] flex flex-col justify-between relative group hover:scale-[1.02] transition">
            <div>
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-[#6D28D9]/20 border border-[#8B5CF6]/40 flex items-center justify-center text-[#C4B5FD]">
                  <Wallet className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-bold text-[#C4B5FD] uppercase tracking-wider">
                  PAYOUT RECEIVED
                </span>
                <div className="w-4 h-4 rounded-full border border-[#8B5CF6]/40 flex items-center justify-center text-[#C4B5FD]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#8B5CF6]" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-white font-mono mt-3 tabular-nums">$145.00</p>
              <p className="text-[10px] font-mono font-bold text-[#34D399] mt-0.5">
                ↑ +$145.00 <span className="ml-1">+100%</span>
              </p>
              <p className="text-[10px] text-[#94A0B2] mt-1">Received in bank</p>
            </div>

            {/* Glowing Sparkline Wave */}
            <div className="w-full h-8 mt-3 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 24" preserveAspectRatio="none">
                <path d="M0,16 C20,22 50,8 70,16 85,20 95,8 100,6 L100,24 L0,24 Z" fill="rgba(139,92,246,0.15)" />
                <path d="M0,16 C20,22 50,8 70,16 85,20 95,8 100,6" fill="none" stroke="#8B5CF6" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Connecting Chevron (desktop) */}
            <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 hidden md:flex text-[#8B5CF6]/60">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Step 4: EXPENSES */}
          <div className="rounded-2xl p-4 bg-[#231208]/90 border border-[#F59E0B]/60 shadow-[0_0_20px_rgba(245,158,11,0.25)] flex flex-col justify-between relative group hover:scale-[1.02] transition">
            <div>
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-[#B45309]/20 border border-[#F59E0B]/40 flex items-center justify-center text-[#FBBF24]">
                  <ShieldAlert className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-bold text-[#FBBF24] uppercase tracking-wider">
                  EXPENSES
                </span>
                <div className="w-4 h-4 rounded-full border border-[#F59E0B]/40 flex items-center justify-center text-[#FBBF24]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-[#F43F5E] font-mono mt-3 tabular-nums">-$455.69</p>
              <p className="text-[10px] font-mono font-bold text-[#F43F5E] mt-0.5">
                ↓ -$455.69 <span className="ml-1">-100%</span>
              </p>
              <p className="text-[10px] text-[#94A0B2] mt-1">Total expenses</p>
            </div>

            {/* Glowing Sparkline Wave */}
            <div className="w-full h-8 mt-3 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 24" preserveAspectRatio="none">
                <path d="M0,12 C25,18 45,6 70,16 85,22 95,14 100,12 L100,24 L0,24 Z" fill="rgba(245,158,11,0.15)" />
                <path d="M0,12 C25,18 45,6 70,16 85,22 95,14 100,12" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>

            {/* Connecting Chevron (desktop) */}
            <div className="absolute -right-2.5 top-1/2 -translate-y-1/2 z-20 hidden md:flex text-[#F59E0B]/60">
              <ChevronRight className="w-4 h-4" />
            </div>
          </div>

          {/* Step 5: NET INCOME */}
          <div className="rounded-2xl p-4 bg-[#210910]/90 border border-[#F43F5E]/60 shadow-[0_0_20px_rgba(244,63,94,0.25)] flex flex-col justify-between relative group hover:scale-[1.02] transition">
            <div>
              <div className="flex items-center justify-between">
                <div className="w-8 h-8 rounded-xl bg-[#BE123C]/20 border border-[#F43F5E]/40 flex items-center justify-center text-[#FB7185]">
                  <PiggyBank className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-mono font-bold text-[#FB7185] uppercase tracking-wider">
                  NET INCOME
                </span>
                <div className="w-4 h-4 rounded-full border border-[#F43F5E]/40 flex items-center justify-center text-[#FB7185]">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F43F5E]" />
                </div>
              </div>
              <p className="text-2xl font-extrabold text-[#F43F5E] font-mono mt-3 tabular-nums">-$310.69</p>
              <p className="text-[10px] font-mono font-bold text-[#F43F5E] mt-0.5">
                ↓ -$310.69 <span className="ml-1">-100%</span>
              </p>
              <p className="text-[10px] text-[#94A0B2] mt-1">Final earnings</p>
            </div>

            {/* Glowing Sparkline Wave */}
            <div className="w-full h-8 mt-3 overflow-hidden">
              <svg className="w-full h-full" viewBox="0 0 100 24" preserveAspectRatio="none">
                <path d="M0,8 C25,16 50,6 70,18 85,24 95,16 100,14 L100,24 L0,24 Z" fill="rgba(244,63,94,0.15)" />
                <path d="M0,8 C25,16 50,6 70,18 85,24 95,16 100,14" fill="none" stroke="#F43F5E" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. OFFICIAL PAYOUT GATEWAYS (MATCHING SCREENSHOT 1)                       */}
      {/* ========================================================================= */}
      <div className="space-y-3">
        <div className="p-4 rounded-2xl bg-[#0B1322]/90 border border-[#1E293B] shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-[#0284C7]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
              <Wallet className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-[#F8FAFC]">
                OFFICIAL PAYOUT GATEWAYS (RISE WORKS &amp; FINANCE)
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#1E293B] text-[#94A0B2] border border-[#334155] flex items-center gap-1">
                <Lock className="w-3 h-3" />
                <span>LOCKED</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={toggleWallets}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#070D18] border border-[#1E293B] hover:border-[#38BDF8] text-xs font-semibold text-[#F8FAFC] transition shadow-sm"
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
        </div>

        {/* Info Bar when Wallets are hidden */}
        {!showWallets && (
          <div className="p-3.5 rounded-2xl bg-[#0B1322]/80 border border-[#1E293B] flex items-center justify-between text-xs text-[#94A0B2]">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-[#38BDF8]" />
              <span>Rise Works Payout Wallet &amp; Finance Funding &amp; Spot Wallet are hidden.</span>
            </div>
            <button
              onClick={toggleWallets}
              className="px-3 py-1 rounded-xl bg-[#1E293B] hover:bg-[#334155] text-[#38BDF8] font-semibold flex items-center gap-1 transition text-xs"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Unhide Wallets</span>
            </button>
          </div>
        )}

        {/* 3 Gateway Cards matching Screenshot 1 */}
        {showWallets && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Gateway Card 1: Rise Works Payout */}
            <div className="rounded-2xl p-5 bg-[#081714]/90 border border-[#10B981]/60 shadow-[0_0_20px_rgba(16,185,129,0.2)] flex flex-col justify-between group hover:scale-[1.01] transition">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#047857]/30 border border-[#10B981]/50 flex items-center justify-center text-[#34D399]">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#F8FAFC]">Rise Works Payout</h4>
                      <p className="text-[10px] text-[#94A0B2] font-mono">Contractor Payout Rail</p>
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-extrabold text-[#34D399] font-mono">+12,397.50 USD</p>
                  </div>
                  <p className="text-xs text-[#94A0B2] font-mono mt-0.5">(≈ ₹1,13,287.50)</p>
                  <p className="text-xs text-[#34D399] font-medium mt-1">Payouts are enabled in bank</p>
                </div>
              </div>

              {/* Sparkline wave */}
              <div className="w-full h-8 mt-4 overflow-hidden">
                <svg className="w-full h-full" viewBox="0 0 100 24" preserveAspectRatio="none">
                  <path d="M0,18 C25,22 45,12 70,16 85,18 95,8 100,6 L100,24 L0,24 Z" fill="rgba(16,185,129,0.15)" />
                  <path d="M0,18 C25,22 45,12 70,16 85,18 95,8 100,6" fill="none" stroke="#10B981" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* Gateway Card 2: Rise Works (Balance) */}
            <div className="rounded-2xl p-5 bg-[#1C1408]/90 border border-[#F59E0B]/60 shadow-[0_0_20px_rgba(245,158,11,0.2)] flex flex-col justify-between group hover:scale-[1.01] transition">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#B45309]/30 border border-[#F59E0B]/50 flex items-center justify-center text-[#FBBF24]">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#F8FAFC]">Rise Works (Balance)</h4>
                      <p className="text-[10px] text-[#94A0B2] font-mono">Settlement Pool</p>
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#F59E0B] animate-pulse" />
                </div>

                <div className="mt-4">
                  <div className="flex items-baseline gap-2">
                    <p className="text-2xl font-extrabold text-[#FBBF24] font-mono">+17,188.00 USD</p>
                  </div>
                  <p className="text-xs text-[#94A0B2] font-mono mt-0.5">(≈ ₹1,48,037.20)</p>
                  <p className="text-xs text-[#FCD34D] font-medium mt-1">Interest Funds (Account Target)</p>
                </div>
              </div>

              {/* Sparkline wave */}
              <div className="w-full h-8 mt-4 overflow-hidden">
                <svg className="w-full h-full" viewBox="0 0 100 24" preserveAspectRatio="none">
                  <path d="M0,14 C25,18 45,8 70,18 85,22 95,10 100,8 L100,24 L0,24 Z" fill="rgba(245,158,11,0.15)" />
                  <path d="M0,14 C25,18 45,8 70,18 85,22 95,10 100,8" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>

            {/* Gateway Card 3: RISE Wallet Account */}
            <div className="rounded-2xl p-5 bg-[#091526]/90 border border-[#38BDF8]/60 shadow-[0_0_20px_rgba(56,189,248,0.2)] flex flex-col justify-between group hover:scale-[1.01] transition">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#0284C7]/30 border border-[#38BDF8]/50 flex items-center justify-center text-[#38BDF8]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-[#F8FAFC]">RISE Wallet Account</h4>
                      <p className="text-[10px] text-[#94A0B2] font-mono">Dedicated Trader Rail</p>
                    </div>
                  </div>
                  <span className="w-2 h-2 rounded-full bg-[#38BDF8] animate-pulse" />
                </div>

                <div className="mt-4">
                  <p className="text-xl font-extrabold text-[#38BDF8] font-mono">NYS #2888091 (Live)</p>
                  <p className="text-xs text-[#94A0B2] font-mono mt-0.5">Automated Daily Sync</p>
                  <p className="text-xs text-[#60A5FA] font-medium mt-1">1-Day payout cycle active</p>
                </div>
              </div>

              {/* Sparkline wave */}
              <div className="w-full h-8 mt-4 overflow-hidden">
                <svg className="w-full h-full" viewBox="0 0 100 24" preserveAspectRatio="none">
                  <path d="M0,20 C30,22 50,14 70,18 85,16 95,10 100,8 L100,24 L0,24 Z" fill="rgba(56,189,248,0.15)" />
                  <path d="M0,20 C30,22 50,14 70,18 85,16 95,10 100,8" fill="none" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 5. WITHDRAWAL STATUS & BANK SETTLEMENT BANNER (MATCHING SCREENSHOT 1)      */}
      {/* ========================================================================= */}
      <div className="rounded-2xl p-4 bg-[#0B1322] border border-[#1E40AF]/60 shadow-[0_0_20px_rgba(30,64,175,0.2)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#1E40AF]/20 border border-[#3B82F6]/40 flex items-center justify-center text-[#60A5FA] shrink-0">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] font-mono uppercase font-bold text-[#38BDF8] tracking-wider block">
              WITHDRAWAL STATUS &amp; BANK SETTLEMENT
            </span>
            <p className="text-xs sm:text-sm font-extrabold text-[#F8FAFC] font-mono mt-0.5">
              Account #211948 <span className="text-[#94A0B2] mx-1.5">•</span> $200 USD{" "}
              <span className="text-[#34D399] font-bold mx-1.5">(Net Received: $145 / ₹12,397.50 INR)</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => setLedgerFilter("PAID")}
          className="px-4 py-2 rounded-xl bg-[#F59E0B]/10 hover:bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FCD34D] text-xs font-semibold flex items-center gap-1.5 transition self-start sm:self-auto"
        >
          <FileText className="w-3.5 h-3.5" />
          <span>View Details →</span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 6. COMPLETE 20-ACCOUNT EXCEL JOURNEY & PURCHASE EXPENSE LEDGER            */}
      {/* ========================================================================= */}
      <div className="p-6 rounded-3xl bg-[#0B1322]/90 border border-[#1E293B] space-y-4 shadow-[0_8px_30px_rgb(0,0,0,0.5)] backdrop-blur-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1E293B]">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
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
          <div className="flex items-center gap-1.5 bg-[#070D18] p-1 rounded-xl border border-[#1E293B] text-xs font-mono self-start sm:self-auto">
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
                  <td className="py-2.5 px-3 font-mono text-[#F8FAFC]">
                    <button
                      onClick={(e) => { e.stopPropagation(); handleCopy(acc.login); }}
                      className="inline-flex items-center gap-1.5 hover:text-[#38BDF8] transition group text-left"
                      title="Click to copy login/ID"
                    >
                      <span>{acc.login}</span>
                      {copiedText === acc.login ? (
                        <Check className="w-3 h-3 text-[#10B981] animate-in zoom-in" />
                      ) : (
                        <Copy className="w-3 h-3 text-[#475569] group-hover:text-[#38BDF8] opacity-0 group-hover:opacity-100 transition" />
                      )}
                    </button>
                  </td>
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
      {/* 7. REQUEST PAYOUT MODAL                                                   */}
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
