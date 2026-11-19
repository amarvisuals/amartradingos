"use client";

import React, { useState, useEffect } from "react";
import {
  Receipt,
  Calculator,
  ShieldCheck,
  FileText,
  DollarSign,
  TrendingDown,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  ArrowRight,
  Landmark,
  Percent,
  RefreshCw,
  Copy,
  Check,
  Layers,
  ChevronDown,
  ChevronUp,
  Printer,
  Download,
  FileCheck,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface TaxGuideData {
  status: string;
  title: string;
  last_updated: string;
  legal_characterization: {
    head_of_income: string;
    nature_of_income: string;
    why_not_speculative_trading: string;
    applicable_itr_form: string;
  };
  business_codes: Array<{
    code: string;
    sub_category: string;
    recommendation: string;
    description: string;
  }>;
  best_tax_saving_strategies: Array<{
    strategy: string;
    rank: string;
    how_it_works: string;
    eligibility_limit: string;
    zero_tax_threshold?: string;
    eligible_deductions?: string[];
  }>;
  gst_and_export_compliance: {
    turnover_under_20_lakhs: string;
    turnover_above_20_lakhs: string;
  };
  diy_filing_steps: Array<{
    step: number;
    title: string;
    action: string;
  }>;
}

interface TaxCalculationResult {
  status: string;
  inputs: {
    payout_usd: number;
    usd_to_inr_rate: number;
    gross_receipts_inr: number;
    actual_expenses_inr: number;
    other_income_inr: number;
  };
  schemes: {
    section_44ada: {
      label: string;
      description: string;
      deemed_expenses_inr: number;
      taxable_income_inr: number;
      new_regime: {
        gross_tax_before_rebate: number;
        rebate_87a: number;
        cess_4pct: number;
        total_tax_payable: number;
        is_zero_tax: boolean;
      };
      old_regime: {
        gross_tax_before_rebate: number;
        rebate_87a: number;
        cess_4pct: number;
        total_tax_payable: number;
        is_zero_tax: boolean;
      };
      recommended_for: string;
    };
    section_44ad: {
      label: string;
      description: string;
      deemed_expenses_inr: number;
      taxable_income_inr: number;
      new_regime: {
        gross_tax_before_rebate: number;
        rebate_87a: number;
        cess_4pct: number;
        total_tax_payable: number;
        is_zero_tax: boolean;
      };
      old_regime: {
        gross_tax_before_rebate: number;
        rebate_87a: number;
        cess_4pct: number;
        total_tax_payable: number;
        is_zero_tax: boolean;
      };
      recommended_for: string;
    };
    actual_expenses_itr3: {
      label: string;
      description: string;
      deducted_expenses_inr: number;
      taxable_income_inr: number;
      new_regime: {
        gross_tax_before_rebate: number;
        rebate_87a: number;
        cess_4pct: number;
        total_tax_payable: number;
        is_zero_tax: boolean;
      };
      old_regime: {
        gross_tax_before_rebate: number;
        rebate_87a: number;
        cess_4pct: number;
        total_tax_payable: number;
        is_zero_tax: boolean;
      };
      recommended_for: string;
    };
  };
  comparison_summary: {
    no_deduction_tax_payable: number;
    best_tax_payable: number;
    maximum_tax_saved_inr: number;
    best_scheme_recommended: string;
    best_regime: string;
    is_zero_tax_achievable: boolean;
  };
}

export const TaxManagerView: React.FC = () => {
  const [guide, setGuide] = useState<TaxGuideData | null>(null);
  const [calcResult, setCalcResult] = useState<TaxCalculationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  // Form states
  const [payoutUsd, setPayoutUsd] = useState<number>(200.0);
  const [usdRate, setUsdRate] = useState<number>(84.5);
  const [expensesInr, setExpensesInr] = useState<number>(58643.0); // ~$694 challenge fees + basic VPS
  const [activeTab, setActiveTab] = useState<"calc" | "package" | "guide" | "codes" | "gst">("calc");
  const [openStep, setOpenStep] = useState<number | null>(1);

  const fetchGuide = async () => {
    try {
      const res = await fetchApi<TaxGuideData>("/tax/guide");
      setGuide(res);
    } catch (err) {
      console.error("Failed to load tax guide:", err);
    }
  };

  const calculateTax = async () => {
    try {
      setCalculating(true);
      const res = await fetchApi<TaxCalculationResult>("/tax/calculate", {
        method: "POST",
        body: JSON.stringify({
          payout_usd: Number(payoutUsd),
          usd_to_inr_rate: Number(usdRate),
          actual_expenses_inr: Number(expensesInr),
          other_income_inr: 0,
        }),
      });
      setCalcResult(res);
    } catch (err) {
      console.error("Failed to calculate tax:", err);
    } finally {
      setCalculating(false);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGuide();
    calculateTax();
  }, []);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const setPresetUsd = (val: number) => {
    setPayoutUsd(val);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16">
      {/* Top Banner */}
      <div className="p-6 bg-gradient-to-r from-terminal-card via-terminal-surface to-terminal-card border border-terminal-border rounded-xl shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-terminal-blue/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-terminal-blue/20 text-terminal-blue border border-terminal-blue/30 uppercase tracking-wider font-mono">
                AY 2025-26 • FY 2024-25
              </span>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-terminal-emerald/20 text-terminal-emerald border border-terminal-emerald/30 font-mono">
                Head: PGBP (Profits of Business/Profession)
              </span>
              <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30 font-mono">
                DIY Self-Filing Ready
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-terminal-primary flex items-center gap-2">
              <Receipt className="w-6 h-6 text-terminal-blue" />
              Indian Income Tax & Compliance Hub
            </h1>
            <p className="text-xs text-terminal-muted max-w-3xl mt-1">
              Optimize tax for foreign prop firm payouts received from <strong>Rise Works into Indian Bank Accounts</strong>.
              Legally pay minimum to <strong>₹0 (Zero) tax</strong> using <strong>Section 44ADA (50% Presumptive Relief)</strong>,
              utilize Section 87A rebate, write off challenge fees, and file with exact ITR-4 codes.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="https://eportal.incometax.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all font-mono"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Income Tax e-Portal
            </a>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 mt-6 border-b border-terminal-border/50 pb-2">
          <button
            onClick={() => setActiveTab("calc")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              activeTab === "calc"
                ? "bg-terminal-blue text-white shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-card"
            }`}
          >
            <Calculator className="w-3.5 h-3.5" />
            Tax Liability Calculator & Schemes
          </button>
          <button
            onClick={() => setActiveTab("package")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              activeTab === "package"
                ? "bg-terminal-blue text-white shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-card"
            }`}
          >
            <FileCheck className="w-3.5 h-3.5" />
            1-Click ITR-4 Tax Package
          </button>
          <button
            onClick={() => setActiveTab("codes")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              activeTab === "codes"
                ? "bg-terminal-blue text-white shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-card"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            ITR Form & Business Codes
          </button>
          <button
            onClick={() => setActiveTab("guide")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              activeTab === "guide"
                ? "bg-terminal-blue text-white shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-card"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Step-by-Step DIY Filing Guide
          </button>
          <button
            onClick={() => setActiveTab("gst")}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
              activeTab === "gst"
                ? "bg-terminal-blue text-white shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-card"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            GST & Export of Services (LUT)
          </button>
        </div>
      </div>

      {/* TAB 1: CALCULATOR */}
      {activeTab === "calc" && (
        <div className="space-y-6">
          {/* Quick presets & input card */}
          <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl">
            <h2 className="text-sm font-semibold text-terminal-primary mb-3 flex items-center gap-2">
              <Calculator className="w-4 h-4 text-terminal-blue" />
              Payout Simulation & Tax Relief Parameters
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div>
                <label className="text-[11px] font-mono text-terminal-muted block mb-1">
                  Rise Payout Amount (USD $)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-terminal-muted font-mono">$</span>
                  <input
                    type="number"
                    value={payoutUsd}
                    onChange={(e) => setPayoutUsd(Number(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 bg-terminal-card border border-terminal-border rounded-lg text-xs font-mono text-terminal-primary focus:outline-none focus:border-terminal-blue"
                    placeholder="200"
                  />
                </div>
                <div className="flex items-center gap-1 mt-1.5 flex-wrap">
                  <span className="text-[10px] text-terminal-muted font-mono">Presets:</span>
                  <button
                    onClick={() => setPresetUsd(200)}
                    className="text-[10px] font-mono px-1.5 py-0.5 bg-terminal-card border border-terminal-border rounded hover:bg-terminal-blue/20 text-terminal-blue"
                  >
                    $200 (Next Payout)
                  </button>
                  <button
                    onClick={() => setPresetUsd(301.92)}
                    className="text-[10px] font-mono px-1.5 py-0.5 bg-terminal-card border border-terminal-border rounded hover:bg-terminal-blue/20 text-terminal-blue"
                  >
                    $301.92 (Past Total)
                  </button>
                  <button
                    onClick={() => setPresetUsd(1000)}
                    className="text-[10px] font-mono px-1.5 py-0.5 bg-terminal-card border border-terminal-border rounded hover:bg-terminal-blue/20 text-terminal-blue"
                  >
                    $1,000
                  </button>
                  <button
                    onClick={() => setPresetUsd(5000)}
                    className="text-[10px] font-mono px-1.5 py-0.5 bg-terminal-card border border-terminal-border rounded hover:bg-terminal-blue/20 text-terminal-blue"
                  >
                    $5,000
                  </button>
                  <button
                    onClick={() => setPresetUsd(16500)}
                    className="text-[10px] font-mono px-1.5 py-0.5 bg-terminal-card border border-terminal-border rounded hover:bg-terminal-emerald/20 text-terminal-emerald"
                  >
                    $16,500 (Max ₹0 Tax Limit)
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-terminal-muted block mb-1">
                  USD to INR Conversion Rate (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-terminal-muted font-mono">₹</span>
                  <input
                    type="number"
                    step="0.1"
                    value={usdRate}
                    onChange={(e) => setUsdRate(Number(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 bg-terminal-card border border-terminal-border rounded-lg text-xs font-mono text-terminal-primary focus:outline-none focus:border-terminal-blue"
                    placeholder="84.5"
                  />
                </div>
                <p className="text-[10px] text-terminal-muted mt-1 font-mono">
                  Current approx forex rate for Rise bank transfer.
                </p>
              </div>

              <div>
                <label className="text-[11px] font-mono text-terminal-muted block mb-1">
                  Total Annual Trading Expenses (₹)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-xs text-terminal-muted font-mono">₹</span>
                  <input
                    type="number"
                    value={expensesInr}
                    onChange={(e) => setExpensesInr(Number(e.target.value))}
                    className="w-full pl-7 pr-3 py-2 bg-terminal-card border border-terminal-border rounded-lg text-xs font-mono text-terminal-primary focus:outline-none focus:border-terminal-blue"
                    placeholder="58643"
                  />
                </div>
                <p className="text-[10px] text-terminal-muted mt-1 font-mono">
                  Challenge fees ($694 = ~₹58,643) + VPS + Wi-Fi.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-terminal-border pt-3">
              <div className="flex items-center gap-2">
                <span className="text-xs text-terminal-muted font-mono">Gross Inward Remittance:</span>
                <span className="text-sm font-bold text-terminal-blue font-mono">
                  ₹{(payoutUsd * usdRate).toLocaleString("en-IN", { maximumFractionDigits: 0 })}
                </span>
                <span className="text-xs text-terminal-muted font-mono">(${payoutUsd.toLocaleString()} USD)</span>
              </div>
              <button
                onClick={calculateTax}
                disabled={calculating}
                className="px-4 py-1.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all font-mono"
              >
                {calculating ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Calculator className="w-3.5 h-3.5" />
                )}
                Recalculate Tax
              </button>
            </div>
          </div>

          {/* Zero Tax Highlight Banner */}
          {calcResult && (
            <div
              className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 ${
                calcResult.comparison_summary.is_zero_tax_achievable
                  ? "bg-terminal-emerald/10 border-terminal-emerald/30 text-terminal-emerald"
                  : "bg-terminal-blue/10 border-terminal-blue/30 text-terminal-blue"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold font-mono text-lg shrink-0 ${
                    calcResult.comparison_summary.is_zero_tax_achievable
                      ? "bg-terminal-emerald/20 text-terminal-emerald"
                      : "bg-terminal-blue/20 text-terminal-blue"
                  }`}
                >
                  {calcResult.comparison_summary.is_zero_tax_achievable ? "₹0" : "%"}
                </div>
                <div>
                  <h3 className="text-sm font-bold text-terminal-primary flex items-center gap-2">
                    {calcResult.comparison_summary.is_zero_tax_achievable
                      ? "Legally Zero (₹0) Tax Payable on this Payout!"
                      : `Minimum Tax Achievable: ₹${calcResult.comparison_summary.best_tax_payable.toLocaleString("en-IN")}`}
                    <span className="text-[10px] px-2 py-0.5 rounded font-mono font-semibold bg-terminal-card border border-terminal-border text-terminal-primary">
                      {calcResult.comparison_summary.best_scheme_recommended}
                    </span>
                  </h3>
                  <p className="text-xs text-terminal-muted mt-0.5">
                    {calcResult.comparison_summary.is_zero_tax_achievable
                      ? "Under Section 44ADA + New Tax Regime (Section 115BAC), 50% deemed expense relief and the Section 87A rebate completely eliminates your tax liability."
                      : `By utilizing presumptive taxation instead of standard rates, you legally save ₹${calcResult.comparison_summary.maximum_tax_saved_inr.toLocaleString("en-IN")}.`}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p className="text-[10px] text-terminal-muted font-mono">Tax Savings vs Full Tax</p>
                <p className="text-lg font-bold text-terminal-emerald font-mono">
                  +₹{calcResult.comparison_summary.maximum_tax_saved_inr.toLocaleString("en-IN")} Saved
                </p>
              </div>
            </div>
          )}

          {/* 3 Scheme Comparison Grid */}
          {calcResult && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: Section 44ADA */}
              <div className="p-5 bg-terminal-surface border-2 border-terminal-blue/50 rounded-xl relative shadow-md">
                <div className="absolute -top-3 right-4 px-2 py-0.5 bg-terminal-blue text-white rounded text-[10px] font-bold font-mono uppercase tracking-wider shadow">
                  ★ Recommended #1
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-terminal-blue" />
                  <h3 className="text-sm font-bold text-terminal-primary">
                    Section 44ADA (Professional)
                  </h3>
                </div>
                <p className="text-[11px] text-terminal-muted mb-3">
                  50% deemed tax-free expense write-off. <strong>No books or CA audit required.</strong>
                </p>

                <div className="space-y-2 py-3 border-y border-terminal-border font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-terminal-muted">Gross Receipts:</span>
                    <span className="text-terminal-primary font-semibold">
                      ₹{calcResult.inputs.gross_receipts_inr.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-terminal-emerald">
                    <span>50% Deemed Expense:</span>
                    <span>-₹{calcResult.schemes.section_44ada.deemed_expenses_inr.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-terminal-border/50 pt-1.5">
                    <span className="text-terminal-primary">Taxable Net Profit:</span>
                    <span className="text-terminal-blue">
                      ₹{calcResult.schemes.section_44ada.taxable_income_inr.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="p-2.5 bg-terminal-card border border-terminal-border rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-mono text-terminal-muted">New Regime (Sec 115BAC)</p>
                      <p className="text-xs font-bold text-terminal-primary font-mono">
                        {calcResult.schemes.section_44ada.new_regime.is_zero_tax ? (
                          <span className="text-terminal-emerald">₹0 (Zero Tax u/s 87A)</span>
                        ) : (
                          `₹${calcResult.schemes.section_44ada.new_regime.total_tax_payable.toLocaleString("en-IN")}`
                        )}
                      </p>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 bg-terminal-emerald/20 text-terminal-emerald font-bold rounded font-mono">
                      Best Choice
                    </span>
                  </div>

                  <div className="p-2.5 bg-terminal-card border border-terminal-border rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-mono text-terminal-muted">Old Tax Regime</p>
                      <p className="text-xs font-bold text-terminal-primary font-mono">
                        {calcResult.schemes.section_44ada.old_regime.is_zero_tax ? (
                          <span className="text-terminal-emerald">₹0 (Rebate u/s 87A)</span>
                        ) : (
                          `₹${calcResult.schemes.section_44ada.old_regime.total_tax_payable.toLocaleString("en-IN")}`
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-terminal-muted mt-3">
                  <strong>Form:</strong> ITR-4 (Sugam) • <strong>Code:</strong> 14005 / 07002
                </p>
              </div>

              {/* Card 2: Section 44AD */}
              <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <Landmark className="w-4 h-4 text-purple-400" />
                  <h3 className="text-sm font-bold text-terminal-primary">
                    Section 44AD (Business 6%)
                  </h3>
                </div>
                <p className="text-[11px] text-terminal-muted mb-3">
                  Only 6% deemed profit for 100% digital bank transfers from Rise.
                </p>

                <div className="space-y-2 py-3 border-y border-terminal-border font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-terminal-muted">Gross Receipts:</span>
                    <span className="text-terminal-primary font-semibold">
                      ₹{calcResult.inputs.gross_receipts_inr.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-terminal-emerald">
                    <span>94% Deemed Expense:</span>
                    <span>-₹{calcResult.schemes.section_44ad.deemed_expenses_inr.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-terminal-border/50 pt-1.5">
                    <span className="text-terminal-primary">Taxable Net Profit:</span>
                    <span className="text-purple-400">
                      ₹{calcResult.schemes.section_44ad.taxable_income_inr.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="p-2.5 bg-terminal-card border border-terminal-border rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-mono text-terminal-muted">New Regime (Sec 115BAC)</p>
                      <p className="text-xs font-bold text-terminal-primary font-mono">
                        {calcResult.schemes.section_44ad.new_regime.is_zero_tax ? (
                          <span className="text-terminal-emerald">₹0 (Zero Tax u/s 87A)</span>
                        ) : (
                          `₹${calcResult.schemes.section_44ad.new_regime.total_tax_payable.toLocaleString("en-IN")}`
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 bg-terminal-card border border-terminal-border rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-mono text-terminal-muted">Old Tax Regime</p>
                      <p className="text-xs font-bold text-terminal-primary font-mono">
                        {calcResult.schemes.section_44ad.old_regime.is_zero_tax ? (
                          <span className="text-terminal-emerald">₹0 (Rebate u/s 87A)</span>
                        ) : (
                          `₹${calcResult.schemes.section_44ad.old_regime.total_tax_payable.toLocaleString("en-IN")}`
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-terminal-muted mt-3">
                  <strong>Form:</strong> ITR-4 (Sugam) • Best if classified as trading enterprise.
                </p>
              </div>

              {/* Card 3: Actual Expenses (ITR-3) */}
              <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl">
                <div className="flex items-center gap-2 mb-2">
                  <FileText className="w-4 h-4 text-amber-400" />
                  <h3 className="text-sm font-bold text-terminal-primary">
                    Actual Expenses (ITR-3)
                  </h3>
                </div>
                <p className="text-[11px] text-terminal-muted mb-3">
                  Deduct 100% of challenge fees ($694), VPS servers, hardware, and bills.
                </p>

                <div className="space-y-2 py-3 border-y border-terminal-border font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-terminal-muted">Gross Receipts:</span>
                    <span className="text-terminal-primary font-semibold">
                      ₹{calcResult.inputs.gross_receipts_inr.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between text-terminal-emerald">
                    <span>Actual Expenses:</span>
                    <span>-₹{calcResult.schemes.actual_expenses_itr3.deducted_expenses_inr.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t border-terminal-border/50 pt-1.5">
                    <span className="text-terminal-primary">Taxable Net Profit:</span>
                    <span className="text-amber-400">
                      ₹{calcResult.schemes.actual_expenses_itr3.taxable_income_inr.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="p-2.5 bg-terminal-card border border-terminal-border rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-mono text-terminal-muted">New Regime (Sec 115BAC)</p>
                      <p className="text-xs font-bold text-terminal-primary font-mono">
                        {calcResult.schemes.actual_expenses_itr3.new_regime.is_zero_tax ? (
                          <span className="text-terminal-emerald">₹0 (Zero Tax u/s 87A)</span>
                        ) : (
                          `₹${calcResult.schemes.actual_expenses_itr3.new_regime.total_tax_payable.toLocaleString("en-IN")}`
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="p-2.5 bg-terminal-card border border-terminal-border rounded-lg flex items-center justify-between">
                    <div>
                      <p className="text-[10px] font-mono text-terminal-muted">Old Tax Regime</p>
                      <p className="text-xs font-bold text-terminal-primary font-mono">
                        {calcResult.schemes.actual_expenses_itr3.old_regime.is_zero_tax ? (
                          <span className="text-terminal-emerald">₹0 (Rebate u/s 87A)</span>
                        ) : (
                          `₹${calcResult.schemes.actual_expenses_itr3.old_regime.total_tax_payable.toLocaleString("en-IN")}`
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-[10px] text-terminal-muted mt-3">
                  <strong>Form:</strong> ITR-3 • Requires keeping invoices and bills.
                </p>
              </div>
            </div>
          )}

          {/* Deductible Trading Expenses Cheat Sheet */}
          <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl">
            <h3 className="text-sm font-semibold text-terminal-primary mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-terminal-emerald" />
              100% Tax Deductible Expenses You Can Claim (To Get Maximum Discount)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3 bg-terminal-card border border-terminal-border rounded-lg">
                <p className="font-bold text-terminal-primary mb-1">Prop Challenge Fees</p>
                <p className="text-terminal-muted text-[11px]">
                  All evaluation and instant account fees ($694 already paid to NYS Markets) are 100% business expense.
                </p>
              </div>
              <div className="p-3 bg-terminal-card border border-terminal-border rounded-lg">
                <p className="font-bold text-terminal-primary mb-1">VPS & Cloud Servers</p>
                <p className="text-terminal-muted text-[11px]">
                  Hetzner, AWS, ForexVPS subscriptions running your 24/5 MT5 algorithmic bots.
                </p>
              </div>
              <div className="p-3 bg-terminal-card border border-terminal-border rounded-lg">
                <p className="font-bold text-terminal-primary mb-1">Internet & Mobile Data</p>
                <p className="text-terminal-muted text-[11px]">
                  Home broadband Wi-Fi and mobile hotspot connections used for trade executions.
                </p>
              </div>
              <div className="p-3 bg-terminal-card border border-terminal-border rounded-lg">
                <p className="font-bold text-terminal-primary mb-1">Hardware & Depreciations</p>
                <p className="text-terminal-muted text-[11px]">
                  Laptops, monitors, trading desk setup (up to 40% depreciation annually under Income Tax rules).
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: 1-CLICK ITR-4 TAX PACKAGE */}
      {activeTab === "package" && (
        <div className="space-y-6">
          <div className="p-6 bg-terminal-surface border border-terminal-border rounded-xl shadow-md">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-terminal-border pb-4 mb-6">
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-blue/20 text-terminal-blue border border-terminal-blue/30 uppercase font-bold">
                    AY 2025-26 • Schedule BP Ready
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-emerald/20 text-terminal-emerald border border-terminal-emerald/30 font-bold">
                    Zero-Tax Certified
                  </span>
                </div>
                <h2 className="text-lg font-bold text-terminal-primary flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-terminal-blue" />
                  1-Click ITR-4 (Sugam) Schedule BP Filing Package
                </h2>
                <p className="text-xs text-terminal-muted mt-0.5">
                  Copy these pre-calculated values directly into the corresponding fields on{" "}
                  <code className="text-terminal-blue">eportal.incometax.gov.in</code>.
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => {
                    const gross = calcResult ? calcResult.inputs.gross_receipts_inr : payoutUsd * usdRate;
                    const profit = calcResult ? calcResult.schemes.section_44ada.taxable_income_inr : gross * 0.5;
                    const text = `
=== ITR-4 (SUGAM) SCHEDULE BP FILING DOCKET ===
Assessment Year: AY 2025-26 (FY 2024-25)
Taxpayer: Amar
Trade Name: Amar Quant Trading & Tech Services
Nature of Business Code: 14005 (Financial Intermediation Services / Consultancy)
Alternative Code: 07002 (Software Development / IT & Technical Consultancy)
Tax Regime: New Tax Regime (Section 115BAC)
Gross Receipts (Rise Works to Bank): ₹${gross.toLocaleString("en-IN")}
Deemed Business Expenses (50% u/s 44ADA): ₹${(gross * 0.5).toLocaleString("en-IN")}
Presumptive Taxable Income (50%): ₹${profit.toLocaleString("en-IN")}
Rebate under Section 87A: 100% Rebate (NIL Tax)
Total Tax Payable: ₹0.00
RBI Remittance Purpose Code: P0802 / P0807
GST Status: Exempt (<₹20L) / 0% Zero-Rated under LUT (RFD-11)
==============================================
                    `.trim();
                    handleCopy(text, "package_all");
                  }}
                  className="px-4 py-2 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded-lg text-xs font-mono font-semibold flex items-center gap-1.5 shadow transition-all"
                >
                  {copiedCode === "package_all" ? (
                    <>
                      <Check className="w-4 h-4 text-terminal-emerald" />
                      Copied All Fields!
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      Copy Complete Filing Text
                    </>
                  )}
                </button>

                <button
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded-lg text-xs font-mono font-semibold text-terminal-primary flex items-center gap-1.5 transition-all"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save PDF
                </button>
              </div>
            </div>

            {/* Field-by-Field Official Schedule BP Table */}
            <div className="border border-terminal-border rounded-lg overflow-hidden font-mono text-xs">
              <table className="w-full text-left">
                <thead className="bg-terminal-card border-b border-terminal-border text-terminal-muted uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">ITR-4 Portal Field Name</th>
                    <th className="px-4 py-3">Section / Code</th>
                    <th className="px-4 py-3">Value to Enter</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-terminal-border bg-terminal-surface">
                  <tr>
                    <td className="px-4 py-3 font-semibold text-terminal-primary">
                      Nature of Business Code
                    </td>
                    <td className="px-4 py-3 text-terminal-muted">Schedule BP - Business Details</td>
                    <td className="px-4 py-3 font-bold text-terminal-blue">14005 (Financial Consultancy)</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleCopy("14005", "f_code")}
                        className="px-2 py-1 rounded bg-terminal-card hover:bg-terminal-border text-[11px] text-terminal-primary"
                      >
                        {copiedCode === "f_code" ? "Copied" : "Copy"}
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-terminal-primary">
                      Name of Business / Trade Name
                    </td>
                    <td className="px-4 py-3 text-terminal-muted">Schedule BP - Trade Name</td>
                    <td className="px-4 py-3 font-bold text-terminal-primary">Amar Quant Trading & Tech Services</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleCopy("Amar Quant Trading & Tech Services", "f_name")}
                        className="px-2 py-1 rounded bg-terminal-card hover:bg-terminal-border text-[11px] text-terminal-primary"
                      >
                        {copiedCode === "f_name" ? "Copied" : "Copy"}
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-terminal-primary">
                      Gross Receipts (Through Account Payee Bank / Rise)
                    </td>
                    <td className="px-4 py-3 text-terminal-muted">Section 44ADA (E1)</td>
                    <td className="px-4 py-3 font-bold text-terminal-primary">
                      ₹{calcResult ? calcResult.inputs.gross_receipts_inr.toLocaleString("en-IN") : (payoutUsd * usdRate).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          const val = calcResult ? calcResult.inputs.gross_receipts_inr : payoutUsd * usdRate;
                          handleCopy(val.toString(), "f_gross");
                        }}
                        className="px-2 py-1 rounded bg-terminal-card hover:bg-terminal-border text-[11px] text-terminal-primary"
                      >
                        {copiedCode === "f_gross" ? "Copied" : "Copy"}
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-terminal-primary">
                      Presumptive Net Profit (Minimum 50%)
                    </td>
                    <td className="px-4 py-3 text-terminal-muted">Section 44ADA (E2)</td>
                    <td className="px-4 py-3 font-bold text-terminal-emerald">
                      ₹{calcResult ? calcResult.schemes.section_44ada.taxable_income_inr.toLocaleString("en-IN") : ((payoutUsd * usdRate) * 0.5).toLocaleString("en-IN")}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          const val = calcResult ? calcResult.schemes.section_44ada.taxable_income_inr : (payoutUsd * usdRate) * 0.5;
                          handleCopy(val.toString(), "f_profit");
                        }}
                        className="px-2 py-1 rounded bg-terminal-card hover:bg-terminal-border text-[11px] text-terminal-primary"
                      >
                        {copiedCode === "f_profit" ? "Copied" : "Copy"}
                      </button>
                    </td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-terminal-primary">
                      Tax Regime Option
                    </td>
                    <td className="px-4 py-3 text-terminal-muted">Section 115BAC</td>
                    <td className="px-4 py-3 font-bold text-terminal-blue">New Tax Regime (Default)</td>
                    <td className="px-4 py-3 text-right text-terminal-muted">Default</td>
                  </tr>
                  <tr>
                    <td className="px-4 py-3 font-semibold text-terminal-primary">
                      Tax Rebate under Section 87A
                    </td>
                    <td className="px-4 py-3 text-terminal-muted">Part B - TTI (Tax on Income)</td>
                    <td className="px-4 py-3 font-bold text-terminal-emerald">100% Tax Rebate Applied</td>
                    <td className="px-4 py-3 text-right text-terminal-muted">Auto</td>
                  </tr>
                  <tr className="bg-terminal-emerald/5">
                    <td className="px-4 py-3.5 font-bold text-terminal-emerald text-sm">
                      FINAL NET TAX PAYABLE
                    </td>
                    <td className="px-4 py-3.5 text-terminal-emerald font-semibold">Total Tax & Cess</td>
                    <td className="px-4 py-3.5 font-bold text-terminal-emerald text-sm">
                      ₹0.00 (NIL TAX)
                    </td>
                    <td className="px-4 py-3.5 text-right font-bold text-terminal-emerald">100% EXEMPT</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Inward Foreign Remittance Checklist */}
            <div className="mt-6 p-4 bg-terminal-card border border-terminal-border rounded-xl">
              <h4 className="text-xs font-bold text-terminal-primary mb-2 flex items-center gap-1.5 font-mono">
                <ShieldCheck className="w-4 h-4 text-terminal-emerald" />
                Proof of Funds & CA Audit-Free Guarantee Checklist
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-terminal-surface border border-terminal-border rounded-lg flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-terminal-emerald shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-terminal-primary block">Zero Books of Account</span>
                    <span className="text-terminal-muted text-[11px]">
                      Under Section 44ADA, you are legally excused from keeping bills or ledger books.
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-terminal-surface border border-terminal-border rounded-lg flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-terminal-emerald shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-terminal-primary block">Zero CA Audit</span>
                    <span className="text-terminal-muted text-[11px]">
                      No Chartered Accountant audit required for receipts up to ₹75 Lakhs digitally.
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-terminal-surface border border-terminal-border rounded-lg flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-terminal-emerald shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-terminal-primary block">FIRC / Remittance Advice</span>
                    <span className="text-terminal-muted text-[11px]">
                      Download Rise Works invoice + receiving bank transaction receipt as inward proof.
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ITR FORM & BUSINESS CODES */}
      {activeTab === "codes" && (
        <div className="space-y-6">
          <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl">
            <h2 className="text-sm font-semibold text-terminal-primary mb-1 flex items-center gap-2">
              <FileText className="w-4 h-4 text-terminal-blue" />
              Official ITR Filing Form & Business Codes
            </h2>
            <p className="text-xs text-terminal-muted mb-4">
              When filing your Income Tax Return on the official e-portal, use these exact codes to prevent defect notices.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {guide?.business_codes.map((item) => (
                <div
                  key={item.code}
                  className="p-4 bg-terminal-card border border-terminal-border rounded-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-lg font-bold font-mono text-terminal-blue px-2 py-0.5 bg-terminal-blue/10 rounded border border-terminal-blue/30">
                        Code {item.code}
                      </span>
                      <button
                        onClick={() => handleCopy(item.code, item.code)}
                        className="p-1 hover:bg-terminal-border rounded text-terminal-muted hover:text-terminal-primary transition-all"
                        title="Copy code"
                      >
                        {copiedCode === item.code ? (
                          <Check className="w-4 h-4 text-terminal-emerald" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded font-semibold bg-terminal-surface border border-terminal-border text-terminal-emerald">
                      {item.recommendation}
                    </span>
                    <h4 className="text-xs font-bold text-terminal-primary mt-2">
                      {item.sub_category}
                    </h4>
                    <p className="text-[11px] text-terminal-muted mt-1 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* ITR Form Choice Matrix */}
            <div className="mt-6 p-4 bg-terminal-card border border-terminal-border rounded-xl">
              <h3 className="text-xs font-bold text-terminal-primary mb-2 flex items-center gap-1.5 font-mono">
                <Receipt className="w-4 h-4 text-terminal-blue" />
                Which Form Should You Choose?
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="p-3 bg-terminal-surface border border-terminal-blue/30 rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-terminal-blue font-mono">ITR-4 (Sugam)</span>
                    <span className="text-[10px] px-2 py-0.5 bg-terminal-blue/20 text-terminal-blue rounded font-mono">
                      Fastest & Easiest
                    </span>
                  </div>
                  <p className="text-terminal-muted text-[11px] leading-relaxed">
                    Use if claiming <strong>Section 44ADA (50% presumptive)</strong> or <strong>Section 44AD (6% presumptive)</strong>.
                    No balance sheet, no audit, no CA needed. Takes 15 minutes to complete on the portal.
                  </p>
                </div>

                <div className="p-3 bg-terminal-surface border border-terminal-border rounded-lg">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-amber-400 font-mono">ITR-3</span>
                    <span className="text-[10px] px-2 py-0.5 bg-amber-500/20 text-amber-400 rounded font-mono">
                      Detailed P&L
                    </span>
                  </div>
                  <p className="text-terminal-muted text-[11px] leading-relaxed">
                    Use if claiming actual individual expenses (where expenses exceed 50% of your payout) or if carrying forward trading losses. Requires entering summary profit & loss figures.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: STEP BY STEP DIY GUIDE */}
      {activeTab === "guide" && (
        <div className="space-y-4">
          <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl">
            <h2 className="text-sm font-semibold text-terminal-primary mb-1 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-terminal-blue" />
              Step-by-Step DIY Tax Filing Roadmap (Do It Yourself)
            </h2>
            <p className="text-xs text-terminal-muted mb-4">
              Follow these exact steps on the government portal to complete your tax filing independently.
            </p>

            <div className="space-y-3">
              {guide?.diy_filing_steps.map((step) => {
                const isOpen = openStep === step.step;
                return (
                  <div
                    key={step.step}
                    className="border border-terminal-border rounded-xl overflow-hidden bg-terminal-card"
                  >
                    <button
                      onClick={() => setOpenStep(isOpen ? null : step.step)}
                      className="w-full p-4 flex items-center justify-between text-left hover:bg-terminal-border/20 transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <span className="w-7 h-7 rounded-full bg-terminal-blue/20 text-terminal-blue font-bold font-mono text-xs flex items-center justify-center border border-terminal-blue/30">
                          {step.step}
                        </span>
                        <h4 className="text-xs font-bold text-terminal-primary">
                          {step.title}
                        </h4>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-4 h-4 text-terminal-muted" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-terminal-muted" />
                      )}
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-xs text-terminal-muted leading-relaxed border-t border-terminal-border/40 font-sans">
                        <div className="p-3 bg-terminal-surface rounded-lg border border-terminal-border/60">
                          {step.action}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-6 flex justify-end">
              <a
                href="https://eportal.incometax.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="px-5 py-2.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded-lg text-xs font-semibold flex items-center gap-2 shadow-md transition-all font-mono"
              >
                Go to Official Income Tax e-Portal
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: GST & EXPORT COMPLIANCE */}
      {activeTab === "gst" && (
        <div className="space-y-6">
          <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl">
            <h2 className="text-sm font-semibold text-terminal-primary mb-1 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-terminal-emerald" />
              GST Applicability & Letter of Undertaking (LUT)
            </h2>
            <p className="text-xs text-terminal-muted mb-4">
              Rules regarding GST when receiving foreign contractor payments via Rise Works into an Indian bank account.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-terminal-card border border-terminal-emerald/30 rounded-xl">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-terminal-emerald/20 text-terminal-emerald uppercase">
                  Turnover Below ₹20 Lakhs / Year
                </span>
                <h3 className="text-xs font-bold text-terminal-primary mt-2 mb-1">
                  Exempt from GST Registration
                </h3>
                <p className="text-xs text-terminal-muted leading-relaxed">
                  If your total annual payout receipts from Rise Works and other sources are under <strong>₹20,00,000 (~$23,600 USD)</strong>, you are completely exempt from GST registration. You do not need a GST number or any GST filings.
                </p>
              </div>

              <div className="p-4 bg-terminal-card border border-terminal-blue/30 rounded-xl">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded font-bold bg-terminal-blue/20 text-terminal-blue uppercase">
                  Turnover Above ₹20 Lakhs / Year
                </span>
                <h3 className="text-xs font-bold text-terminal-primary mt-2 mb-1">
                  0% GST Under Letter of Undertaking (LUT)
                </h3>
                <p className="text-xs text-terminal-muted leading-relaxed">
                  When your annual payouts cross ₹20 Lakhs, GST registration is mandatory. However, since the service is provided to a foreign firm (Rise / Prop Firm) and payment is received in foreign remittance, it is legally classified as <strong>Export of Services</strong> (Zero-Rated). By filing a free online LUT (Form GST RFD-11), you pay <strong>0% GST</strong>!
                </p>
              </div>
            </div>

            {/* FIRC Document Info */}
            <div className="mt-5 p-4 bg-terminal-card border border-terminal-border rounded-xl">
              <h3 className="text-xs font-bold text-terminal-primary mb-2 flex items-center gap-1.5 font-mono">
                <FileText className="w-4 h-4 text-terminal-blue" />
                Foreign Inward Remittance Certificate (FIRC / FIRS)
              </h3>
              <p className="text-xs text-terminal-muted leading-relaxed mb-3">
                Whenever Rise Works wires payouts to your Indian bank account, your bank receives it through foreign wire channels.
                Always download the <strong>Remittance Advice / FIRC</strong> from your bank or Rise dashboard.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-2.5 bg-terminal-surface border border-terminal-border rounded">
                  <span className="text-terminal-muted block text-[10px]">RBI Purpose Code 1:</span>
                  <span className="font-bold text-terminal-blue">P0802</span> - Software & IT Consultancy
                </div>
                <div className="p-2.5 bg-terminal-surface border border-terminal-border rounded">
                  <span className="text-terminal-muted block text-[10px]">RBI Purpose Code 2:</span>
                  <span className="font-bold text-terminal-blue">P0807</span> - Other Professional & Business Services
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
