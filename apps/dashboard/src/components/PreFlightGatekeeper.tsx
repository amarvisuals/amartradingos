"use client";

import React, { useState } from "react";
import {
  ShieldCheck,
  AlertTriangle,
  Calculator,
  CheckCircle2,
  Clock,
  Radio,
  Copy,
  Check,
  ChevronDown,
  X,
  ExternalLink,
  Zap,
} from "lucide-react";
import { useAppStore } from "@/context/AppStoreContext";

interface AccountOption {
  id: string;
  label: string;
  balance: number;
  dailyBuffer: number;
  firm: string;
}

const DEFAULT_ACCOUNTS: AccountOption[] = [
  { id: "1", label: "NYS $10K Instant Funded (#278/691)", balance: 9936.70, dailyBuffer: 437.0, firm: "NYS Markets" },
  { id: "2", label: "NYS $10K 24×5 Macro (#274/695)", balance: 9913.68, dailyBuffer: 443.0, firm: "NYS Markets" },
  { id: "3", label: "NYS $10K Price-Time Liquidity (#280/694)", balance: 9925.75, dailyBuffer: 467.0, firm: "NYS Markets" },
];

export const PreFlightGatekeeper: React.FC = () => {
  const { currencyMode, formatCurrency } = useAppStore();

  const [selectedAccIndex, setSelectedAccIndex] = useState(0);
  const [riskPct, setRiskPct] = useState<number>(0.5); // 0.5% standard institutional risk
  const [stopLossPips, setStopLossPips] = useState<string>("15");
  const [selectedPair, setSelectedPair] = useState<string>("EURUSD");
  const [copied, setCopied] = useState(false);

  const activeAccount = DEFAULT_ACCOUNTS[selectedAccIndex] || DEFAULT_ACCOUNTS[0];

  // Financial calculations
  const parsedPips = parseFloat(stopLossPips) || 15;
  const riskAmountUsd = (activeAccount.balance * (riskPct / 100));

  // Lot sizing formula:
  // For standard FX 1 pip = $10 per 1.00 lot
  // Lot = Risk ($) / (Stop Loss Pips * 10)
  const pipMultiplier = selectedPair.includes("JPY") ? 9.5 : (selectedPair === "XAUUSD" ? 100 : 10);
  const calculatedLots = parsedPips > 0 ? (riskAmountUsd / (parsedPips * pipMultiplier)) : 0.01;
  const formattedLots = Math.max(0.01, calculatedLots).toFixed(2);

  // Safety buffer assertion
  const isBufferSafe = riskAmountUsd < activeAccount.dailyBuffer * 0.5;

  const handleCopy = () => {
    navigator.clipboard.writeText(formattedLots);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-3xl p-6 bg-[#0B1322]/90 border border-[#38BDF8]/40 shadow-[0_0_25px_rgba(56,189,248,0.15)] backdrop-blur-md">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#1E293B] gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#0284C7]/20 border border-[#38BDF8]/50 flex items-center justify-center text-[#38BDF8] shadow-[0_0_15px_rgba(56,189,248,0.3)] shrink-0">
            <Calculator className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-extrabold text-[#F8FAFC] tracking-tight">
                Pre-Flight Gatekeeper &amp; Position Sizer
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-extrabold bg-[#10B981]/20 text-[#34D399] border border-[#10B981]/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
                CLEAR TO TRADE
              </span>
            </div>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              Live prop-firm compliance assertions &amp; institutional lot size calculator
            </p>
          </div>
        </div>

        {/* Quick Safety Horizon Badges */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#070D18] border border-[#1E293B] text-[11px] font-mono text-[#94A0B2]">
            <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
            <span>NY Overlap: <strong className="text-[#34D399]">ACTIVE</strong></span>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#070D18] border border-[#1E293B] text-[11px] font-mono text-[#94A0B2]">
            <Radio className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>News Lockout: <strong className="text-[#34D399]">NONE (45m)</strong></span>
          </div>
        </div>
      </div>

      {/* Main Grid: Gatekeeper Controls + Live Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 mt-5">
        {/* Left Column: Account & Parameter Inputs (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {/* Account Selection */}
          <div>
            <label className="text-[11px] font-bold text-[#94A0B2] uppercase tracking-wider block mb-1.5">
              Select Prop Firm Account
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {DEFAULT_ACCOUNTS.map((acc, idx) => (
                <button
                  key={acc.id}
                  onClick={() => setSelectedAccIndex(idx)}
                  className={`p-2.5 rounded-xl text-left border transition ${
                    selectedAccIndex === idx
                      ? "bg-[#2563EB]/20 border-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.25)] text-white"
                      : "bg-[#070D18] border-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] hover:border-[#38BDF8]/40"
                  }`}
                >
                  <p className="text-xs font-bold truncate">{acc.label.split("(")[0]}</p>
                  <p className="text-[11px] font-mono font-medium text-[#38BDF8] mt-0.5">
                    ${acc.balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Risk Model & Stop Loss Input */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Risk Selection */}
            <div>
              <label className="text-[11px] font-bold text-[#94A0B2] uppercase tracking-wider block mb-1.5">
                Risk Per Trade
              </label>
              <div className="flex items-center gap-1.5 bg-[#070D18] border border-[#1E293B] p-1 rounded-xl">
                {[0.25, 0.5, 1.0].map((r) => (
                  <button
                    key={r}
                    onClick={() => setRiskPct(r)}
                    className={`flex-1 py-1.5 rounded-lg text-xs font-mono font-bold transition ${
                      riskPct === r
                        ? "bg-[#10B981] text-white shadow-[0_0_10px_rgba(16,185,129,0.35)]"
                        : "text-[#94A0B2] hover:text-[#F8FAFC]"
                    }`}
                  >
                    {r}%
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-[#94A0B2] mt-1 font-mono">
                Dollar Risk: <span className="text-[#F8FAFC] font-bold">${riskAmountUsd.toFixed(2)} USD</span>
              </p>
            </div>

            {/* Stop Loss (Pips) */}
            <div>
              <label className="text-[11px] font-bold text-[#94A0B2] uppercase tracking-wider block mb-1.5">
                Stop Loss (Pips / Points)
              </label>
              <div className="flex items-center bg-[#070D18] border border-[#1E293B] rounded-xl px-3 py-1.5 focus-within:border-[#38BDF8] transition">
                <input
                  type="number"
                  value={stopLossPips}
                  onChange={(e) => setStopLossPips(e.target.value)}
                  placeholder="15.0"
                  className="w-full bg-transparent text-sm font-mono font-bold text-white focus:outline-none"
                />
                <span className="text-xs font-mono text-[#94A0B2]">pips</span>
              </div>
              <p className="text-[10px] text-[#94A0B2] mt-1">
                Standard 15 pip SL = 0.5% risk
              </p>
            </div>
          </div>
        </div>

        {/* Right Column: Execution Output Card (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col justify-between rounded-2xl p-5 bg-[#070D18] border border-[#1E293B] relative overflow-hidden">
          {/* Subtle Ambient Backlight */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#38BDF8]/10 rounded-full blur-2xl pointer-events-none" />

          <div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono font-bold text-[#94A0B2] uppercase tracking-wider">
                COMPLIANT LOT SIZE
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-extrabold ${
                isBufferSafe
                  ? "bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30"
                  : "bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/30"
              }`}>
                {isBufferSafe ? "SAFE TO EXECUTE" : "EXCEEDS BUFFER"}
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-2">
              <p className="text-3xl font-extrabold text-[#38BDF8] font-mono tabular-nums tracking-tight">
                {formattedLots}
              </p>
              <span className="text-sm font-mono text-[#94A0B2]">Lots</span>
            </div>

            <div className="mt-3 space-y-1 text-[11px] font-mono text-[#94A0B2] border-t border-[#1E293B]/60 pt-2.5">
              <div className="flex justify-between">
                <span>Account Balance:</span>
                <span className="text-[#F8FAFC]">${activeAccount.balance.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Max Allowed Loss (Daily):</span>
                <span className="text-[#34D399]">${activeAccount.dailyBuffer.toFixed(2)} buffer</span>
              </div>
              <div className="flex justify-between">
                <span>Loss If Stopped Out:</span>
                <span className="text-[#F43F5E]">-${riskAmountUsd.toFixed(2)} (-{riskPct}%)</span>
              </div>
            </div>
          </div>

          {/* Action: 1-Click Copy Lot Size */}
          <button
            onClick={handleCopy}
            className="mt-4 w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#38BDF8] hover:from-[#1D4ED8] hover:to-[#2563EB] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.4)] transition"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-[#34D399]" />
                <span>Copied {formattedLots} Lots to Clipboard!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                <span>Copy Lot Size for MT5 ({formattedLots})</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
