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
  PieChart,
  ChevronRight,
  Plus,
  RefreshCw,
  X,
  ExternalLink,
  Tag,
  Copy,
  Check,
  Building2,
  Sparkles,
  Star,
  ShieldCheck,
  Zap,
  BadgePercent,
  Flame,
  Filter,
  ArrowRight,
} from "lucide-react";
import { Payout, Expense, TradingAccount } from "@/types";
import { fetchApi } from "@/lib/api";

// Live Countdown Timer Component
const CountdownTimer: React.FC<{ expiresAt: string }> = ({ expiresAt }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isUrgent: false,
    expired: false,
  });

  useEffect(() => {
    const calculateTime = () => {
      const difference = new Date(expiresAt).getTime() - new Date().getTime();
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isUrgent: false, expired: true });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({
        days,
        hours,
        minutes,
        seconds,
        isUrgent: days < 2,
        expired: false,
      });
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  if (timeLeft.expired) {
    return (
      <span className="text-xs font-mono font-bold text-[#94A0B2] bg-[#0B0D12] px-2 py-1 rounded border border-[#293343]">
        Offer Expired
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1.5 font-mono">
      <div className="flex items-center gap-1 bg-[#0B0D12] px-2.5 py-1 rounded border border-[#293343]">
        <Clock className={`w-3.5 h-3.5 ${timeLeft.isUrgent ? "text-[#FF647C] animate-pulse" : "text-[#FFB454]"}`} />
        <span className="text-[10px] text-[#94A0B2] uppercase mr-1">Expires in:</span>
        <span className={`text-xs font-bold ${timeLeft.isUrgent ? "text-[#FF647C]" : "text-[#F3F6FB]"}`}>
          {String(timeLeft.days).padStart(2, "0")}d : {String(timeLeft.hours).padStart(2, "0")}h : {String(timeLeft.minutes).padStart(2, "0")}m : {String(timeLeft.seconds).padStart(2, "0")}s
        </span>
      </div>
      {timeLeft.isUrgent && (
        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-[#FF647C]/15 text-[#FF647C] border border-[#FF647C]/30 flex items-center gap-1">
          <Flame className="w-3 h-3 animate-bounce" />
          FAST ENDING
        </span>
      )}
    </div>
  );
};

export const PayoutManagerView: React.FC = () => {
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [partners, setPartners] = useState<any[]>([]);
  const [offers, setOffers] = useState<any[]>([]);
  const [offerFilter, setOfferFilter] = useState<string>("ALL");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedPayout, setSelectedPayout] = useState<Payout | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formAccount, setFormAccount] = useState("");
  const [formAmount, setFormAmount] = useState("2500.00");
  const [formCurrency, setFormCurrency] = useState("USD");
  const [formNotes, setFormNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [pRes, eRes, aRes, oRes, partRes] = await Promise.all([
        fetchApi<Payout[]>("/payouts"),
        fetchApi<Expense[]>("/expenses"),
        fetchApi<TradingAccount[]>("/accounts"),
        fetchApi<any>("/prop-firms/offers").catch(() => ({ offers: [] })),
        fetchApi<any>("/prop-firms/partners").catch(() => ({ partners: [] })),
      ]);
      setPayouts(pRes);
      setExpenses(eRes);
      setAccounts(aRes);
      setOffers(oRes?.offers || []);
      setPartners(partRes?.partners || []);
      if (pRes.length > 0 && !selectedPayout) {
        setSelectedPayout(pRes[0]);
      }
      if (aRes.length > 0 && !formAccount) {
        setFormAccount(aRes[0].id);
      }
    } catch (err: any) {
      setError(err.message || "Failed to load payout and prop firm data");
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
          exchange_rate: "1.000000",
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

  // Financial calculations
  const totalReceived = payouts
    .filter((p) => p.status === "RECEIVED")
    .reduce((sum, p) => sum + parseFloat(p.received_amount || p.requested_amount), 0);

  const totalPending = payouts
    .filter((p) => p.status !== "RECEIVED" && p.status !== "REJECTED" && p.status !== "CANCELLED")
    .reduce((sum, p) => sum + parseFloat(p.requested_amount), 0);

  const totalExpenses = expenses.reduce((sum, e) => sum + parseFloat(e.amount), 0);
  const netIncome = totalReceived - totalExpenses;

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

  // Stepper state for selected payout
  const activeP = selectedPayout || payouts[0];
  const activeStatus = activeP?.status || "REQUESTED";
  const stepIdx =
    activeStatus === "RECEIVED"
      ? 4
      : activeStatus === "PROCESSING"
      ? 3
      : activeStatus === "APPROVED"
      ? 2
      : 1;

  // Breakdown categories
  const expenseByCategory: { [cat: string]: number } = {};
  expenses.forEach((e) => {
    expenseByCategory[e.category] = (expenseByCategory[e.category] || 0) + parseFloat(e.amount);
  });

  return (
    <div className="space-y-6">
      {/* Header matching Slide 10 / 11 */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#F3F6FB] tracking-tight">Payouts & Expenses</h2>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            Only payouts marked RECEIVED count as realized income · Amounts in USD
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={loadData}
            disabled={loading}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-[#151B24] border border-[#293343] hover:border-[#4F8CFF] text-xs font-semibold text-[#F3F6FB] transition"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center space-x-2 px-3.5 py-1.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-xs font-semibold text-white shadow-sm transition"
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

      {/* Real Payout Wallets 1-Click Gateways */}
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
              Official institutional contractor payout rail used by prop firms (Funding Pips, Blue Guardian, NYS Markets) for direct bank wire and stablecoin payouts.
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
              Instant crypto withdrawal destination for NYS Markets and prop payouts via USDT (TRC-20 / BEP-20 / ERC-20) with immediate P2P bank liquidation.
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

      {/* Verified Prop Firm Partners Section (1-Click Official Portals & Bot Policies) */}
      <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#4F8CFF]" />
              <h3 className="text-sm font-bold text-[#F3F6FB]">
                Official Prop Firm Partners (NYS Markets, Blue Guardian, etc.)
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30">
                100% BOT / EA ALLOWED
              </span>
            </div>
            <p className="text-xs text-[#94A0B2]">
              Verified institutional prop firm brokers with direct 1-click access to official portals, trusted payout turnaround, and confirmed bot fleet policies.
            </p>
          </div>
          <span className="text-[11px] font-mono text-[#94A0B2] shrink-0">
            {partners.length} Verified Partners Available
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {partners.map((partner) => (
            <div
              key={partner.id}
              className="bg-[#0B0D12] border border-[#293343] rounded-xl p-4 flex flex-col justify-between hover:border-[#4F8CFF]/50 transition-all shadow-sm group"
            >
              <div className="space-y-3">
                {/* Logo & Rating */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="w-10 h-10 rounded-lg flex items-center justify-center font-bold font-mono text-sm shadow-inner"
                      style={{
                        backgroundColor: `${partner.logo_color || "#4F8CFF"}20`,
                        color: partner.logo_color || "#4F8CFF",
                        border: `1px solid ${partner.logo_color || "#4F8CFF"}40`,
                      }}
                    >
                      {partner.logo_text || partner.name.slice(0, 3).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#F3F6FB] group-hover:text-[#4F8CFF] transition-colors">
                        {partner.name}
                      </h4>
                      <div className="flex items-center gap-1 text-[11px] text-[#FFB454] font-mono">
                        <Star className="w-3 h-3 fill-current" />
                        <span>{partner.rating || 4.8}</span>
                        <span className="text-[#94A0B2] text-[10px]">({partner.review_count || "1,000+"})</span>
                      </div>
                    </div>
                  </div>
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#4F8CFF]/15 text-[#4F8CFF] border border-[#4F8CFF]/30 text-right truncate max-w-[90px]">
                    {partner.badge || "Verified"}
                  </span>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono pt-1">
                  <div className="bg-[#151B24] p-2 rounded border border-[#293343]/60">
                    <span className="text-[9px] text-[#94A0B2] uppercase block">Max Capital</span>
                    <span className="font-bold text-[#F3F6FB]">{partner.max_allocation || "$2,000,000"}</span>
                  </div>
                  <div className="bg-[#151B24] p-2 rounded border border-[#293343]/60">
                    <span className="text-[9px] text-[#94A0B2] uppercase block">Profit Split</span>
                    <span className="font-bold text-[#36D399]">{partner.profit_split || "80% - 90%"}</span>
                  </div>
                  <div className="bg-[#151B24] p-2 rounded border border-[#293343]/60 col-span-2">
                    <span className="text-[9px] text-[#94A0B2] uppercase block">Payout Cycle</span>
                    <span className="font-semibold text-[#F3F6FB] truncate block">{partner.payout_turnaround || "Fast Turnaround"}</span>
                  </div>
                </div>

                {/* Bot Compatibility Highlight - User's #1 Priority */}
                <div className="p-2.5 rounded-lg bg-[#36D399]/10 border border-[#36D399]/30 space-y-1">
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#36D399]" />
                    <span className="text-[10px] font-mono font-bold text-[#36D399] uppercase">
                      {partner.bot_policy?.status_text || "100% BOT / EA ALLOWED & ENDORSED"}
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] font-mono leading-relaxed line-clamp-2">
                    {partner.bot_policy?.details || "Algorithmic bots, Python automation, and SMC strategies permitted."}
                  </p>
                </div>
              </div>

              {/* 1-Click Official Portal Link */}
              <div className="mt-4 pt-3 border-t border-[#293343]/60">
                <a
                  href={partner.website_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full px-3 py-2 text-xs font-mono font-semibold rounded-lg bg-[#1C2532] hover:bg-[#4F8CFF] hover:text-white text-[#F3F6FB] border border-[#293343] hover:border-[#4F8CFF] flex items-center justify-center gap-1.5 transition-all shadow-sm"
                >
                  <span>Visit Official Website</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Verified Prop Firm Offers & Scaling Comparison (Flash Discounts, Pricing & Rules) */}
      <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <BadgePercent className="w-5 h-5 text-[#FFB454]" />
              <h3 className="text-sm font-bold text-[#F3F6FB]">
                Prop Firm Flash Offers &amp; Capital Scaling Comparison
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#FFB454]/15 text-[#FFB454] border border-[#FFB454]/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                MAX DISCOUNTS UP TO 50% OFF
              </span>
            </div>
            <p className="text-xs text-[#94A0B2]">
              Live pricing, exact countdown expiration timers, comprehensive trading rules, and verified bot permissions to scale your prop trading business.
            </p>
          </div>

          {/* Filter Chips */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs font-mono">
            {[
              { id: "ALL", label: `All Deals (${offers.length})` },
              { id: "MAX_DISCOUNT", label: "🔥 Max Discounts (30% - 50%)" },
              { id: "INSTANT", label: "Instant Funded (No Challenge)" },
              { id: "10K", label: "$10k Starter Accounts" },
              { id: "100K", label: "$100k High-Scale" },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setOfferFilter(f.id)}
                className={`px-2.5 py-1 rounded text-xs transition-colors ${
                  offerFilter === f.id
                    ? "bg-[#4F8CFF] text-white font-semibold shadow-sm"
                    : "bg-[#0B0D12] text-[#94A0B2] hover:text-[#F3F6FB] border border-[#293343]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Offers Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {offers
            .filter((o) => {
              if (offerFilter === "ALL") return true;
              if (offerFilter === "MAX_DISCOUNT") return (o.discount_pct || 0) >= 30;
              if (offerFilter === "INSTANT") return (o.program_type || "").includes("Instant");
              if (offerFilter === "10K") return (o.account_size || "").includes("10,000");
              if (offerFilter === "100K") return (o.account_size || "").includes("100,000");
              return true;
            })
            .map((offer) => {
              const isCopied = copiedCode === offer.promo_code;
              const isMaxDiscount = (offer.discount_pct || 0) >= 30;

              return (
                <div
                  key={offer.id}
                  className="bg-[#0B0D12] border border-[#293343] rounded-xl p-4 flex flex-col justify-between hover:border-[#4F8CFF]/60 transition-all shadow-md group relative"
                >
                  <div className="space-y-3">
                    {/* Header: Firm Logo & Discount Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 flex items-center justify-center font-bold text-[#4F8CFF] font-mono text-sm">
                          {offer.logo_text || offer.firm_name.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-[#F3F6FB]">{offer.firm_name}</h4>
                          <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-[#151B24] border border-[#293343] text-[#94A0B2]">
                            {offer.program_type}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1 shadow-sm ${
                          isMaxDiscount
                            ? "bg-[#FF647C]/20 border border-[#FF647C]/40 text-[#FF647C]"
                            : "bg-[#4F8CFF]/15 border border-[#4F8CFF]/30 text-[#4F8CFF]"
                        }`}
                      >
                        <Tag className="w-3 h-3" />
                        {isMaxDiscount ? `🔥 MAX ${offer.discount_pct}% OFF` : `${offer.discount_pct}% OFF`}
                      </span>
                    </div>

                    {/* Deal Title */}
                    <h5 className="text-xs font-semibold text-[#F3F6FB] group-hover:text-[#4F8CFF] transition-colors leading-snug">
                      {offer.deal_title}
                    </h5>

                    {/* Pricing Pill */}
                    <div className="flex items-baseline justify-between bg-[#151B24] p-2.5 rounded-lg border border-[#293343]">
                      <div>
                        <span className="text-[9px] font-mono text-[#94A0B2] uppercase block">Account Capital</span>
                        <span className="text-sm font-bold font-mono text-[#F3F6FB]">{offer.account_size}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[9px] font-mono text-[#94A0B2] uppercase block">Offer Price</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xs font-mono text-[#94A0B2] line-through">
                            ${offer.regular_price_usd?.toFixed(2)}
                          </span>
                          <span className="text-base font-bold font-mono text-[#36D399]">
                            ${offer.discounted_price_usd?.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* CRITICAL / FIRST PRIORITY BOT ALLOWED HIGHLIGHT BOX */}
                    <div className="p-2.5 rounded-lg bg-[#36D399]/10 border border-[#36D399]/30 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-[#36D399]" />
                        <span className="text-[10px] font-mono font-bold text-[#36D399] uppercase">
                          {offer.bot_policy?.verdict || "100% BOT ALLOWED & APPROVED"}
                        </span>
                      </div>
                      <p className="text-[10px] text-[#94A0B2] font-mono leading-relaxed">
                        {offer.bot_policy?.details || "Amar's Quant Bots (SMC & Breakout EAs) 100% Compatible and permitted."}
                      </p>
                    </div>

                    {/* Rules Quick Grid */}
                    {offer.rules && (
                      <div className="grid grid-cols-2 gap-1.5 text-[10px] font-mono">
                        <div className="bg-[#151B24] p-1.5 rounded border border-[#293343]/60">
                          <span className="text-[8px] text-[#94A0B2] uppercase block">Profit Target</span>
                          <span className="font-semibold text-[#F3F6FB] truncate block">{offer.rules.profit_target}</span>
                        </div>
                        <div className="bg-[#151B24] p-1.5 rounded border border-[#293343]/60">
                          <span className="text-[8px] text-[#94A0B2] uppercase block">Daily Loss Stop</span>
                          <span className="font-semibold text-[#FFB454] truncate block">{offer.rules.daily_loss}</span>
                        </div>
                        <div className="bg-[#151B24] p-1.5 rounded border border-[#293343]/60">
                          <span className="text-[8px] text-[#94A0B2] uppercase block">Max Drawdown</span>
                          <span className="font-semibold text-[#F3F6FB] truncate block">{offer.rules.max_trailing_loss}</span>
                        </div>
                        <div className="bg-[#151B24] p-1.5 rounded border border-[#293343]/60">
                          <span className="text-[8px] text-[#94A0B2] uppercase block">Payout Cycle</span>
                          <span className="font-semibold text-[#4F8CFF] truncate block">{offer.rules.payout_criteria}</span>
                        </div>
                      </div>
                    )}

                    {/* Scaling Business Verdict */}
                    {offer.fleet_scaling_verdict && (
                      <p className="text-[10px] font-mono text-[#94A0B2] italic">
                        💡 <span className="font-semibold text-[#F3F6FB]">Scaling:</span> {offer.fleet_scaling_verdict}
                      </p>
                    )}
                  </div>

                  {/* Card Bottom: Expiration Countdown & Action Buttons */}
                  <div className="mt-4 pt-3 border-t border-[#293343] space-y-2.5">
                    {offer.expires_at && <CountdownTimer expiresAt={offer.expires_at} />}

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyCode(offer.promo_code)}
                        className={`flex-1 px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg border flex items-center justify-center gap-1.5 transition-all ${
                          isCopied
                            ? "bg-[#36D399]/20 border-[#36D399] text-[#36D399]"
                            : "bg-[#151B24] border-[#293343] text-[#F3F6FB] hover:border-[#4F8CFF]"
                        }`}
                        title="Click to copy promo code"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5 text-[#36D399]" /> : <Copy className="w-3.5 h-3.5 text-[#94A0B2]" />}
                        <span>{isCopied ? "COPIED!" : `CODE: ${offer.promo_code}`}</span>
                      </button>

                      <a
                        href={offer.claim_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-white flex items-center gap-1.5 transition shadow-sm"
                      >
                        <span>Claim</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      </div>

      {/* 5 Financial Flow Cards matching Slide 10 with Flow Connectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5 relative">
        {/* 1. Trading Profit */}
        <div className="relative p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-2 flex flex-col justify-between shadow-sm">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
              TRADING PROFIT
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#36D399]/15 text-[#36D399] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#F3F6FB] tabular-nums">
              ${(totalReceived + totalPending > 0 ? (totalReceived + totalPending) * 1.25 : 20000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-[#94A0B2] mt-0.5">Funded accounts, gross</p>
          </div>
          <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#1C2532] border border-[#293343] items-center justify-center text-[#4F8CFF] shadow-sm pointer-events-none">
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 2. Profit Split */}
        <div className="relative p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-2 flex flex-col justify-between shadow-sm">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
              PROFIT SPLIT
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center">
              <ArrowRightLeft className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#F3F6FB] tabular-nums">
              ${(totalReceived + totalPending > 0 ? totalReceived + totalPending : 16000).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-[#94A0B2] mt-0.5">80% trader share</p>
          </div>
          <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#1C2532] border border-[#293343] items-center justify-center text-[#4F8CFF] shadow-sm pointer-events-none">
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 3. Payout Received */}
        <div className="relative p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-2 flex flex-col justify-between shadow-sm">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
              PAYOUT RECEIVED
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#4DD6E8]/15 text-[#4DD6E8] flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#4DD6E8] tabular-nums">
              ${totalReceived.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-[#94A0B2] mt-0.5">Realized in bank</p>
          </div>
          <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#1C2532] border border-[#293343] items-center justify-center text-[#4F8CFF] shadow-sm pointer-events-none">
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 4. Expenses */}
        <div className="relative p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-2 flex flex-col justify-between shadow-sm">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
              EXPENSES
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#293343] text-[#94A0B2] flex items-center justify-center">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3 className="text-xl font-bold text-[#FF647C] tabular-nums">
              -${totalExpenses.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h3>
            <p className="text-[10px] text-[#94A0B2] mt-0.5">Purchases, resets, platform</p>
          </div>
          <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#1C2532] border border-[#293343] items-center justify-center text-[#36D399] shadow-sm pointer-events-none">
            <ChevronRight className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* 5. Net Income */}
        <div className="p-4 rounded-xl bg-[#151B24] border border-[#36D399]/30 space-y-2 flex flex-col justify-between shadow-sm shadow-[#36D399]/5 ring-1 ring-[#36D399]/20">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#36D399]">
              NET INCOME
            </span>
            <div className="w-7 h-7 rounded-lg bg-[#36D399]/20 text-[#36D399] flex items-center justify-center">
              <PiggyBank className="w-4 h-4" />
            </div>
          </div>
          <div>
            <h3
              className={`text-xl font-bold tabular-nums ${
                netIncome >= 0 ? "text-[#36D399]" : "text-[#FF647C]"
              }`}
            >
              {netIncome >= 0 ? `+$${netIncome.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : `-$${Math.abs(netIncome).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
            </h3>
            <p className="text-[10px] text-[#36D399] font-semibold mt-0.5">
              {totalReceived > 0 ? `${((netIncome / totalReceived) * 100).toFixed(1)}% of payouts` : "Net realized"}
            </p>
          </div>
        </div>
      </div>

      {/* 3 Milestone Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] flex items-center space-x-3.5 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-[#36D399]/15 text-[#36D399] flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#94A0B2]">Received</p>
            <p className="text-base font-bold text-[#36D399] tabular-nums">
              ${totalReceived.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-[#94A0B2]">
              {payouts.filter((p) => p.status === "RECEIVED").length} payouts completed
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] flex items-center space-x-3.5 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-[#FFB454]/15 text-[#FFB454] flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#94A0B2]">Pending Requests</p>
            <p className="text-base font-bold text-[#FFB454] tabular-nums">
              ${totalPending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
            <p className="text-[10px] text-[#94A0B2]">
              {payouts.filter((p) => p.status !== "RECEIVED").length} requests open
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] flex items-center space-x-3.5 shadow-sm">
          <div className="w-9 h-9 rounded-xl bg-[#4F8CFF]/15 text-[#4F8CFF] flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-[#94A0B2]">Active Target Account</p>
            <p className="text-base font-bold text-[#4F8CFF] tabular-nums truncate max-w-[200px]">
              {accounts.length > 0 ? accounts[0].account_label.split(" (")[0] : "None"}
            </p>
            <p className="text-[10px] text-[#94A0B2]">Ready for withdrawal</p>
          </div>
        </div>
      </div>

      {/* Withdrawal Stepper Card matching Slide 10 */}
      {activeP && (
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A0B2]">
                Withdrawal status
              </h3>
              <p className="text-sm font-bold text-[#F3F6FB] mt-0.5">
                {accountMap[activeP.account_id]?.split(" (")[0] || "Account"} · ${parseFloat(activeP.requested_amount).toLocaleString()} {activeP.currency}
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
              <p className="text-[10px] text-[#94A0B2]">
                {new Date(activeP.request_date).toLocaleDateString()}
              </p>
            </div>

            {/* Step 2: Approved */}
            <div className="flex flex-col items-center text-center space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  stepIdx >= 2 ? "bg-[#36D399] text-[#0B0D12]" : "bg-[#293343] text-[#94A0B2]"
                }`}
              >
                {stepIdx >= 2 ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-xs">2</span>}
              </div>
              <p className="text-xs font-bold text-[#F3F6FB]">Approved</p>
              <p className="text-[10px] text-[#94A0B2]">{stepIdx >= 2 ? "Confirmed" : "Pending review"}</p>
            </div>

            {/* Step 3: Processing */}
            <div className="flex flex-col items-center text-center space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  stepIdx === 3
                    ? "bg-[#FFB454] text-[#0B0D12] ring-4 ring-[#FFB454]/25 animate-pulse"
                    : stepIdx > 3
                    ? "bg-[#36D399] text-[#0B0D12]"
                    : "bg-[#293343] text-[#94A0B2]"
                }`}
              >
                {stepIdx >= 3 ? <Clock className="w-5 h-5" /> : <span className="text-xs">3</span>}
              </div>
              <p className="text-xs font-bold text-[#F3F6FB]">Processing</p>
              <p className="text-[10px] text-[#94A0B2]">{stepIdx >= 3 ? "In transit" : "Awaiting batch"}</p>
            </div>

            {/* Step 4: Received */}
            <div className="flex flex-col items-center text-center space-y-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                  stepIdx >= 4 ? "bg-[#36D399] text-[#0B0D12]" : "bg-[#293343] text-[#94A0B2]"
                }`}
              >
                {stepIdx >= 4 ? <CheckCircle2 className="w-5 h-5" /> : <span className="text-xs">4</span>}
              </div>
              <p className="text-xs font-medium text-[#94A0B2]">Received</p>
              <p className="text-[10px] text-[#94A0B2]">{activeP.bank_received_date || "Expected soon"}</p>
            </div>
          </div>
        </div>
      )}

      {/* Payout History Table & Expense Breakdown Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Table (7 Cols) */}
        <div className="lg:col-span-7 p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3.5 shadow-sm">
          <h3 className="text-sm font-bold text-[#F3F6FB]">Payout history</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-[#293343] text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                  <th className="py-2.5 px-3">Account</th>
                  <th className="py-2.5 px-2">Date</th>
                  <th className="py-2.5 px-2">Amount</th>
                  <th className="py-2.5 px-2">Currency</th>
                  <th className="py-2.5 px-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#293343]/60">
                {payouts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-[#94A0B2]">
                      No payout requests logged yet. Click &quot;Request Payout&quot; to add one.
                    </td>
                  </tr>
                ) : (
                  payouts.map((item) => {
                    const isSelected = selectedPayout?.id === item.id;
                    const statusColor = getStatusColor(item.status);

                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedPayout(item)}
                        className={`hover:bg-[#1C2532]/40 transition cursor-pointer ${
                          isSelected ? "bg-[#4F8CFF]/15 border-l-2 border-[#4F8CFF]" : ""
                        }`}
                      >
                        <td className="py-3 px-3 font-sans font-bold text-[#F3F6FB]">
                          {accountMap[item.account_id]?.split(" (")[0] || "Account"}
                        </td>
                        <td className="py-3 px-2 text-[#94A0B2]">
                          {new Date(item.request_date).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-2 text-[#36D399] font-bold">
                          ${parseFloat(item.requested_amount).toLocaleString()}
                        </td>
                        <td className="py-3 px-2 text-[#94A0B2]">{item.currency}</td>
                        <td className="py-3 px-2 text-right">
                          <span
                            className="px-2 py-0.5 rounded text-[9px] font-bold"
                            style={{
                              backgroundColor: `${statusColor}20`,
                              color: statusColor,
                              border: `1px solid ${statusColor}40`,
                            }}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Expense Breakdown & Net Income Summary (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F3F6FB]">Expense breakdown</h3>
              <span className="text-xs font-bold text-[#FF647C] font-mono">
                ${totalExpenses.toFixed(2)} total
              </span>
            </div>

            <div className="space-y-2.5 text-xs">
              {Object.keys(expenseByCategory).length === 0 ? (
                <p className="text-xs text-[#94A0B2] py-2">No expenses recorded.</p>
              ) : (
                Object.entries(expenseByCategory).map(([cat, amt]) => {
                  const pct = totalExpenses > 0 ? Math.round((amt / totalExpenses) * 100) : 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[#94A0B2]">{cat.replace(/_/g, " ")}</span>
                        <span className="font-bold text-[#F3F6FB] font-mono">
                          ${amt.toFixed(2)} ({pct}%)
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-[#0B0D12] overflow-hidden">
                        <div
                          className="h-full bg-[#4F8CFF] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Net Margin Card */}
          <div className="p-4 rounded-xl bg-[#151B24] border border-[#293343] space-y-2 shadow-sm">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#F3F6FB]">Net personal income</span>
              <span
                className={`font-bold text-base font-mono ${
                  netIncome >= 0 ? "text-[#36D399]" : "text-[#FF647C]"
                }`}
              >
                ${netIncome.toFixed(2)}
              </span>
            </div>
            <p className="text-[10px] text-[#94A0B2]">Payouts received minus total operational costs</p>
          </div>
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
                  <label className="text-[11px] text-[#94A0B2] block mb-1">Requested Amount</label>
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
                <label className="text-[11px] text-[#94A0B2] block mb-1">Notes / Invoice Ref</label>
                <textarea
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  placeholder="e.g. Bi-weekly 80% split profit payout"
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
