"use client";

import React from "react";
import {
  Settings,
  ShieldCheck,
  Database,
  Terminal,
  Lock,
  Download,
  Upload,
  Globe,
  Clock,
} from "lucide-react";

export const SettingsView: React.FC = () => {
  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="p-4 rounded-lg bg-terminal-surface border border-terminal-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <Settings className="w-5 h-5 text-terminal-muted" />
            System Configuration & Security
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Local Windows environment parameters, database replication, and safety assertions.
          </p>
        </div>

        <div className="px-3 py-1 bg-terminal-emerald/10 text-terminal-emerald border border-terminal-emerald/30 rounded text-xs font-mono font-semibold">
          LIVE EXECUTION PERMANENTLY DISABLED
        </div>
      </div>

      {/* Security Architecture Box */}
      <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-4">
        <h3 className="text-sm font-semibold text-terminal-primary flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-terminal-emerald" />
          Non-Negotiable Safety Architecture
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
          <div className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle">
            <span className="text-terminal-muted text-[10px]">LIVE_EXECUTION_ENABLED</span>
            <div className="text-sm font-bold text-terminal-emerald mt-0.5">false (Fail-Closed)</div>
            <p className="text-[10px] text-terminal-muted mt-1">order_send() calls completely removed</p>
          </div>

          <div className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle">
            <span className="text-terminal-muted text-[10px]">MT5_READ_ONLY</span>
            <div className="text-sm font-bold text-terminal-emerald mt-0.5">true (Locked)</div>
            <p className="text-[10px] text-terminal-muted mt-1">Only reads history & snapshots</p>
          </div>

          <div className="p-3 bg-terminal-card rounded border border-terminal-borderSubtle">
            <span className="text-terminal-muted text-[10px]">HOST BINDING</span>
            <div className="text-sm font-bold text-terminal-blue mt-0.5">127.0.0.1 (Localhost)</div>
            <p className="text-[10px] text-terminal-muted mt-1">Zero public network exposure</p>
          </div>
        </div>
      </div>

      {/* System Defaults */}
      <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-4">
        <h3 className="text-sm font-semibold text-terminal-primary flex items-center gap-2">
          <Globe className="w-4 h-4 text-terminal-blue" />
          Localization & Display Defaults
        </h3>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between py-2 border-b border-terminal-borderSubtle font-mono">
            <span className="text-terminal-muted">Default System Timezone:</span>
            <span className="text-terminal-primary font-bold">Asia/Kolkata (IST, UTC+5:30)</span>
          </div>
          <div className="flex justify-between py-2 border-b border-terminal-borderSubtle font-mono">
            <span className="text-terminal-muted">Storage Timestamp Standard:</span>
            <span className="text-terminal-primary">UTC ISO 8601 (Timezone-Aware)</span>
          </div>
          <div className="flex justify-between py-2 border-b border-terminal-borderSubtle font-mono">
            <span className="text-terminal-muted">Primary Account Currency:</span>
            <span className="text-terminal-primary">USD ($) with multi-currency separation</span>
          </div>
          <div className="flex justify-between py-2 border-b border-terminal-borderSubtle font-mono">
            <span className="text-terminal-muted">Database Engine:</span>
            <span className="text-terminal-primary">PostgreSQL / High-Precision NUMERIC(18, 4)</span>
          </div>
        </div>
      </div>

      {/* Windows Backup and Restore Guides */}
      <div className="p-5 bg-terminal-surface border border-terminal-border rounded-lg space-y-4">
        <h3 className="text-sm font-semibold text-terminal-primary flex items-center gap-2">
          <Database className="w-4 h-4 text-terminal-amber" />
          Windows PowerShell Backup & Disaster Recovery
        </h3>

        <div className="space-y-3 text-xs">
          <p className="text-terminal-muted">
            Automated PowerShell scripts are located in <code className="text-terminal-blue">scripts/</code> for backup and restore.
          </p>

          <div className="p-3 bg-terminal-bg rounded border border-terminal-borderSubtle font-mono text-[11px] space-y-2">
            <div className="text-terminal-muted"># 1. Create a point-in-time timestamped backup:</div>
            <div className="text-terminal-emerald">powershell -ExecutionPolicy Bypass -File .\scripts\backup.ps1</div>
            <div className="text-terminal-muted pt-2"># 2. Restore database from backup archive:</div>
            <div className="text-terminal-emerald">powershell -ExecutionPolicy Bypass -File .\scripts\restore.ps1 -BackupFile .\backups\amar_backup_20261029.sql</div>
          </div>
        </div>
      </div>
    </div>
  );
};

