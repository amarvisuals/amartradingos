"use client";

import React, { useState, useEffect } from "react";
import {
  Bot,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Lightbulb,
  Info,
  RefreshCw,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface AIAnalystData {
  is_enabled: boolean;
  summary: string;
  strengths: string[];
  risk_factors: string[];
  recommendations: string[];
  disclaimer: string;
}

export const AIAnalystView: React.FC = () => {
  const [data, setData] = useState<AIAnalystData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadAI = async () => {
    try {
      setLoading(true);
      const res = await fetchApi<AIAnalystData>("/ai-analyst");
      setData(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAI();
  }, []);

  return (
    <div className="space-y-6">
      <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] flex items-center justify-between shadow-sm">
        <div>
          <h2 className="text-lg font-bold text-[#F3F6FB] flex items-center gap-2">
            <Bot className="w-5 h-5 text-[#4F8CFF]" />
            AI Performance Diagnostics
          </h2>
          <p className="text-xs text-[#94A0B2] mt-0.5">
            Local rule-based & LLM analysis of tracked challenge risk, expectancy, and journal habits.
          </p>
        </div>

        <button
          onClick={loadAI}
          className="px-3.5 py-2 bg-[#1C2532] hover:bg-[#293343] border border-[#293343] rounded-lg text-xs font-semibold text-[#F3F6FB] flex items-center space-x-2 transition"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#4F8CFF] ${loading ? "animate-spin" : ""}`} />
          <span>Re-Analyze</span>
        </button>
      </div>

      {/* Local Privacy & Consent Guarantee */}
      <div className="p-4 bg-[#0B0D12] border border-[#293343] rounded-xl text-xs space-y-1">
        <div className="flex items-center space-x-2 text-[#4F8CFF] font-semibold">
          <ShieldCheck className="w-4 h-4 text-[#4F8CFF]" />
          <span>LOCAL DATA PRIVACY GUARANTEE</span>
        </div>
        <p className="text-[#94A0B2] leading-relaxed">
          No trading records, account logins, tickets, or financial figures are sent to any external third-party cloud AI without
          explicit configuration. Analysis is generated locally against your database metrics.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-[#4F8CFF] animate-spin" />
        </div>
      ) : data ? (
        <div className="space-y-4">
          {/* Executive Summary */}
          <div className="p-5 bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] rounded-xl space-y-2 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#94A0B2] font-mono">
              Portfolio Executive Diagnostic
            </h3>
            <p className="text-sm text-[#F3F6FB] leading-relaxed font-sans">{data.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Edge & Strengths */}
            <div className="p-5 bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] rounded-xl space-y-3 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#36D399] flex items-center gap-1.5 font-mono">
                <CheckCircle2 className="w-4 h-4" /> Detected Strengths & Consistency
              </h3>
              <ul className="space-y-2 text-xs text-[#94A0B2]">
                {data.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-[#36D399] font-bold">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risk Warnings */}
            <div className="p-5 bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] rounded-xl space-y-3 shadow-sm">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#FF647C] flex items-center gap-1.5 font-mono">
                <AlertTriangle className="w-4 h-4" /> Challenge Vulnerability Vectors
              </h3>
              <ul className="space-y-2 text-xs text-[#94A0B2]">
                {data.risk_factors.map((r, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-[#FF647C] font-bold">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="p-5 bg-[#151B24] border border-[#293343] ring-1 ring-white/[0.04] rounded-xl space-y-3 shadow-sm">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#4F8CFF] flex items-center gap-1.5 font-mono">
              <Lightbulb className="w-4 h-4" /> Strategic Optimization Protocols
            </h3>
            <ul className="space-y-2 text-xs text-[#94A0B2]">
              {data.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-[#4F8CFF] font-bold">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Disclaimer */}
          <div className="p-3 bg-[#0B0D12] border border-[#293343] rounded-lg text-[11px] text-[#94A0B2] text-center font-mono">
            {data.disclaimer}
          </div>
        </div>
      ) : null}
    </div>
  );
};

