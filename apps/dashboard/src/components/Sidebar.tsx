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
  Sparkles,
  Zap,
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

interface NavItem {
  id: NavTab;
  label: string;
  icon: any;
  badge?: string;
  badgeColor?: "blue" | "emerald" | "amber" | "purple";
  count?: number;
}

interface NavSection {
  title: string;
  items: NavItem[];
}

export const Sidebar: React.FC<SidebarProps> = ({ currentTab, onSelectTab, unreadCount = 0 }) => {
  const sections: NavSection[] = [
    {
      title: "COMMAND CENTER",
      items: [
        { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
        { id: "journey", label: "Prop Firm Journey", icon: Compass, badge: "ROI", badgeColor: "purple" },
        { id: "fleet", label: "Fleet Command (6 Bots)", icon: Radio, badge: "Live", badgeColor: "blue" },
        { id: "accounts", label: "Accounts & Challenges", icon: Layers },
      ],
    },
    {
      title: "OPERATIONS & DEALS",
      items: [
        { id: "prop-firms", label: "Prop Partners & Deals", icon: Building2, badge: "Deals", badgeColor: "amber" },
        { id: "journal", label: "Trade Journal", icon: BookOpen },
        { id: "sync", label: "Fleet Sync & Data Hub", icon: RefreshCw, badge: "Auto", badgeColor: "blue" },
        { id: "risk", label: "Risk Guardian", icon: ShieldAlert, badge: "Advisory" },
      ],
    },
    {
      title: "FINANCE & COMPLIANCE",
      items: [
        { id: "payouts", label: "Payout Manager", icon: ArrowDownLeft },
        { id: "tax", label: "Income Tax Hub", icon: Receipt, badge: "₹0 Tax", badgeColor: "emerald" },
        { id: "expenses", label: "Expenses & Ledger", icon: Wallet },
      ],
    },
    {
      title: "QUANT LAB & SYSTEM",
      items: [
        { id: "strategies", label: "Strategy Lab", icon: FlaskConical },
        { id: "market", label: "Market Workspace", icon: CandlestickChart },
        { id: "calendar", label: "Events & Deadlines", icon: Calendar },
        { id: "notifications", label: "Notifications", icon: Bell, count: unreadCount },
        { id: "ai-analyst", label: "Quant Diagnostics", icon: Bot, badge: "Local" },
        { id: "settings", label: "Settings & Safety", icon: Settings },
      ],
    },
  ];

  const getBadgeClass = (color?: string) => {
    switch (color) {
      case "emerald":
        return "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30";
      case "amber":
        return "bg-amber-500/20 text-amber-400 border border-amber-500/30";
      case "purple":
        return "bg-purple-500/20 text-purple-400 border border-purple-500/30";
      case "blue":
      default:
        return "bg-cyan-500/20 text-cyan-400 border border-cyan-500/30";
    }
  };

  return (
    <aside className="w-64 bg-terminal-surface/90 backdrop-blur-xl border-r border-indigo-500/15 flex flex-col h-screen fixed left-0 top-0 select-none z-30 shadow-2xl">
      {/* Brand Header */}
      <div className="p-4 border-b border-indigo-500/15 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 via-indigo-600 to-purple-600 p-[1px] shadow-glow-cyan flex items-center justify-center">
            <div className="w-full h-full bg-terminal-surface rounded-[11px] flex items-center justify-center">
              <span className="font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-300 font-mono text-base">
                A
              </span>
            </div>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-wide text-terminal-primary flex items-center gap-1.5">
              Amar Trading OS
            </h1>
            <p className="text-[10px] text-cyan-400/80 font-mono tracking-wider uppercase font-semibold">
              QUANT TERMINAL 2.0
            </p>
          </div>
        </div>
      </div>

      {/* Navigation Sections */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {sections.map((sec) => (
          <div key={sec.title} className="space-y-1">
            <p className="px-3 text-[10px] font-mono uppercase tracking-wider text-terminal-muted/60 font-bold mb-1.5">
              {sec.title}
            </p>
            {sec.items.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-all group ${
                    isActive
                      ? "bg-gradient-to-r from-cyan-500/15 via-indigo-500/15 to-transparent text-cyan-300 border border-cyan-500/30 shadow-sm shadow-cyan-500/10 font-semibold"
                      : "text-terminal-muted hover:text-terminal-primary hover:bg-terminal-card/60"
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                        isActive
                          ? "bg-cyan-500/20 text-cyan-400 shadow-glow-cyan"
                          : "text-terminal-muted group-hover:text-cyan-400 group-hover:bg-terminal-card"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className="truncate">{item.label}</span>
                  </div>

                  <div className="flex items-center space-x-1 shrink-0">
                    {item.count ? (
                      <span className="px-1.5 py-0.5 bg-terminal-rose/20 text-terminal-rose border border-terminal-rose/40 rounded-full text-[10px] font-mono font-bold">
                        {item.count}
                      </span>
                    ) : null}
                    {item.badge ? (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold ${getBadgeClass(
                          item.badgeColor
                        )}`}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {/* Safety Status Pill */}
      <div className="p-3 border-t border-indigo-500/15 bg-terminal-bg/80 backdrop-blur-md">
        <div className="p-2.5 rounded-xl border border-indigo-500/20 bg-terminal-card/60 flex items-center space-x-2.5 shadow-inner">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
            <Lock className="w-3.5 h-3.5" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center space-x-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <p className="text-[10px] font-bold text-terminal-primary truncate">
                READ-ONLY ENFORCED
              </p>
            </div>
            <p className="text-[9px] text-terminal-muted truncate font-mono">
              Live Exec Disabled • Localhost
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};
