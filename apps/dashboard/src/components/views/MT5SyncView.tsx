"use client";

import React, { useState, useEffect } from "react";
import {
  RefreshCw,
  Server,
  Lock,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Play,
  Terminal,
  Clock,
  FileSpreadsheet,
  Layers,
  Database,
  Radio,
} from "lucide-react";
import { MT5TerminalStatus, TradingAccount } from "@/types";
import { fetchApi } from "@/lib/api";
import { ImportWizardView } from "./ImportWizardView";
import { NavTab } from "../Sidebar";

interface MT5SyncViewProps {
  onNavigate?: (tab: NavTab) => void;
}

export const MT5SyncView: React.FC<MT5SyncViewProps> = ({ onNavigate }) => {
  const [activeSubTab, setActiveSubTab] = useState<"fleet-sync" | "csv-import">("fleet-sync");
  const [status, setStatus] = useState<MT5TerminalStatus | null>(null);
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");

  const [loadingStatus, setLoadingStatus] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [fleetSyncing, setFleetSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadStatus = async () => {
    try {
      setLoadingStatus(true);
      const res = await fetchApi<MT5TerminalStatus>("/mt5/status");
      setStatus(res);
    } catch (err: any) {
      setError(err.message || "Failed to check MT5 status");
    } finally {
      setLoadingStatus(false);
    }
  };

  const loadAccounts = async () => {
    try {
      const res = await fetchApi<TradingAccount[]>("/accounts");
      setAccounts(res);
      if (res.length > 0) {
        setSelectedAccountId(res[0].id);
      }
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    loadStatus();
    loadAccounts();
  }, []);

  const handleFleetSync = async () => {
    try {
      setFleetSyncing(true);
      setError(null);
      setSyncMessage(null);

      const res = await fetchApi<{ success: boolean; message: string }>("/fleet/sync", {
        method: "POST",
      });

      if (res.success) {
        setSyncMessage(`Fleet Synchronization Complete: ${res.message}`);
      } else {
        setError(res.message);
      }
      loadStatus();
    } catch (err: any) {
      setError(err.message || "Fleet synchronization failed.");
    } finally {
      setFleetSyncing(false);
    }
  };

  const handleSyncNow = async () => {
    if (!selectedAccountId) return;
    try {
      setSyncing(true);
      setError(null);
      setSyncMessage(null);

      const res = await fetchApi<{
        success: boolean;
        deals_synced: number;
        duration_ms: number;
        message: string;
      }>("/mt5/sync", {
        method: "POST",
        body: JSON.stringify({
          account_id: selectedAccountId,
          force_verify: true,
        }),
      });

      setSyncMessage(`Sync Successful: ${res.deals_synced} new deals synchronized in ${res.duration_ms}ms.`);
      loadStatus();
    } catch (err: any) {
      setError(err.message || "Sync execution failed.");
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="p-5 rounded-xl bg-terminal-surface border border-terminal-border flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-blue/20 text-terminal-blue border border-terminal-blue/30 uppercase tracking-wider">
              Single-Point Ingestion
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-emerald/20 text-terminal-emerald border border-terminal-emerald/30">
              Read-Only MT5 Bridge
            </span>
          </div>
          <h2 className="text-xl font-bold text-terminal-primary flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-terminal-blue" />
            Fleet Sync & Data Hub
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Unified data center for live 6-bot MT5 telemetry synchronization and historical MT5 CSV statement imports.
          </p>
        </div>

        {/* Tab Toggle */}
        <div className="flex items-center bg-terminal-card border border-terminal-border p-1 rounded-lg">
          <button
            onClick={() => setActiveSubTab("fleet-sync")}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
              activeSubTab === "fleet-sync"
                ? "bg-terminal-blue text-white shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-surface"
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            Live Fleet Sync
          </button>
          <button
            onClick={() => setActiveSubTab("csv-import")}
            className={`px-3 py-1.5 rounded-md text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
              activeSubTab === "csv-import"
                ? "bg-terminal-blue text-white shadow-sm"
                : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-surface"
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Manual MT5 CSV Import
          </button>
        </div>
      </div>

      {activeSubTab === "csv-import" ? (
        <ImportWizardView onNavigate={onNavigate || (() => {})} />
      ) : (
        <div className="space-y-6">
          {/* Safety Guarantee Box */}
          <div className="p-4 bg-terminal-emerald/10 border border-terminal-emerald/30 rounded-xl flex items-start space-x-3 text-xs">
            <ShieldCheck className="w-5 h-5 text-terminal-emerald flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <div className="font-semibold text-terminal-emerald">STRICT READ-ONLY ENFORCEMENT & AIR-GAPPED ISOLATION</div>
              <p className="text-terminal-muted leading-relaxed">
                Broker mutation calls (<code className="text-terminal-emerald">order_send</code>) are strictly prohibited and architecturally disabled.
                The sync bridge continuously pulls account balance, floating equity, open positions, and historical trade tickets without interfering with active trading bot execution.
              </p>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-terminal-rose/10 border border-terminal-rose/30 rounded-lg text-xs text-terminal-rose flex items-center space-x-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {syncMessage && (
            <div className="p-3 bg-terminal-emerald/10 border border-terminal-emerald/30 rounded-lg text-xs text-terminal-emerald flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              <span>{syncMessage}</span>
            </div>
          )}

          {/* Master 1-Click Fleet Sync Card */}
          <div className="p-6 bg-gradient-to-r from-terminal-surface via-terminal-card to-terminal-surface border border-terminal-border rounded-xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-terminal-emerald animate-ping" />
                <h3 className="text-sm font-bold text-terminal-primary font-mono uppercase tracking-wider">
                  Full Fleet 6-Account Master Sync
                </h3>
              </div>
              <p className="text-xs text-terminal-muted max-w-xl">
                Ingests active telemetries, CSV trade journals, and floating equity balances across all 6 isolated NYS Markets MT5 accounts directly into <code className="text-terminal-blue">amar_trading_os.db</code>.
              </p>
            </div>

            <button
              onClick={handleFleetSync}
              disabled={fleetSyncing}
              className="px-6 py-2.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded-lg text-xs font-mono font-semibold flex items-center gap-2 shadow-md transition-all disabled:opacity-50 shrink-0"
            >
              <Database className={`w-4 h-4 ${fleetSyncing ? "animate-spin" : ""}`} />
              <span>{fleetSyncing ? "Syncing Entire Fleet..." : "Sync All 6 Accounts Live"}</span>
            </button>
          </div>

          {/* Connection Status Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl space-y-4">
              <h3 className="text-sm font-semibold text-terminal-primary flex items-center gap-2">
                <Server className="w-4 h-4 text-terminal-blue" />
                Local Terminal Diagnostics
              </h3>

              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex justify-between py-1.5 border-b border-terminal-borderSubtle">
                  <span className="text-terminal-muted">Python MT5 Package:</span>
                  <span className={status?.mt5_package_installed ? "text-terminal-emerald font-semibold" : "text-terminal-rose font-semibold"}>
                    {status?.mt5_package_installed ? "Installed & Available" : "Not Installed"}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-terminal-borderSubtle">
                  <span className="text-terminal-muted">MT5 Connector Enabled:</span>
                  <span className={status?.mt5_enabled ? "text-terminal-emerald font-semibold" : "text-terminal-amber font-semibold"}>
                    {status?.mt5_enabled ? "Enabled (true)" : "Standby (MT5_ENABLED=false)"}
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-terminal-borderSubtle">
                  <span className="text-terminal-muted">Read-Only Guard:</span>
                  <span className="text-terminal-emerald font-semibold flex items-center gap-1">
                    <Lock className="w-3 h-3" /> ACTIVE (True)
                  </span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-terminal-borderSubtle">
                  <span className="text-terminal-muted">Live Execution Disabled:</span>
                  <span className="text-terminal-emerald font-semibold">TRUE (Permanent)</span>
                </div>

                <div className="flex justify-between py-1.5 border-b border-terminal-borderSubtle">
                  <span className="text-terminal-muted">Terminal Connected:</span>
                  <span className={status?.terminal_connected ? "text-terminal-emerald font-semibold" : "text-terminal-muted"}>
                    {status?.terminal_connected ? "CONNECTED" : "OFFLINE / STANDBY"}
                  </span>
                </div>

                {status?.connected_server && (
                  <div className="flex justify-between py-1.5 border-b border-terminal-borderSubtle">
                    <span className="text-terminal-muted">Broker Server:</span>
                    <span className="text-terminal-primary">{status.connected_server}</span>
                  </div>
                )}

                {status?.connected_login_masked && (
                  <div className="flex justify-between py-1.5 border-b border-terminal-borderSubtle">
                    <span className="text-terminal-muted">Logged In Account:</span>
                    <span className="text-terminal-primary font-bold">#{status.connected_login_masked}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Manual Single-Account Sync Trigger */}
            <div className="p-5 bg-terminal-surface border border-terminal-border rounded-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-terminal-primary flex items-center gap-2">
                  <Play className="w-4 h-4 text-terminal-emerald" />
                  Target Account Watermark Sync
                </h3>
                <p className="text-xs text-terminal-muted">
                  Select an account and trigger a verified watermark sync. If the connected MT5 terminal login does not match the
                  target account, the sync will safely abort with an identity warning.
                </p>

                <div className="space-y-1.5 pt-2">
                  <label className="block text-xs text-terminal-muted font-medium font-mono">Target Account</label>
                  <select
                    value={selectedAccountId}
                    onChange={(e) => setSelectedAccountId(e.target.value)}
                    className="w-full bg-terminal-bg border border-terminal-border rounded-lg px-3 py-2 text-terminal-primary text-xs font-mono focus:outline-none focus:border-terminal-blue"
                  >
                    {accounts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.account_label} (Login: {a.login || "Unset"})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-terminal-border">
                <button
                  onClick={handleSyncNow}
                  disabled={syncing}
                  className="w-full py-2.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border text-terminal-primary rounded-lg text-xs font-mono font-semibold flex items-center justify-center space-x-2 transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
                  <span>{syncing ? "Verifying & Syncing..." : "Sync Single Account"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
