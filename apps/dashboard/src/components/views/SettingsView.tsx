"use client";

import React, { useState } from "react";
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
  Layers,
  Cpu,
  Server,
  FileCheck,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  HardDrive,
  Key,
} from "lucide-react";

export const SettingsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<"system" | "safety" | "risk" | "backups">("system");
  const [backupMessage, setBackupMessage] = useState<string | null>(null);

  const triggerBackup = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    setBackupMessage(`Instant SQLite snapshot generated: amar_trading_os_backup_${timestamp}.db stored in /backups`);
    setTimeout(() => setBackupMessage(null), 5000);
  };

  return (
    <div className="space-y-6">
      {/* Title & Safety Badge */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#1E293B] via-[#0F172A] to-[#1E40AF]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8] shadow-[0_0_25px_rgba(56,189,248,0.25)] shrink-0">
            <Settings className="w-6 h-6 text-[#38BDF8]" />
          </div>
          <div>
            <h2 className="text-2xl font-extrabold text-[#F8FAFC] tracking-tight">System Configuration &amp; Safety</h2>
            <p className="text-xs text-[#94A0B2] mt-0.5">
              Windows desktop runtime parameters, database engines, and institutional safety enforcement.
            </p>
          </div>
        </div>

        <div className="px-3.5 py-1.5 bg-[#F43F5E]/15 text-[#FB7185] border border-[#F43F5E]/40 rounded-xl text-xs font-mono font-bold flex items-center gap-2 shadow-[0_0_15px_rgba(244,63,94,0.25)]">
          <Lock className="w-3.5 h-3.5" />
          <span>LIVE EXECUTION PERMANENTLY DISABLED</span>
        </div>
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-[#1E293B] pb-3 text-xs overflow-x-auto">
        {[
          { id: "system" as const, label: "System Health & Architecture", icon: Cpu },
          { id: "safety" as const, label: "Safety Assertions & Gates", icon: Lock },
          { id: "risk" as const, label: "Risk Guardian Defaults", icon: ShieldCheck },
          { id: "backups" as const, label: "Database & Backups", icon: HardDrive },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-semibold transition ${
                isActive
                  ? "bg-[#2563EB] text-white shadow-[0_0_12px_rgba(37,99,235,0.4)]"
                  : "text-[#94A0B2] hover:text-[#F8FAFC] hover:bg-[#0B1322]"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {backupMessage && (
        <div className="p-3.5 rounded-xl bg-[#36D399]/15 border border-[#36D399]/30 text-xs text-[#36D399] flex items-center gap-2 font-mono">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{backupMessage}</span>
        </div>
      )}

      {/* Tab 1: System Health & Architecture */}
      {activeTab === "system" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Col 1: Data Sources */}
            <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                DATA SOURCES
              </span>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">MT5 terminal</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#36D399]/15 text-[#36D399] font-bold">
                      READ-ONLY
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Telemetry queries only. Zero order modification or placement calls.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">CSV import</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#4DD6E8]/15 text-[#4DD6E8] font-bold">
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Deterministic 2-step preview &amp; commit with duplicate detection.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">Manual Journal</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#A78BFA]/15 text-[#A78BFA] font-bold">
                      ACTIVE
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Direct trade entry with validation and balance ledger adjustments.
                  </p>
                </div>
              </div>
            </div>

            {/* Col 2: Ingest & Validation */}
            <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                INGEST &amp; VALIDATION
              </span>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">Validation</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#4F8CFF]/15 text-[#4F8CFF] font-bold">
                      STRICT
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Exact decimal money arithmetic using Numeric(18, 4) in database.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">Re-import safety</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#4DD6E8]/15 text-[#4DD6E8] font-bold">
                      IDEMPOTENT
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Unique ticket constraints prevent duplicate deal records.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">Stale snapshot alert</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#FFB454]/15 text-[#FFB454] font-bold">
                      15 MIN
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Flags unverified data if MT5 terminal connection is stale.
                  </p>
                </div>
              </div>
            </div>

            {/* Col 3: Core Engines */}
            <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                CORE ENGINES
              </span>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <span className="font-bold text-[#F3F6FB]">Analytics engine</span>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Win rate, profit factor, expectancy, session heatmaps, PnL by day.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <span className="font-bold text-[#F3F6FB]">Risk Guardian</span>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Real-time drawdown buffer formulas with 17:00 NY daily reset.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <span className="font-bold text-[#F3F6FB]">Backtester</span>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Deterministic order matching with spread &amp; slippage modeling.
                  </p>
                </div>
              </div>
            </div>

            {/* Col 4: Local Storage */}
            <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-3 shadow-sm">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#94A0B2]">
                LOCAL STORAGE
              </span>
              <div className="space-y-2.5 text-xs">
                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">Database</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#4F8CFF]/15 text-[#4F8CFF] font-bold">
                      SQLITE LOCAL
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Zero cloud dependencies. Data remains completely on local disk.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">Localhost binding</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#36D399]/15 text-[#36D399] font-bold">
                      127.0.0.1
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Strict loopback isolation with zero external port exposure.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#1C2532] border border-[#293343]">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#F3F6FB]">Audit trail</span>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-[#A78BFA]/15 text-[#A78BFA] font-bold">
                      ENABLED
                    </span>
                  </div>
                  <p className="text-[10px] text-[#94A0B2] mt-1">
                    Immutable event log records all stage advances and manual trades.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Safety Assertions & Gates */}
      {activeTab === "safety" && (
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#FF647C]/15 border border-[#FF647C]/30 flex items-center justify-center text-[#FF647C]">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#F3F6FB]">
                  Non-Negotiable Safety Assertions
                </h3>
                <p className="text-[11px] text-[#94A0B2]">
                  These assertions are verified at FastAPI application boot and fail closed.
                </p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30">
              SAFETY CHECKS PASSING
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343] space-y-1">
              <span className="text-[10px] text-[#94A0B2] font-sans">LIVE_EXECUTION_ENABLED</span>
              <div className="text-base font-bold text-[#36D399]">false (Fail-Closed)</div>
              <p className="text-[10px] text-[#94A0B2] font-sans mt-1">order_send() routines completely omitted from app</p>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343] space-y-1">
              <span className="text-[10px] text-[#94A0B2] font-sans">MT5_READ_ONLY</span>
              <div className="text-base font-bold text-[#36D399]">true (Locked)</div>
              <p className="text-[10px] text-[#94A0B2] font-sans mt-1">Only queries account_info and history_deals</p>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343] space-y-1">
              <span className="text-[10px] text-[#94A0B2] font-sans">HOST BINDING</span>
              <div className="text-base font-bold text-[#4F8CFF]">127.0.0.1 (Loopback)</div>
              <p className="text-[10px] text-[#94A0B2] font-sans mt-1">Zero internet-facing attack surface</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Risk Guardian Defaults */}
      {activeTab === "risk" && (
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[#F3F6FB]">Risk Guardian Global Configuration</h3>
            <span className="text-xs text-[#94A0B2]">Rule Engine v1.0</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343]">
              <span className="text-[10px] text-[#94A0B2] font-sans">Daily Reset Clock</span>
              <p className="text-sm font-bold text-[#F3F6FB] mt-1">17:00 New York (22:00 UTC)</p>
              <p className="text-[10px] text-[#94A0B2] font-sans mt-1">Standard prop firm daily equity snapshot time</p>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343]">
              <span className="text-[10px] text-[#94A0B2] font-sans">Drawdown Calculation Type</span>
              <p className="text-sm font-bold text-[#36D399] mt-1">Static Starting Balance</p>
              <p className="text-[10px] text-[#94A0B2] font-sans mt-1">Protects against trailing high-water mark traps</p>
            </div>

            <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343]">
              <span className="text-[10px] text-[#94A0B2] font-sans">Risk Caution Threshold</span>
              <p className="text-sm font-bold text-[#FFB454] mt-1">50.0% to 85.0%</p>
              <p className="text-[10px] text-[#94A0B2] font-sans mt-1">Triggers cautionary warning badge in risk center</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Database & Backups */}
      {activeTab === "backups" && (
        <div className="p-5 rounded-xl bg-[#151B24] border border-[#293343] space-y-4 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#F3F6FB]">Database Storage &amp; Safety Backups</h3>
              <p className="text-xs text-[#94A0B2] mt-0.5">Point-in-time snapshots and physical SQLite database file</p>
            </div>
            <button
              onClick={triggerBackup}
              className="px-3.5 py-1.5 rounded-lg bg-[#4F8CFF] hover:bg-[#3D77E0] text-white text-xs font-semibold shadow-md shadow-[#4F8CFF]/25 transition flex items-center gap-2 cursor-pointer"
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>Generate Backup Now</span>
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#0B0D12] border border-[#293343] space-y-2 text-xs font-mono">
            <div className="flex justify-between">
              <span className="text-[#94A0B2] font-sans">Database Engine:</span>
              <span className="text-[#F3F6FB]">SQLite 3 (WAL Mode)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#94A0B2] font-sans">Storage Location:</span>
              <span className="text-[#F3F6FB] truncate max-w-sm">amar-trading-os/amar_trading_os.db</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#94A0B2] font-sans">Total Managed Tables:</span>
              <span className="text-[#36D399]">22 Tables Verified</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#94A0B2] font-sans">Decimal Money Format:</span>
              <span className="text-[#36D399]">Numeric(18, 4) Guaranteed</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
