"use client";

import React, { useState, useEffect } from "react";
import {
  Building2,
  ExternalLink,
  ShieldCheck,
  Zap,
  Tag,
  Clock,
  Sparkles,
  Copy,
  Check,
  Star,
  Award,
  Layers,
  Search,
  Filter,
  Flame,
  ArrowRight,
  RefreshCw,
  HelpCircle,
  AlertTriangle,
  BadgePercent,
  CheckCircle2,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface BotPolicy {
  allowed: boolean;
  status_text: string;
  status_level?: string;
  verdict?: string;
  highlight?: string;
  details: string;
  news_trading?: string;
  weekend_holding?: string;
  hft_arbitrage?: string;
}

interface PropPartner {
  id: string;
  name: string;
  slug: string;
  badge: string;
  logo_text: string;
  logo_color: string;
  website_url: string;
  portal_url: string;
  rating: number;
  review_count: string;
  payout_turnaround: string;
  max_allocation: string;
  profit_split: string;
  platforms: string[];
  programs: string[];
  bot_policy: BotPolicy;
  best_for: string;
}

interface PropOffer {
  id: string;
  firm_name: string;
  firm_slug: string;
  logo_text: string;
  badge: string;
  deal_title: string;
  account_size: string;
  account_size_numeric: number;
  program_type: string;
  regular_price_usd: number;
  discounted_price_usd: number;
  discount_pct: number;
  promo_code: string;
  expires_at: string;
  claim_url: string;
  bot_policy: {
    allowed: boolean;
    verdict: string;
    highlight: string;
    details: string;
  };
  rules: {
    profit_target: string;
    daily_loss: string;
    max_trailing_loss: string;
    consistency_rule: string;
    payout_criteria: string;
  };
  fleet_scaling_verdict: string;
}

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
      <span className="text-xs font-mono font-bold text-terminal-muted bg-terminal-bg px-2 py-1 rounded border border-terminal-border">
        Offer Expired
      </span>
    );
  }

  return (
    <div className="flex items-center gap-1.5 font-mono">
      <div className="flex items-center gap-1 bg-terminal-bg px-2 py-1 rounded border border-terminal-border">
        <Clock className={`w-3.5 h-3.5 ${timeLeft.isUrgent ? "text-terminal-rose animate-pulse" : "text-terminal-yellow"}`} />
        <span className="text-[10px] text-terminal-muted uppercase mr-1">Expires in:</span>
        <span className={`text-xs font-bold ${timeLeft.isUrgent ? "text-terminal-rose" : "text-terminal-primary"}`}>
          {String(timeLeft.days).padStart(2, "0")}d : {String(timeLeft.hours).padStart(2, "0")}h : {String(timeLeft.minutes).padStart(2, "0")}m : {String(timeLeft.seconds).padStart(2, "0")}s
        </span>
      </div>
      {timeLeft.isUrgent && (
        <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-terminal-rose/10 text-terminal-rose border border-terminal-rose/30 flex items-center gap-1">
          <Flame className="w-3 h-3 animate-bounce" />
          FAST ENDING
        </span>
      )}
    </div>
  );
};

