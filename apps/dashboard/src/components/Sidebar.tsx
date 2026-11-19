"use client";

import React from "react";
import {
  LayoutDashboard,
  ShieldAlert,
  Wallet,
  ArrowDownLeft,
  FileSpreadsheet,
  RefreshCw,
  FlaskConical,
  CandlestickChart,
  Calendar,
  Bell,
  Bot,
  Settings,
  BookOpen,
  Lock,
  Layers,
  Radio,
  Building2,
  Compass,
  Receipt,
} from "lucide-react";

export type NavTab =
  | "dashboard"
  | "journey"
  | "fleet"
  | "accounts"
  | "prop-firms"
  | "journal"
  | "import"
  | "sync"
  | "risk"
  | "payouts"
  | "tax"
  | "expenses"
  | "strategies"
  | "market"
  | "calendar"
  | "notifications"
  | "ai-analyst"
  | "settings";

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  unreadCount?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab, unreadCount = 0 }) => {
  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "journey", label: "My Prop Firm Journey", icon: Compass, badge: "ROI" },
    { id: "fleet", label: "Fleet Command (6 Bots)", icon: Radio, badge: "Live" },
    { id: "accounts", label: "Accounts & Challenges", icon: Layers },
    { id: "prop-firms", label: "Prop Partners & Deals", icon: Building2, badge: "Deals" },
    { id: "journal", label: "Trade Journal", icon: BookOpen },
    { id: "import", label: "MT5 CSV Import", icon: FileSpreadsheet },
    { id: "sync", label: "MT5 Read-Only Sync", icon: RefreshCw },
    { id: "risk", label: "Risk Guardian", icon: ShieldAlert, badge: "Advisory" },
    { id: "payouts", label: "Payout Manager", icon: ArrowDownLeft },
    { id: "tax", label: "Income Tax Hub", icon: Receipt, badge: "₹0 Tax" },
    { id: "expenses", label: "Expenses & Ledger", icon: Wallet },
    { id: "strategies", label: "Strategy Lab", icon: FlaskConical },
    { id: "market", label: "Market Workspace", icon: CandlestickChart },
    { id: "calendar", label: "Events & Deadlines", icon: Calendar },
    { id: "notifications", label: "Notifications", icon: Bell, count: unreadCount },
    { id: "ai-analyst", label: "Quant Diagnostics", icon: Bot, badge: "Local" },
    { id: "settings", label: "Settings & Safety", icon: Settings },
  ];

  return (
    <aside className="w-64 bg-terminal-surface border-r border-terminal-border flex flex-col h-screen fixed left-0 top-0 select-none z-30">
      {/* Brand Header */}
      <div className="p-4 border-b border-terminal-border flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-terminal-blue/10 border border-terminal-blue/30 flex items-center justify-center font-bold text-terminal-blue font-mono text-lg shadow-sm">
            A
          </div>
          <div>
            <h1 className="text-sm font-semibold tracking-wide text-terminal-primary flex items-center gap-1.5">
              Amar Trading OS
            </h1>
            <p className="text-[10px] text-terminal-muted uppercase tracking-wider font-mono">
              Prop & Quant Terminal
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto px-2 py-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id as NavTab)}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition-all ${
                isActive
                  ? "bg-terminal-card border border-terminal-border text-terminal-blue shadow-inner"
                  : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-card/50"
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <Icon className={`w-4 h-4 ${isActive ? "text-terminal-blue" : "text-terminal-muted"}`} />
                <span>{item.label}</span>
              </div>
              <div className="flex items-center space-x-1">
                {item.count ? (
                  <span className="px-1.5 py-0.2 bg-terminal-rose/20 text-terminal-rose border border-terminal-rose/40 rounded-full text-[10px] font-mono">
                    {item.count}
                  </span>
                ) : null}
                {item.badge ? (
                  <span className="px-1.5 py-0.5 bg-terminal-borderSubtle text-terminal-muted rounded text-[9px] font-mono">
                    {item.badge}
                  </span>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {/* Safety Status Pill */}
      <div className="p-3 border-t border-terminal-border bg-terminal-bg/60">
        <div className="p-2.5 rounded-md border border-terminal-borderSubtle bg-terminal-card/40 flex items-center space-x-2.5">
          <Lock className="w-4 h-4 text-terminal-emerald flex-shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-terminal-emerald animate-pulse"></span>
              <p className="text-[10px] font-semibold text-terminal-primary truncate">
                LIVE EXEC DISABLED
              </p>
            </div>
            <p className="text-[9px] text-terminal-muted truncate font-mono">
              127.0.0.1 Localhost Only
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

