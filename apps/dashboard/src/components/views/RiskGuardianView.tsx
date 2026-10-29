"use client";

import React, { useState, useEffect } from "react";
import {
  ShieldAlert,
  AlertTriangle,
  CheckCircle2,
  AlertOctagon,
  Info,
  Clock,
  Layers,
  RefreshCw,
} from "lucide-react";
import { AccountRiskAnalysis } from "@/types";
import { fetchApi } from "@/lib/api";

export const RiskGuardianView: React.FC = () => {
  const [riskData, setRiskData] = useState<AccountRiskAnalysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRisk = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<AccountRiskAnalysis[]>("/risk/overview");
      setRiskData(res);
    } catch (err: any) {
      setError(err.message || "Failed to load risk analysis");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRisk();
  }, []);

  return (
    <div className="space-y-6">
      {/* Title & Advisory Banner */}
      <div className="p-4 rounded-lg bg-terminal-surface border border-terminal-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-terminal-amber" />
            Risk Guardian & Challenge Safeguards
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Real-time loss limit tracking, drawdown formulas, distance to breach, and consistency verification.
          </p>
        </div>

        <button
          onClick={loadRisk}
          className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-xs text-terminal-muted flex items-center space-x-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh Risk Status</span>
        </button>
      </div>

      {/* Advisory Legal Disclaimer */}
      <div className="p-4 bg-terminal-card border border-terminal-borderSubtle rounded-lg text-xs space-y-1">
        <div className="flex items-center space-x-2 text-terminal-amber font-semibold">
          <Info className="w-4 h-4" />
          <span>ADVISORY SYSTEM NOTICE</span>
        </div>
        <p className="text-terminal-muted leading-relaxed">
          The Risk Guardian is strictly advisory and informational. It does not place, mutate, or close broker orders.
          Drawdown limits and trading rules differ between prop firms; always verify calculations against your provider’s
          official dashboard and terms of service.
        </p>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
        </div>
      ) : error ? (
        <div className="p-4 bg-terminal-rose/10 border border-terminal-rose/30 rounded text-xs text-terminal-rose">
          {error}
        </div>
      ) : riskData.length === 0 ? (
        <div className="text-center py-12 bg-terminal-surface border border-terminal-border rounded-lg">
          <p className="text-sm text-terminal-muted">No accounts available for risk analysis.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {riskData.map((item) => {
            const isBreached = item.risk_level === "BREACHED";
            const isCritical = item.risk_level === "CRITICAL";
            const isWarning = item.risk_level === "WARNING";
            const isStale = item.risk_level === "STALE";

            return (
              <div
                key={item.account_id}
                className={`p-5 rounded-lg border transition space-y-4 ${isBreached
                  ? "bg-terminal-rose/10 border-terminal-rose/50"
                  : isCritical
                    ? "bg-terminal-rose/5 border-terminal-rose/30"
                    : isWarning
                      ? "bg-terminal-amber/5 border-terminal-amber/30"
                      : "bg-terminal-surface border-terminal-border"
                  }`}
              >
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-semibold text-terminal-primary">{item.account_label}</h3>
                    <p className="text-xs text-terminal-muted font-mono mt-0.5">
                      Starting: ${parseFloat(item.starting_balance).toLocaleString()} • Current Equity: ${parseFloat(item.current_equity).toLocaleString()}
                    </p>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded text-xs font-mono font-bold uppercase tracking-wider ${isBreached
                      ? "bg-terminal-rose text-white animate-pulse"
                      : isCritical
                        ? "bg-terminal-rose/20 text-terminal-rose border border-terminal-rose/40"
                        : isWarning
                          ? "bg-terminal-amber/20 text-terminal-amber border border-terminal-amber/40"
                          : isStale
                            ? "bg-terminal-muted/20 text-terminal-muted border border-terminal-muted/40"
                            : "bg-terminal-emerald/20 text-terminal-emerald border border-terminal-emerald/40"
                      }`}
                  >
                    {item.risk_level}
                  </span>
                </div>

                {/* Daily Loss Gauge */}
                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-terminal-muted">Daily Drawdown Used:</span>
                    <span className="text-terminal-primary font-semibold">
                      ${parseFloat(item.daily_drawdown_amount).toLocaleString()} / ${parseFloat(item.daily_loss_limit_amount).toLocaleString()} ({item.daily_loss_usage_pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-terminal-bg h-2 rounded-full overflow-hidden border border-terminal-borderSubtle">
                    <div
                      className={`h-full rounded-full transition-all ${parseFloat(item.daily_loss_usage_pct) >= 80
                        ? "bg-terminal-rose"
                        : parseFloat(item.daily_loss_usage_pct) >= 50
                          ? "bg-terminal-amber"
                          : "bg-terminal-emerald"
                        }`}
                      style={{ width: `${Math.min(100, Math.max(0, parseFloat(item.daily_loss_usage_pct)))}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[11px] text-terminal-muted">
                    <span>Remaining Daily Buffer:</span>
                    <span className="text-terminal-emerald font-semibold">${parseFloat(item.daily_loss_remaining_amount).toLocaleString()}</span>
                  </div>
                </div>

                {/* Maximum Drawdown Gauge */}
                <div className="space-y-1.5 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-terminal-muted">Overall Max Drawdown:</span>
                    <span className="text-terminal-primary font-semibold">
                      ${parseFloat(item.max_drawdown_amount).toLocaleString()} / ${parseFloat(item.max_loss_limit_amount).toLocaleString()} ({item.max_loss_usage_pct}%)
                    </span>
                  </div>
                  <div className="w-full bg-terminal-bg h-2 rounded-full overflow-hidden border border-terminal-borderSubtle">
                    <div
                      className={`h-full rounded-full transition-all ${parseFloat(item.max_loss_usage_pct) >= 80
                        ? "bg-terminal-rose"
                        : parseFloat(item.max_loss_usage_pct) >= 50
                          ? "bg-terminal-amber"
                          : "bg-terminal-emerald"
                        }`}
                      style={{ width: `${Math.min(100, Math.max(0, parseFloat(item.max_loss_usage_pct)))}%` }}
                    ></div>
                  </div>
                  <div className="flex justify-between text-[11px] text-terminal-muted">
                    <span>Remaining Overall Buffer:</span>
                    <span className="text-terminal-emerald font-semibold">${parseFloat(item.max_loss_remaining_amount).toLocaleString()}</span>
                  </div>
                </div>

                {/* Real-time Breach Line & Open Exposure */}
                <div className="p-3 bg-terminal-blue/5 border border-terminal-blue/20 rounded text-xs space-y-1.5">
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-[11px] font-semibold text-terminal-blue flex items-center gap-1.5">
                      <AlertOctagon className="w-3.5 h-3.5 text-terminal-blue" />
                      LIVE BREACH BUFFER
                    </span>
                    <span className="text-[11px] font-bold text-terminal-primary">
                      ${parseFloat(item.breach_buffer_dollars || "0").toLocaleString()} Remaining
                    </span>
                  </div>
                  <div className="text-[11px] text-terminal-muted leading-relaxed">
                    {item.breach_summary_text || `Account has $${parseFloat(item.breach_buffer_dollars || "0").toLocaleString()} drawdown buffer before breaching challenge limits.`}
                  </div>
                  {item.open_positions_count !== undefined && item.open_positions_count > 0 && (
                    <div className="flex items-center gap-2 pt-1 text-[10px] text-terminal-blue font-mono">
                      <span>Open Positions: {item.open_positions_count}</span>
                      <span>•</span>
                      <span>Total Volume: {item.open_lots_total} Lots</span>
                    </div>
                  )}
                </div>

                {/* Mathematical Formula Display */}
                <div className="p-3 bg-terminal-bg/60 border border-terminal-borderSubtle rounded text-[11px] font-mono space-y-1">
                  <div className="text-terminal-muted">Evaluation Formula:</div>
                  <div className="text-terminal-primary font-medium">{item.drawdown_basis_formula}</div>
                  <div className="text-terminal-muted text-[10px] pt-1">
                    Daily Starting Equity: ${parseFloat(item.daily_starting_equity).toLocaleString()} (Reset: 00:00 UTC)
                  </div>
                </div>

                {/* Warning Notes */}
                {item.warning_notes && item.warning_notes.length > 0 && (
                  <div className="space-y-1 text-xs">
                    {item.warning_notes.map((w, idx) => (
                      <div key={idx} className="flex items-center space-x-1.5 text-terminal-amber text-[11px]">
                        <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                        <span>{w}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

