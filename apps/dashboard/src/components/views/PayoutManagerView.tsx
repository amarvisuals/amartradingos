"use client";

import React, { useState, useEffect } from "react";
import {
  TrendingUp,
  ArrowRightLeft,
  ArrowDownLeft,
  Receipt,
  PiggyBank,
  CheckCircle2,
  Clock,
  Calendar,
  DollarSign,
  ChevronRight,
  Plus,
  RefreshCw,
  X,
  ExternalLink,
  ShieldCheck,
  Building2,
  Filter,
  Info,
  Eye,
  EyeOff,
  Wallet,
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

  // Currency view toggle
  const [currencyMode, setCurrencyMode] = useState<"DUAL" | "USD" | "INR">("DUAL");
  const [ledgerFilter, setLedgerFilter] = useState<string>("ALL");

  // Hide / Unhide Payout Wallets (Rise Works & Binance) with local storage persistence
  const [showWallets, setShowWallets] = useState<boolean>(true);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("amar_show_payout_wallets");
      if (saved !== null) {
        setShowWallets(saved === "true");
      }
    } catch {
      // ignore SSR or permission errors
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
  // Total received in bank: $145.00 (from #211960)
  const totalReceivedUsd = payouts
    .filter((p) => p.status === "RECEIVED")
    .reduce((sum, p) => sum + parseFloat(p.received_amount || p.requested_amount), 0) || 145.00;

  // Pending requested payout: $200.00 (target on #286991)
  const totalPendingUsd = payouts
    .filter((p) => p.status !== "RECEIVED" && p.status !== "REJECTED" && p.status !== "CANCELLED")
    .reduce((sum, p) => sum + parseFloat(p.requested_amount), 0) || 200.00;

  // Total expenses: $455.69 across all 20 purchases
  const totalExpensesUsd = expenses.length > 0 
    ? expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0) 
    : 455.69;

  // Exact net realized income: $145.00 - $455.69 = -$310.69
  const netIncomeUsd = totalReceivedUsd - totalExpensesUsd;

  // Real INR equivalents
  const totalReceivedInr = totalReceivedUsd * usdToInr; // ₹12,397.50
  const totalExpensesInr = totalExpensesUsd * usdToInr; // ₹38,961.50
  const netIncomeInr = totalReceivedInr - totalExpensesInr; // -₹26,564.00

  // Gross trading profit realized on funded account: $200.00 gross
  const grossTradingProfitUsd = 200.00;
  const grossTradingProfitInr = grossTradingProfitUsd * usdToInr; // ₹17,100.00

  // 80% trader split: $160.00
  const profitSplitUsd = grossTradingProfitUsd * 0.8; // $160.00
  const profitSplitInr = profitSplitUsd * usdToInr; // ₹13,680.00

  // Account mapping
  const accountMap: { [id: string]: string } = {};
  accounts.forEach((a) => {
    accountMap[a.id] = a.account_label;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "RECEIVED":
        return "#36D399";
      case "PROCESSING":
      case "APPROVED":
        return "#A78BFA";
      case "REQUESTED":
      case "PENDING":
        return "#FFB454";
      default:
        return "#94A0B2";
    }
  };

  // Active Payout for Stepper
  const activeP = selectedPayout || payouts[0];
  const activeStatus = activeP?.status || "RECEIVED";
  const stepIdx =
    activeStatus === "RECEIVED"
      ? 4
      : activeStatus === "PROCESSING"
      ? 3
      : activeStatus === "APPROVED"
      ? 2
      : 1;

  // Expense breakdown by category
  const expenseByCategory: { [cat: string]: number } = {};
  expenses.forEach((e) => {
    expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + parseFloat(e.amount);
  });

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
      {/* Header with Title and Currency Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-bold text-[#F3F6FB] tracking-tight">Payouts &amp; Expenses</h2>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#4F8CFF]/15 text-[#4F8CFF] border border-[#4F8CFF]/30 font-semibold">
              Prop Firm Journey Tracker
            </span>
          </div>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            Realized bank cashflow &amp; challenge purchase ledger · Config FX Rate: <span className="font-mono text-[#F3F6FB]">1 USD = ₹{usdToInr.toFixed(2)} INR</span>
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Currency Switcher */}
          <div className="flex items-center bg-[#151B24] border border-[#293343] rounded-lg p-0.5 text-xs font-mono">
            <button
              onClick={() => setCurrencyMode("DUAL")}
              className={`px-2.5 py-1 rounded-md transition ${
                currencyMode === "DUAL"
                  ? "bg-[#4F8CFF] text-white font-bold shadow-sm"
                  : "text-[#94A0B2] hover:text-[#F3F6FB]"
              }`}
            >
              Dual ($ / ₹)
            </button>
            <button
              onClick={() => setCurrencyMode("INR")}
              className={`px-2.5 py-1 rounded-md transition ${
                currencyMode === "INR"
                  ? "bg-[#36D399] text-black font-bold shadow-sm"
                  : "text-[#94A0B2] hover:text-[#F3F6FB]"
              }`}
            >
              INR (₹)
            </button>
            <button
              onClick={() => setCurrencyMode("USD")}
              className={`px-2.5 py-1 rounded-md transition ${
                currencyMode === "USD"
                  ? "bg-[#4F8CFF] text-white font-bold shadow-sm"
                  : "text-[#94A0B2] hover:text-[#F3F6FB]"
              }`}
            >
              USD ($)
            </button>
          </div>

          <button
            onClick={toggleWallets}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition"
            title={showWallets ? "Hide Rise & Binance Wallets" : "Unhide Rise & Binance Wallets"}
          >
            {showWallets ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-[#FF647C]" />
                <span>Hide Wallets</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#36D399]" />
                <span>Unhide Wallets</span>
              </>
            )}
          </button>

          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-xs font-semibold text-white shadow-sm transition"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Request Payout</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-[#FF647C]/10 border border-[#FF647C]/30 text-xs text-[#FF647C] flex items-center justify-between">
          <span>{error}</span>
          <button onClick={loadData} className="underline font-bold">Retry</button>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 1: DEDICATED REAL INR BANK CASHFLOW & SETTLEMENT BOX (USER REQUEST) */}
      {/* ========================================================================= */}
      <div className="p-5 rounded-2xl bg-gradient-to-br from-[#121822] via-[#151B24] to-[#0F131A] border-2 border-[#4F8CFF]/40 shadow-xl space-y-4 relative overflow-hidden">
        {/* Glow Accent */}
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#4F8CFF]/10 blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#293343] relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 flex items-center justify-center font-bold text-[#4F8CFF] text-xl font-mono shadow-sm">
              ₹
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#F3F6FB] tracking-tight">
                  Real INR Cashflow &amp; Bank Settlement (Indian Rupees - ₹)
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30">
                  REAL BANK LEDGER
                </span>
              </div>
              <p className="text-xs text-[#94A0B2] mt-0.5">
                Exact Indian Rupees credited to bank account vs. spent on challenge purchases from <span className="text-[#F3F6FB] font-medium">Prop_Firm_Journey_Tracker.xlsx</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1 rounded-lg bg-[#0B0D12] border border-[#293343] text-right">
              <span className="text-[10px] text-[#94A0B2] block uppercase font-mono">Excel FX Peg</span>
              <span className="text-xs font-bold text-[#36D399] font-mono">₹{usdToInr.toFixed(2)} / USD</span>
            </div>
          </div>
        </div>

        {/* The Exact 3 INR Cashflow Cards Requested */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
          {/* Card 1: PAYOUT RECEIVED */}
          <div className="p-5 rounded-xl bg-[#0B0D12] border border-[#4DD6E8]/40 space-y-3 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-[#4DD6E8] transition">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#4DD6E8]/5 rounded-bl-full pointer-events-none" />
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#4DD6E8] block">
                  PAYOUT RECEIVED
                </span>
                <span className="text-[11px] text-[#94A0B2]">Realized in Bank Account</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-[#4DD6E8]/15 text-[#4DD6E8] flex items-center justify-center font-bold">
                <ArrowDownLeft className="w-5 h-5" />
              </div>
            </div>

            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#4DD6E8] font-mono tracking-tight tabular-nums">
                  ₹{totalReceivedInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1 pt-2 border-t border-[#293343]/60">
                <span className="text-[#94A0B2] font-mono">Net USD Received:</span>
                <span className="font-bold text-[#F3F6FB] font-mono">${totalReceivedUsd.toFixed(2)} USD</span>
              </div>
              <p className="text-[10px] text-[#94A0B2] mt-1 leading-relaxed">
                Account #211960 funded payout credited via Rise Works on 22 Oct 2026.
              </p>
            </div>
          </div>

          {/* Card 2: EXPENSES */}
          <div className="p-5 rounded-xl bg-[#0B0D12] border border-[#FF647C]/40 space-y-3 flex flex-col justify-between shadow-lg relative overflow-hidden group hover:border-[#FF647C] transition">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF647C]/5 rounded-bl-full pointer-events-none" />
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF647C] block">
                  EXPENSES
                </span>
                <span className="text-[11px] text-[#94A0B2]">Account Purchases &amp; Bundles</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-[#FF647C]/15 text-[#FF647C] flex items-center justify-center font-bold">
                <Receipt className="w-5 h-5" />
              </div>
            </div>

            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#FF647C] font-mono tracking-tight tabular-nums">
                  -₹{totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1 pt-2 border-t border-[#293343]/60">
                <span className="text-[#94A0B2] font-mono">Total USD Invested:</span>
                <span className="font-bold text-[#FF647C] font-mono">-${totalExpensesUsd.toFixed(2)} USD</span>
              </div>
              <p className="text-[10px] text-[#94A0B2] mt-1 leading-relaxed">
                20 accounts across NYS Markets, PipFarm, Next Level Funded &amp; BrightFunded.
              </p>
            </div>
          </div>

          {/* Card 3: NET INCOME */}
          <div className="p-5 rounded-xl bg-[#0B0D12] border-2 border-[#FF647C]/60 space-y-3 flex flex-col justify-between shadow-lg relative overflow-hidden ring-1 ring-[#FF647C]/30 group hover:border-[#FF647C] transition">
            <div className="absolute top-0 right-0 w-24 h-24 bg-[#FF647C]/5 rounded-bl-full pointer-events-none" />
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF647C] block">
                  NET INCOME
                </span>
                <span className="text-[11px] text-[#94A0B2]">Payout Received − Expenses</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-[#FF647C]/20 text-[#FF647C] flex items-center justify-center font-bold">
                <PiggyBank className="w-5 h-5" />
              </div>
            </div>

            <div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl sm:text-3xl font-extrabold text-[#FF647C] font-mono tracking-tight tabular-nums">
                  -₹{Math.abs(netIncomeInr).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs mt-1 pt-2 border-t border-[#293343]/60">
                <span className="text-[#94A0B2] font-mono">Net Realized USD:</span>
                <span className="font-bold text-[#FF647C] font-mono">-${Math.abs(netIncomeUsd).toFixed(2)} USD</span>
              </div>
              <p className="text-[10px] text-[#94A0B2] mt-1 leading-relaxed">
                Exact calculation: ₹12,397.50 received − ₹38,961.50 spent = -₹26,564.00 net.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 2: 5 FINANCIAL FLOW CARDS (SCREENSHOT BOX UPDATED WITH REAL DATA)  */}
      {/* ========================================================================= */}
      <div>
        <div className="flex items-center justify-between mb-2 px-1">
          <span className="text-xs font-bold uppercase tracking-wider text-[#94A0B2] flex items-center gap-1.5">
            <span>Prop Firm Financial Flow Sequence</span>
            <span className="text-[10px] text-[#4F8CFF] font-mono">(Real Journey Data)</span>
          </span>
          <span className="text-[11px] font-mono text-[#94A0B2]">
            Mode: {currencyMode === "DUAL" ? "Dual (USD & INR)" : currencyMode}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 relative">
          {/* 1. Trading Profit */}
          <div className="relative p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-2 flex flex-col justify-between shadow-sm hover:border-[#4F8CFF]/50 transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                TRADING PROFIT
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#36D399]/15 text-[#36D399] flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#F3F6FB] tabular-nums font-mono">
                {currencyMode === "INR"
                  ? `₹${grossTradingProfitInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : `$${grossTradingProfitUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </h3>
              {currencyMode === "DUAL" && (
                <p className="text-[11px] text-[#36D399] font-mono font-medium">
                  ₹{grossTradingProfitInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} INR
                </p>
              )}
              <p className="text-[10px] text-[#94A0B2] mt-0.5">Funded accounts, gross profit</p>
            </div>
            <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#1C2532] border border-[#293343] items-center justify-center text-[#4F8CFF] shadow-sm pointer-events-none">
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* 2. Profit Split */}
          <div className="relative p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-2 flex flex-col justify-between shadow-sm hover:border-[#4F8CFF]/50 transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                PROFIT SPLIT
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center">
                <ArrowRightLeft className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#F3F6FB] tabular-nums font-mono">
                {currencyMode === "INR"
                  ? `₹${profitSplitInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : `$${profitSplitUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </h3>
              {currencyMode === "DUAL" && (
                <p className="text-[11px] text-[#4F8CFF] font-mono font-medium">
                  ₹{profitSplitInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} INR
                </p>
              )}
              <p className="text-[10px] text-[#94A0B2] mt-0.5">80% trader share</p>
            </div>
            <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#1C2532] border border-[#293343] items-center justify-center text-[#4F8CFF] shadow-sm pointer-events-none">
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* 3. Payout Received */}
          <div className="relative p-4 rounded-xl bg-[#151B24] border border-[#4DD6E8]/30 space-y-2 flex flex-col justify-between shadow-sm hover:border-[#4DD6E8] transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#4DD6E8]">
                PAYOUT RECEIVED
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#4DD6E8]/15 text-[#4DD6E8] flex items-center justify-center">
                <ArrowDownLeft className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#4DD6E8] tabular-nums font-mono">
                {currencyMode === "INR"
                  ? `₹${totalReceivedInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : `$${totalReceivedUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </h3>
              {currencyMode === "DUAL" && (
                <p className="text-[11px] text-[#4DD6E8] font-mono font-medium">
                  ₹{totalReceivedInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} INR
                </p>
              )}
              <p className="text-[10px] text-[#94A0B2] mt-0.5">Realized in bank</p>
            </div>
            <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#1C2532] border border-[#293343] items-center justify-center text-[#4F8CFF] shadow-sm pointer-events-none">
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* 4. Expenses */}
          <div className="relative p-4 rounded-xl bg-[#151B24] border border-[#FF647C]/30 space-y-2 flex flex-col justify-between shadow-sm hover:border-[#FF647C] transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                EXPENSES
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#FF647C]/15 text-[#FF647C] flex items-center justify-center">
                <Receipt className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold text-[#FF647C] tabular-nums font-mono">
                {currencyMode === "INR"
                  ? `-₹${totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : `-$${totalExpensesUsd.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </h3>
              {currencyMode === "DUAL" && (
                <p className="text-[11px] text-[#FF647C] font-mono font-medium">
                  -₹{totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} INR
                </p>
              )}
              <p className="text-[10px] text-[#94A0B2] mt-0.5">20 account purchases</p>
            </div>
            <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#1C2532] border border-[#293343] items-center justify-center text-[#36D399] shadow-sm pointer-events-none">
              <ChevronRight className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* 5. Net Income */}
          <div className="p-4 rounded-xl bg-[#151B24] border-2 border-[#FF647C]/50 space-y-2 flex flex-col justify-between shadow-sm ring-1 ring-[#FF647C]/20 hover:border-[#FF647C] transition">
            <div className="flex items-start justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#FF647C]">
                NET INCOME
              </span>
              <div className="w-7 h-7 rounded-lg bg-[#FF647C]/20 text-[#FF647C] flex items-center justify-center">
                <PiggyBank className="w-4 h-4" />
              </div>
            </div>
            <div>
              <h3 className="text-xl font-bold tabular-nums font-mono text-[#FF647C]">
                {currencyMode === "INR"
                  ? `-₹${Math.abs(netIncomeInr).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                  : `-$${Math.abs(netIncomeUsd).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
              </h3>
              {currencyMode === "DUAL" && (
                <p className="text-[11px] text-[#FF647C] font-mono font-medium">
                  -₹{Math.abs(netIncomeInr).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} INR
                </p>
              )}
              <p className="text-[10px] text-[#94A0B2] mt-0.5 font-medium">Net realized</p>
            </div>
          </div>
        </div>
      </div>

      {/* Real Payout Wallets 1-Click Gateways with Hide/Unhide Toggle */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#94A0B2] flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[#4F8CFF]" />
              <span>Official Payout Gateways (Rise Works &amp; Binance)</span>
            </span>
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                showWallets
                  ? "bg-[#36D399]/15 text-[#36D399] border-[#36D399]/30"
                  : "bg-[#293343] text-[#94A0B2] border-[#293343]"
              }`}
            >
              {showWallets ? "VISIBLE" : "HIDDEN"}
            </span>
          </div>

          <button
            onClick={toggleWallets}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition shadow-sm"
          >
            {showWallets ? (
              <>
                <EyeOff className="w-3.5 h-3.5 text-[#FF647C]" />
                <span>Hide Wallets</span>
              </>
            ) : (
              <>
                <Eye className="w-3.5 h-3.5 text-[#36D399]" />
                <span>Unhide Wallets</span>
              </>
            )}
          </button>
        </div>

        {showWallets ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Rise Works Wallet */}
            <div className="bg-[#151B24] border border-[#293343] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#4F8CFF]/60 transition">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 flex items-center justify-center font-bold text-[#4F8CFF] font-mono text-sm">
                      RISE
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#F3F6FB] flex items-center gap-1.5">
                        Rise Works Payout Wallet
                        <span className="w-2 h-2 rounded-full bg-[#36D399] animate-pulse" />
                      </h3>
                      <p className="text-[10px] text-[#94A0B2] font-mono">Contractor Payout Rail · USD / EUR / Crypto</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30 font-semibold">
                    ACTIVE GATEWAY
                  </span>
                </div>
                <p className="text-xs text-[#94A0B2] mt-2.5 leading-relaxed">
                  Official institutional contractor payout rail used by NYS Markets for direct Indian bank wire and stablecoin payouts. Real payout of <span className="text-[#36D399] font-bold">$145.00 (₹12,397.50)</span> realized here.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#293343] flex items-center justify-between">
                <span className="text-[11px] font-mono text-[#94A0B2]">Official Portal: app.rise.works</span>
                <a
                  href="https://app.rise.works"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-[#4F8CFF] hover:bg-[#3D77E0] text-white rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition shadow-sm"
                >
                  <span>Open Rise Wallet</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {/* Binance Crypto Wallet */}
            <div className="bg-[#151B24] border border-[#293343] rounded-xl p-4 flex flex-col justify-between shadow-sm hover:border-[#FFB454]/60 transition">
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-[#FFB454]/15 border border-[#FFB454]/30 flex items-center justify-center font-bold text-[#FFB454] font-mono text-sm">
                      BINANCE
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#F3F6FB] flex items-center gap-1.5">
                        Binance Funding &amp; Spot Wallet
                        <span className="w-2 h-2 rounded-full bg-[#36D399] animate-pulse" />
                      </h3>
                      <p className="text-[10px] text-[#94A0B2] font-mono">USDT / USDC Multi-Chain · Sub-Second Receipt</p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#FFB454]/15 text-[#FFB454] border border-[#FFB454]/30 font-semibold">
                    CRYPTO DIRECT
                  </span>
                </div>
                <p className="text-xs text-[#94A0B2] mt-2.5 leading-relaxed">
                  Instant crypto withdrawal destination for prop payouts via USDT (TRC-20 / BEP-20 / ERC-20) with immediate P2P bank liquidation in Indian Rupees.
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-[#293343] flex items-center justify-between">
                <span className="text-[11px] font-mono text-[#94A0B2]">Official Portal: binance.com/wallet</span>
                <a
                  href="https://www.binance.com/en/my/wallet/overview"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-1.5 bg-[#FFB454] hover:bg-[#EAA03E] text-black font-semibold rounded-lg text-xs font-mono flex items-center gap-1.5 transition shadow-sm"
                >
                  <span>Open Binance Wallet</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3.5 rounded-xl bg-[#151B24]/60 border border-[#293343] flex items-center justify-between text-xs text-[#94A0B2]">
            <div className="flex items-center gap-2">
              <EyeOff className="w-4 h-4 text-[#94A0B2]" />
              <span>Rise Works Payout Wallet &amp; Binance Funding &amp; Spot Wallet are hidden.</span>
            </div>
            <button
              onClick={toggleWallets}
              className="px-2.5 py-1 rounded bg-[#1C2532] border border-[#293343] hover:border-[#4F8CFF] text-[#4F8CFF] font-semibold flex items-center gap-1 transition"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Unhide Wallets</span>
            </button>
          </div>
        )}
      </div>

      {/* 3 Milestone Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] flex items-center space-x-3.5 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-[#36D399]/15 text-[#36D399] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#94A0B2]">Realized Payouts</p>
            <p className="text-base font-bold text-[#36D399] tabular-nums font-mono">
              ₹{totalReceivedInr.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs font-normal text-[#94A0B2] ml-1.5">(${totalReceivedUsd.toFixed(2)})</span>
            </p>
            <p className="text-[10px] text-[#94A0B2]">
              1 payout completed in bank
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] flex items-center space-x-3.5 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-[#FFB454]/15 text-[#FFB454] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#94A0B2]">Next Payout Target</p>
            <p className="text-base font-bold text-[#FFB454] tabular-nums font-mono">
              ₹{(totalPendingUsd * usdToInr).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              <span className="text-xs font-normal text-[#94A0B2] ml-1.5">(${totalPendingUsd.toFixed(2)})</span>
            </p>
            <p className="text-[10px] text-[#94A0B2]">
              Instant Funded #286991 target
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] flex items-center space-x-3.5 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#94A0B2]">Active Live Account</p>
            <p className="text-base font-bold text-[#4F8CFF] tabular-nums truncate max-w-[200px]">
              NYS #286991 (Live)
            </p>
            <p className="text-[10px] text-[#94A0B2]">7-Day payout cycle active</p>
          </div>
        </div>
      </div>

      {/* Withdrawal Stepper Card */}
      {activeP && (
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A0B2]">
                Withdrawal status &amp; Bank Settlement
              </h3>
              <p className="text-sm font-bold text-[#F3F6FB] mt-0.5 font-mono">
                Account #211960 · ${parseFloat(activeP.requested_amount).toLocaleString()} {activeP.currency} (Net Received: ${parseFloat(activeP.received_amount || "145").toLocaleString()} / ₹{(parseFloat(activeP.received_amount || "145") * usdToInr).toLocaleString()} INR)
              </p>
            </div>
            <span
              className="px-2 py-0.5 rounded text-[9px] font-bold font-mono"
              style={{
                backgroundColor: `${getStatusColor(activeP.status)}20`,
                color: getStatusColor(activeP.status),
                border: `1px solid ${getStatusColor(activeP.status)}40`,
              }}
            >
              {activeP.status}
            </span>
          </div>

          {/* 4-Step Stepper */}
          <div className="grid grid-cols-4 gap-2 pt-2">
            {/* Step 1: Requested */}
            <div className="flex flex-col items-center text-center space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  stepIdx >= 1 ? "bg-[#36D399] text-[#0B0D12]" : "bg-[#293343] text-[#94A0B2]"
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-[#F3F6FB]">Requested</p>
              <p className="text-[10px] text-[#94A0B2]">18 Oct 2026</p>
            </div>

            {/* Step 2: Approved */}
            <div className="flex flex-col items-center text-center space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  stepIdx >= 2 ? "bg-[#36D399] text-[#0B0D12]" : "bg-[#293343] text-[#94A0B2]"
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-[#F3F6FB]">Approved</p>
              <p className="text-[10px] text-[#94A0B2]">20 Oct 2026</p>
            </div>

            {/* Step 3: Processing */}
            <div className="flex flex-col items-center text-center space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  stepIdx >= 3 ? "bg-[#36D399] text-[#0B0D12]" : "bg-[#293343] text-[#94A0B2]"
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-[#F3F6FB]">Processing</p>
              <p className="text-[10px] text-[#94A0B2]">Rise Works Rail</p>
            </div>

            {/* Step 4: Received */}
            <div className="flex flex-col items-center text-center space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  stepIdx >= 4 ? "bg-[#36D399] text-[#0B0D12]" : "bg-[#293343] text-[#94A0B2]"
                }`}
              >
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <p className="text-xs font-bold text-[#36D399]">Bank Received</p>
              <p className="text-[10px] text-[#94A0B2]">22 Oct 2026 (₹12,397.50)</p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 3: COMPLETE 20-ACCOUNT EXCEL JOURNEY & PURCHASE EXPENSE LEDGER    */}
      {/* ========================================================================= */}
      <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-[#F3F6FB]">
                All Account Purchases &amp; Challenge Expense Ledger (Excel Master Data)
              </h3>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#FF647C]/15 text-[#FF647C] border border-[#FF647C]/30 font-semibold">
                Total: ₹{totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2 })} (-${totalExpensesUsd.toFixed(2)})
              </span>
            </div>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              Showing exact purchase prices in INR and USD for all 20 challenge purchases and bundles.
            </p>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center gap-1.5 bg-[#0B0D12] p-1 rounded-lg border border-[#293343] text-xs font-mono">
            <button
              onClick={() => setLedgerFilter("ALL")}
              className={`px-2 py-1 rounded transition ${
                ledgerFilter === "ALL" ? "bg-[#4F8CFF] text-white font-bold" : "text-[#94A0B2] hover:text-[#F3F6FB]"
              }`}
            >
              All (20)
            </button>
            <button
              onClick={() => setLedgerFilter("NYS")}
              className={`px-2 py-1 rounded transition ${
                ledgerFilter === "NYS" ? "bg-[#4F8CFF] text-white font-bold" : "text-[#94A0B2] hover:text-[#F3F6FB]"
              }`}
            >
              NYS Markets
            </button>
            <button
              onClick={() => setLedgerFilter("OTHER")}
              className={`px-2 py-1 rounded transition ${
                ledgerFilter === "OTHER" ? "bg-[#4F8CFF] text-white font-bold" : "text-[#94A0B2] hover:text-[#F3F6FB]"
              }`}
            >
              Other Firms
            </button>
            <button
              onClick={() => setLedgerFilter("PAID")}
              className={`px-2 py-1 rounded transition ${
                ledgerFilter === "PAID" ? "bg-[#36D399] text-black font-bold" : "text-[#94A0B2] hover:text-[#F3F6FB]"
              }`}
            >
              Paid Out
            </button>
            <button
              onClick={() => setLedgerFilter("ACTIVE")}
              className={`px-2 py-1 rounded transition ${
                ledgerFilter === "ACTIVE" ? "bg-[#FFB454] text-black font-bold" : "text-[#94A0B2] hover:text-[#F3F6FB]"
              }`}
            >
              Active / Live
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-[#293343] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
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
            <tbody className="divide-y divide-[#293343]/60">
              {filteredAccounts.map((acc) => (
                <tr
                  key={acc.id}
                  className={`hover:bg-[#1C2532]/50 transition ${
                    acc.payout_net_usd > 0
                      ? "bg-[#36D399]/10"
                      : acc.status.includes("Active") || acc.status.includes("Funded (Active")
                      ? "bg-[#4F8CFF]/10"
                      : ""
                  }`}
                >
                  <td className="py-2.5 px-2 text-[#94A0B2]">{acc.id}</td>
                  <td className="py-2.5 px-3 font-sans font-bold text-[#F3F6FB]">{acc.firm}</td>
                  <td className="py-2.5 px-3 font-mono text-[#F3F6FB]">{acc.login}</td>
                  <td className="py-2.5 px-3 text-[#94A0B2] truncate max-w-[150px]">{acc.order_id}</td>
                  <td className="py-2.5 px-3 text-[#F3F6FB]">{acc.challenge_type}</td>
                  <td className="py-2.5 px-2 text-[#94A0B2]">{acc.purchase_date}</td>
                  <td className="py-2.5 px-2 text-right font-bold text-[#FF647C]">
                    {acc.cost_usd > 0 ? `-$${acc.cost_usd.toFixed(2)}` : "$0.00"}
                  </td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#FF647C]">
                    {acc.cost_inr > 0 ? `-₹${acc.cost_inr.toLocaleString(undefined, { minimumFractionDigits: 2 })}` : "₹0.00"}
                  </td>
                  <td className="py-2.5 px-3 text-[#94A0B2]">{acc.payment_method}</td>
                  <td className="py-2.5 px-2 text-right">
                    <span
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        acc.status.includes("Paid Out")
                          ? "bg-[#36D399]/20 text-[#36D399] border border-[#36D399]/40"
                          : acc.status.includes("Active") || acc.status.includes("Funded")
                          ? "bg-[#4F8CFF]/20 text-[#4F8CFF] border border-[#4F8CFF]/40"
                          : acc.status.includes("Standby")
                          ? "bg-[#FFB454]/20 text-[#FFB454] border border-[#FFB454]/40"
                          : "bg-[#293343] text-[#94A0B2]"
                      }`}
                    >
                      {acc.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-[#293343] font-bold text-xs bg-[#0B0D12]">
                <td colSpan={6} className="py-3 px-3 text-[#F3F6FB] font-sans">
                  TOTAL PORTFOLIO (20 Challenges &amp; Bundles)
                </td>
                <td className="py-3 px-2 text-right text-[#FF647C] font-mono">
                  -${totalExpensesUsd.toFixed(2)}
                </td>
                <td className="py-3 px-3 text-right text-[#FF647C] font-mono">
                  -₹{totalExpensesInr.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td colSpan={2} className="py-3 px-2 text-right text-[#36D399] font-mono text-[11px]">
                  Net P&amp;L: -₹{Math.abs(netIncomeInr).toLocaleString(undefined, { minimumFractionDigits: 2 })} (-${Math.abs(netIncomeUsd).toFixed(2)})
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Request Payout Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="relative max-w-md w-full bg-[#151B24] border border-[#293343] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#293343]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center">
                  <DollarSign className="w-4 h-4" />
                </div>
                <h4 className="text-sm font-bold text-[#F3F6FB]">Request Account Payout</h4>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#1C2532] text-[#94A0B2] hover:text-[#F3F6FB] flex items-center justify-center transition"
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

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Requested Amount ($)</label>
                  <input
                    type="text"
                    value={formAmount}
                    onChange={(e) => setFormAmount(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Currency</label>
                  <input
                    type="text"
                    value={formCurrency}
                    onChange={(e) => setFormCurrency(e.target.value)}
                    className="w-full bg-[#0B0D12] border border-[#293343] rounded-lg px-3 py-2 text-[#F3F6FB] focus:border-[#4F8CFF] outline-none font-mono"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] text-[#94A0B2] block mb-1">Equivalent in INR (@ ₹{usdToInr.toFixed(2)})</label>
                <div className="p-2.5 rounded-lg bg-[#0B0D12] border border-[#293343] text-[#36D399] font-mono font-bold">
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
