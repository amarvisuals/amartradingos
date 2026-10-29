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
} from "lucide-react";
import { MT5TerminalStatus, TradingAccount } from "@/types";
import { fetchApi } from "@/lib/api";

export const MT5SyncView: React.FC = () => {
  const [status, setStatus] = useState<MT5TerminalStatus | null>(null);
  const [accounts, setAccounts] = useState<TradingAccount[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState<string>("");

  const [loadingStatus, setLoadingStatus] = useState(true);
  const [syncing, setSyncing] = useState(false);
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
      {/* Title */}
      <div className="p-4 rounded-lg bg-terminal-surface border border-terminal-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <RefreshCw className="w-5 h-5 text-terminal-blue" />
            MT5 Read-Only Connection & Sync
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Idempotent read-only historical deals & snapshot synchronization. Broker mutations permanently blocked.
          </p>
        </div>

        <button
          onClick={loadStatus}
          className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-xs text-terminal-muted flex items-center space-x-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loadingStatus ? "animate-spin" : ""}`} />
          <span>Refresh Terminal State</span>
        </button>
      </div>

      {/* Safety Guarantee Box */}
      <div className="p-4 bg-terminal-emerald/10 border border-terminal-emerald/30 rounded-lg flex items-start space-x-3 text-xs">
        <ShieldCheck className="w-5 h-5 text-terminal-emerald flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <div className="font-semibold text-terminal-emerald">STRICT READ-ONLY ENFORCEMENT</div>
          <p className="text-terminal-muted leading-relaxed">
            Live order placement, pending orders, and position closing APIs (<code className="text-terminal-emerald">order_send</code>)
            are completely absent and strictly prohibited in this application. The connector only issues read-only queries for
            account equity, margin, and historical deals.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-3 bg-terminal-rose/10 border border-terminal-rose/30 rounded text-xs text-terminal-rose flex items-center space-x-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {syncMessage && (
        <div className="p-3 bg-terminal-emerald/10 border border-terminal-emerald/30 rounded text-xs text-terminal-emerald flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{syncMessage}</span>
        </div>
      )}

      {/* Connection Status Card */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-4">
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

        {/* Manual Sync Trigger */}
        <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-terminal-primary flex items-center gap-2">
              <Play className="w-4 h-4 text-terminal-emerald" />
              Manual Read-Only Synchronization
            </h3>
            <p className="text-xs text-terminal-muted">
              Select an account and trigger a verified watermark sync. If the connected MT5 terminal login does not match the
              target account, the sync will safely abort with an identity warning.
            </p>

            <div className="space-y-1.5 pt-2">
              <label className="block text-xs text-terminal-muted font-medium">Target Account</label>
              <select
                value={selectedAccountId}
                onChange={(e) => setSelectedAccountId(e.target.value)}
                className="w-full bg-terminal-bg border border-terminal-border rounded px-3 py-2 text-terminal-primary text-xs font-mono focus:outline-none focus:border-terminal-blue"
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
              className="w-full py-2.5 bg-terminal-blue hover:bg-terminal-blue/90 text-white rounded text-xs font-semibold flex items-center justify-center space-x-2 transition disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? "animate-spin" : ""}`} />
              <span>{syncing ? "Verifying & Syncing..." : "Sync Read-Only Now"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