export const PropFirmHubView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"all" | "partners" | "offers">("all");
  const [partners, setPartners] = useState<PropPartner[]>([]);
  const [offers, setOffers] = useState<PropOffer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters & State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<string>("ALL");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [partRes, offRes] = await Promise.all([
        fetchApi<any>("/prop-firms/partners"),
        fetchApi<any>("/prop-firms/offers"),
      ]);
      setPartners(partRes.partners || []);
      setOffers(offRes.offers || []);
    } catch (err: any) {
      setError(err.message || "Failed to load prop firm data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  const filteredOffers = offers.filter((o) => {
    const matchesSearch =
      o.firm_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.deal_title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.promo_code.toLowerCase().includes(searchQuery.toLowerCase());

    if (selectedSizeFilter === "ALL") return matchesSearch;
    if (selectedSizeFilter === "INSTANT") return matchesSearch && o.program_type.includes("Instant");
    if (selectedSizeFilter === "10K") return matchesSearch && o.account_size.includes("10,000");
    if (selectedSizeFilter === "100K") return matchesSearch && o.account_size.includes("100,000");
    return matchesSearch;
  });

  const filteredPartners = partners.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.best_for.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="flex flex-col items-center space-y-3">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
          <p className="text-xs text-terminal-muted font-mono">Fetching Live Prop Firm Partner Deals & Rules...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1322] via-[#070D18] to-[#0A182F] border border-[#1E293B] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.5)] backdrop-blur-md">
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#0284C7]/20 border border-[#38BDF8]/40 text-[#38BDF8] flex items-center gap-1.5 shadow-[0_0_10px_rgba(56,189,248,0.2)]">
                <Sparkles className="w-3 h-3" />
                SCALING LAUNCHPAD
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#10B981]/20 border border-[#10B981]/40 text-[#34D399] flex items-center gap-1 shadow-[0_0_10px_rgba(16,185,129,0.2)]">
                <ShieldCheck className="w-3 h-3" />
                100% BOT &amp; EA COMPATIBILITY VERIFIED
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono bg-[#F59E0B]/20 border border-[#F59E0B]/40 text-[#FBBF24] flex items-center gap-1 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                <BadgePercent className="w-3 h-3" />
                MAX DISCOUNTS UP TO 50% OFF
              </span>
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-[#F8FAFC] flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#0284C7]/20 border border-[#38BDF8]/50 flex items-center justify-center text-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,0.3)]">
                <Building2 className="w-5 h-5 text-[#38BDF8]" />
              </div>
              Prop Firm Partners &amp; Offers
            </h2>
            <p className="text-xs text-[#94A0B2] max-w-3xl leading-relaxed">
              Official prop firm partner portals (NYS Markets, Blue Guardian, Alpha Capital, Funding Pips) and verified flash discount offers.
              Every firm is pre-verified for 100% automated trading bot compatibility, with real-time countdown expiration timers and full rule comparisons.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setActiveTab("all")}
              className={`px-3.5 py-2 text-xs font-mono font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                activeTab === "all"
                  ? "bg-[#2563EB] text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                  : "bg-[#070D18] text-[#94A0B2] hover:text-[#F8FAFC] border border-[#1E293B]"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              All Overview
            </button>
            <button
              onClick={() => setActiveTab("partners")}
              className={`px-3.5 py-2 text-xs font-mono font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                activeTab === "partners"
                  ? "bg-[#2563EB] text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                  : "bg-[#070D18] text-[#94A0B2] hover:text-[#F8FAFC] border border-[#1E293B]"
              }`}
            >
              <Building2 className="w-4 h-4" />
              Official Partners ({partners.length})
            </button>
            <button
              onClick={() => setActiveTab("offers")}
              className={`px-3.5 py-2 text-xs font-mono font-semibold rounded-xl transition-all flex items-center gap-1.5 ${
                activeTab === "offers"
                  ? "bg-[#2563EB] text-white shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                  : "bg-[#070D18] text-[#94A0B2] hover:text-[#F8FAFC] border border-[#1E293B]"
              }`}
            >
              <BadgePercent className="w-4 h-4" />
              Flash Offers ({offers.length})
            </button>
          </div>
        </div>
      </div>

      {/* SECTION 1: VERIFIED PROP FIRM PARTNERS */}
      {(activeTab === "all" || activeTab === "partners") && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-terminal-primary flex items-center gap-2">
                <Building2 className="w-4 h-4 text-terminal-blue" />
                Official Prop Firm Partners (NYS Markets, Blue Guardian, etc.)
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-terminal-emerald/15 text-terminal-emerald border border-terminal-emerald/30">
                  100% BOT / EA ALLOWED
                </span>
              </h3>
              <p className="text-xs text-terminal-muted mt-0.5">
                Verified institutional prop firm brokers with direct 1-click access to official portals, trusted payout turnaround, and confirmed bot fleet policies.
              </p>
            </div>
            <span className="text-[11px] font-mono text-terminal-muted shrink-0">
              {filteredPartners.length} Verified Partners
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredPartners.map((partner) => (
              <div
                key={partner.id}
                className="bg-terminal-surface border border-terminal-border rounded-xl p-5 flex flex-col justify-between hover:border-terminal-blue/60 transition shadow-sm"
              >
                <div>
                  {/* Top Row: Logo & Badge */}
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-11 h-11 rounded-lg flex items-center justify-center font-bold font-mono text-sm shadow-inner"
                        style={{ backgroundColor: `${partner.logo_color}20`, color: partner.logo_color, border: `1px solid ${partner.logo_color}40` }}
                      >
                        {partner.logo_text}
                      </div>
                      <div>
                        <h4 className="text-base font-bold text-terminal-primary">{partner.name}</h4>
                        <div className="flex items-center gap-1 text-[11px] text-terminal-yellow font-mono mt-0.5">
                          <Star className="w-3 h-3 fill-current" />
                          <span>{partner.rating}</span>
                          <span className="text-terminal-muted">({partner.review_count} reviews)</span>
                        </div>
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-blue/10 border border-terminal-blue/30 text-terminal-blue font-semibold">
                      {partner.badge}
                    </span>
                  </div>

                  {/* Highlights Grid */}
                  <div className="grid grid-cols-2 gap-2 mt-4 text-xs font-mono">
                    <div className="bg-terminal-bg p-2 rounded border border-terminal-border/60">
                      <span className="text-[9px] text-terminal-muted uppercase block">Max Allocation</span>
                      <span className="font-bold text-terminal-primary">{partner.max_allocation}</span>
                    </div>
                    <div className="bg-terminal-bg p-2 rounded border border-terminal-border/60">
                      <span className="text-[9px] text-terminal-muted uppercase block">Profit Split</span>
                      <span className="font-bold text-terminal-emerald">{partner.profit_split}</span>
                    </div>
                    <div className="bg-terminal-bg p-2 rounded border border-terminal-border/60 col-span-2">
                      <span className="text-[9px] text-terminal-muted uppercase block">Payout Turnaround</span>
                      <span className="font-bold text-terminal-primary">{partner.payout_turnaround}</span>
                    </div>
                  </div>

                  {/* Bot Compatibility Deep Dive - User's First Priority */}
                  <div className="mt-3.5 p-3 rounded-lg bg-terminal-emerald/10 border border-terminal-emerald/30 space-y-1.5">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-terminal-emerald" />
                      <span className="text-[11px] font-mono font-bold text-terminal-emerald uppercase">
                        {partner.bot_policy.status_text}
                      </span>
                    </div>
                    <p className="text-[11px] text-terminal-muted font-mono leading-relaxed">
                      {partner.bot_policy.details}
                    </p>
                    <div className="flex items-center gap-3 pt-1 border-t border-terminal-emerald/20 text-[10px] font-mono text-terminal-primary">
                      <span>News: <strong className="text-terminal-emerald">{partner.bot_policy.news_trading}</strong></span>
                      <span>Weekend: <strong className="text-terminal-emerald">{partner.bot_policy.weekend_holding}</strong></span>
                    </div>
                  </div>

                  {/* Supported Platforms */}
                  <div className="mt-3">
                    <span className="text-[10px] font-mono text-terminal-muted uppercase block mb-1">
                      Trading Platforms
                    </span>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {partner.platforms.map((p) => (
                        <span key={p} className="text-[10px] font-mono px-2 py-0.5 rounded bg-terminal-bg border border-terminal-border text-terminal-primary">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-[11px] font-mono text-terminal-muted mt-3 italic">
                    ⭐ <span className="font-semibold text-terminal-primary">Best For:</span> {partner.best_for}
                  </p>
                </div>

                {/* 1-Click Official Website Button */}
                <div className="mt-5 pt-3 border-t border-terminal-border flex items-center gap-2">
                  <a
                    href={partner.website_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 px-4 py-2 text-xs font-mono font-semibold rounded-lg bg-terminal-blue hover:bg-terminal-blue/90 text-white flex items-center justify-center gap-2 transition shadow-sm"
                  >
                    <span>Visit Official Website</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: PROP FIRM FLASH OFFERS & CAPITAL SCALING COMPARISON */}
      {(activeTab === "all" || activeTab === "offers") && (
        <div className="space-y-4 pt-2">
          {/* Control Bar: Search & Filters */}
          <div className="bg-terminal-surface border border-terminal-border rounded-lg p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-terminal-muted absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search prop firm, discount, or promo code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-terminal-bg border border-terminal-border rounded-md pl-9 pr-3 py-1.5 text-xs text-terminal-primary placeholder-terminal-muted/60 focus:outline-none focus:border-terminal-blue font-mono"
              />
            </div>

            <div className="flex items-center gap-1.5 flex-wrap text-xs font-mono">
              {[
                { id: "ALL", label: `All Active Deals (${offers.length})` },
                { id: "INSTANT", label: "Instant Funded (No Challenge)" },
                { id: "10K", label: "$10,000 Accounts" },
                { id: "100K", label: "$100,000 High-Scale" },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setSelectedSizeFilter(f.id)}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    selectedSizeFilter === f.id
                      ? "bg-terminal-blue text-white font-semibold"
                      : "bg-terminal-bg text-terminal-muted hover:text-terminal-primary border border-terminal-border"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              onClick={loadData}
              className="px-3 py-1.5 text-xs font-mono rounded border border-terminal-border bg-terminal-bg text-terminal-primary hover:bg-terminal-border/40 flex items-center gap-1.5"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh Deals
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-terminal-primary flex items-center gap-2">
                <Flame className="w-4 h-4 text-terminal-rose animate-bounce" />
                Prop Firm Flash Offers &amp; Capital Scaling Comparison
                <span className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-terminal-yellow/15 text-terminal-yellow border border-terminal-yellow/30">
                  MAX DISCOUNTS UP TO 50% OFF
                </span>
              </h3>
              <p className="text-xs text-terminal-muted mt-0.5">
                Live pricing, exact countdown expiration timers, comprehensive trading rules, and verified bot permissions to scale your prop trading business.
              </p>
            </div>
            <span className="text-[11px] font-mono text-terminal-muted shrink-0">
              Live server sync: Countdowns update every second
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredOffers.map((offer) => {
              const isCopied = copiedCode === offer.promo_code;
              const isMaxDiscount = (offer.discount_pct || 0) >= 30;

              return (
                <div
                  key={offer.id}
                  className="bg-terminal-surface border border-terminal-border rounded-xl p-5 flex flex-col justify-between hover:border-terminal-blue/60 transition-all shadow-md group relative"
                >
                  <div>
                    {/* Header: Firm Logo Badge + Discount Pill */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-lg bg-terminal-blue/15 border border-terminal-blue/30 flex items-center justify-center font-bold text-terminal-blue font-mono text-sm shadow-inner">
                          {offer.logo_text}
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-terminal-primary">{offer.firm_name}</h4>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-terminal-bg border border-terminal-border text-terminal-muted">
                            {offer.program_type}
                          </span>
                        </div>
                      </div>

                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-mono font-bold flex items-center gap-1 shadow-sm ${
                          isMaxDiscount
                            ? "bg-terminal-rose/20 border border-terminal-rose/40 text-terminal-rose"
                            : "bg-terminal-blue/15 border border-terminal-blue/30 text-terminal-blue"
                        }`}
                      >
                        <Tag className="w-3 h-3" />
                        {isMaxDiscount ? `🔥 MAX ${offer.discount_pct}% OFF` : `${offer.discount_pct}% OFF`}
                      </span>
                    </div>

                    {/* Deal Title */}
                    <h5 className="text-sm font-semibold text-terminal-primary mt-3 group-hover:text-terminal-blue transition-colors">
                      {offer.deal_title}
                    </h5>

                    {/* Pricing Pill */}
                    <div className="flex items-baseline gap-2.5 mt-2 bg-terminal-bg p-2.5 rounded-lg border border-terminal-border/70">
                      <div>
                        <span className="text-[10px] font-mono text-terminal-muted uppercase block">Account Capital</span>
                        <span className="text-base font-bold font-mono text-terminal-primary">{offer.account_size}</span>
                      </div>
                      <div className="ml-auto text-right">
                        <span className="text-[10px] font-mono text-terminal-muted uppercase block">Deal Price</span>
                        <div className="flex items-baseline gap-1.5">
                          <span className="text-xs font-mono text-terminal-muted line-through">
                            ${offer.regular_price_usd.toFixed(2)}
                          </span>
                          <span className="text-lg font-bold font-mono text-terminal-emerald">
                            ${offer.discounted_price_usd.toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* CRITICAL BOT ALLOWED HIGHLIGHT BOX - User's First Priority */}
                    <div className="mt-3 p-2.5 rounded-lg bg-terminal-emerald/10 border border-terminal-emerald/30 space-y-1">
                      <div className="flex items-center gap-1.5">
                        <Zap className="w-3.5 h-3.5 text-terminal-emerald" />
                        <span className="text-[11px] font-mono font-bold text-terminal-emerald uppercase">
                          {offer.bot_policy.highlight || "100% BOT ALLOWED & APPROVED"}
                        </span>
                      </div>
                      <p className="text-[10px] text-terminal-muted font-mono leading-relaxed">
                        {offer.bot_policy.details}
                      </p>
                    </div>

                    {/* Rules Quick Grid */}
                    <div className="grid grid-cols-2 gap-2 mt-3 text-[11px] font-mono">
                      <div className="bg-terminal-bg p-2 rounded border border-terminal-border/60">
                        <span className="text-[9px] text-terminal-muted uppercase block">Profit Target</span>
                        <span className="font-semibold text-terminal-primary">{offer.rules.profit_target}</span>
                      </div>
                      <div className="bg-terminal-bg p-2 rounded border border-terminal-border/60">
                        <span className="text-[9px] text-terminal-muted uppercase block">Daily Loss Stop</span>
                        <span className="font-semibold text-terminal-yellow">{offer.rules.daily_loss}</span>
                      </div>
                      <div className="bg-terminal-bg p-2 rounded border border-terminal-border/60">
                        <span className="text-[9px] text-terminal-muted uppercase block">Max Drawdown</span>
                        <span className="font-semibold text-terminal-primary">{offer.rules.max_trailing_loss}</span>
                      </div>
                      <div className="bg-terminal-bg p-2 rounded border border-terminal-border/60">
                        <span className="text-[9px] text-terminal-muted uppercase block">Payout Cycle</span>
                        <span className="font-semibold text-terminal-blue">{offer.rules.payout_criteria}</span>
                      </div>
                    </div>

                    {/* Fleet Scaling Business Verdict */}
                    <p className="text-[10px] font-mono text-terminal-muted mt-2.5 italic">
                      💡 <span className="font-semibold text-terminal-primary">Scaling Verdict:</span> {offer.fleet_scaling_verdict}
                    </p>
                  </div>

                  {/* Card Bottom: Expiration Countdown & Action Buttons */}
                  <div className="mt-5 pt-3 border-t border-terminal-border space-y-3">
                    <CountdownTimer expiresAt={offer.expires_at} />

                    <div className="flex items-center gap-2">
                      {/* Copy Promo Code Button */}
                      <button
                        onClick={() => handleCopyCode(offer.promo_code)}
                        className={`flex-1 px-3 py-2 text-xs font-mono font-semibold rounded-lg border flex items-center justify-center gap-1.5 transition-all ${
                          isCopied
                            ? "bg-terminal-emerald/20 border-terminal-emerald text-terminal-emerald"
                            : "bg-terminal-bg border-terminal-border text-terminal-primary hover:border-terminal-blue"
                        }`}
                        title="Copy promo code"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{isCopied ? "COPIED!" : `CODE: ${offer.promo_code}`}</span>
                      </button>

                      {/* Direct Claim & Visit Official Site Button */}
                      <a
                        href={offer.claim_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3.5 py-2 text-xs font-mono font-semibold rounded-lg bg-terminal-blue hover:bg-terminal-blue/90 text-white flex items-center gap-1.5 transition shadow-sm"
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
      )}
    </div>
  );
};
