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
      <div className="p-4 rounded-lg bg-terminal-surface border border-terminal-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <Bot className="w-5 h-5 text-terminal-blue" />
            AI Performance Diagnostics
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Local rule-based & LLM analysis of tracked challenge risk, expectancy, and journal habits.
          </p>
        </div>

        <button
          onClick={loadAI}
          className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-xs text-terminal-muted flex items-center space-x-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Re-Analyze</span>
        </button>
      </div>

      {/* Local Privacy & Consent Guarantee */}
      <div className="p-4 bg-terminal-card border border-terminal-borderSubtle rounded-lg text-xs space-y-1">
        <div className="flex items-center space-x-2 text-terminal-blue font-semibold">
          <ShieldCheck className="w-4 h-4 text-terminal-blue" />
          <span>LOCAL DATA PRIVACY NOTICE</span>
        </div>
        <p className="text-terminal-muted leading-relaxed">
          No trading records, account logins, tickets, or financial figures are sent to any external third-party cloud AI without
          explicit configuration. Analysis is generated locally against your database metrics.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
        </div>
      ) : data ? (
        <div className="space-y-4">
          {/* Executive Summary */}
          <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-terminal-muted font-mono">
              Portfolio Executive Diagnostic
            </h3>
            <p className="text-sm text-terminal-primary leading-relaxed font-sans">{data.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Edge & Strengths */}
            <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-terminal-emerald flex items-center gap-1.5 font-mono">
                <CheckCircle2 className="w-4 h-4" /> Detected Strengths & Consistency
              </h3>
              <ul className="space-y-2 text-xs text-terminal-muted">
                {data.strengths.map((s, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-terminal-emerald">•</span>
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Risk Warnings */}
            <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-terminal-rose flex items-center gap-1.5 font-mono">
                <AlertTriangle className="w-4 h-4" /> Challenge Vulnerability Vectors
              </h3>
              <ul className="space-y-2 text-xs text-terminal-muted">
                {data.risk_factors.map((r, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <span className="text-terminal-rose">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Actionable Recommendations */}
          <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-terminal-blue flex items-center gap-1.5 font-mono">
              <Lightbulb className="w-4 h-4" /> Strategic Optimization Protocols
            </h3>
            <ul className="space-y-2 text-xs text-terminal-muted">
              {data.recommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start space-x-2">
                  <span className="text-terminal-blue">•</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Disclaimer */}
          <div className="p-3 bg-terminal-bg/60 border border-terminal-borderSubtle rounded text-[11px] text-terminal-muted text-center font-mono">
            {data.disclaimer}
          </div>
        </div>
      ) : null}
    </div>
  );
};

