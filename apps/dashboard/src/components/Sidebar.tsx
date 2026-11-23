"use client";

import React from "react";
import {
  LayoutDashboard,
  Wallet,
  Shield,
  BookOpen,
  LineChart,
  FlaskConical,
  Search,
  Banknote,
  Settings,
  Compass,
  Radio,
  Building2,
  RefreshCw,
  Receipt,
  Layers,
  Sparkles,
  Tag,
  ChevronLeft,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  TrendingUp,
} from "lucide-react";

export type NavTab =
  | "dashboard"
  | "accounts"
  | "risk"
  | "journal"
  | "analytics"
  | "strategies"
  | "backtesting"
  | "payouts"
  | "settings"
  | "journey"
  | "fleet"
  | "tax"
  | "sync"
  | "offers";

interface SidebarProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  unreadCount?: number;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentTab,
  onSelectTab,
  unreadCount = 0,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  // Primary PPT Reference Navigation items
  const primaryNavItems = [
    { id: "dashboard" as NavTab, label: "Dashboard", icon: LayoutDashboard },
    { id: "accounts" as NavTab, label: "Accounts", icon: Wallet, badge: "6" },
    { id: "risk" as NavTab, label: "Risk Center", icon: Shield, badge: "Safe", badgeColor: "green" },
    { id: "journal" as NavTab, label: "Journal", icon: BookOpen },
    { id: "analytics" as NavTab, label: "Analytics", icon: LineChart },
    { id: "strategies" as NavTab, label: "Strategy Lab", icon: FlaskConical },
    { id: "backtesting" as NavTab, label: "Backtesting", icon: Search },
    { id: "payouts" as NavTab, label: "Payouts", icon: Banknote },
    { id: "offers" as NavTab, label: "Prop Firm Partners & Offers", icon: Building2, badge: "Hot", badgeColor: "blue" },
    { id: "settings" as NavTab, label: "Settings", icon: Settings },
  ];

  // Secondary Quant Fleet Modules
  const secondaryNavItems = [
    { id: "journey" as NavTab, label: "Prop Journey Tracker", icon: Compass },
    { id: "fleet" as NavTab, label: "Live Fleet (6 Bots)", icon: Radio, badge: "Active", badgeColor: "blue" },
    { id: "tax" as NavTab, label: "Tax & Compliance", icon: Receipt },
    { id: "sync" as NavTab, label: "MT5 Telemetry Hub", icon: RefreshCw },
  ];

  return (
    <aside
      className={`${
        isCollapsed ? "w-16" : "w-64"
      } bg-[#151B24] border-r border-[#293343] flex flex-col h-screen fixed left-0 top-0 select-none z-30 shadow-2xl transition-all duration-300 ease-in-out`}
    >
      {/* Brand Header matching PPT reference */}
      <div className="p-3.5 border-b border-[#293343] flex flex-col justify-between">
        {isCollapsed ? (
          <div className="flex flex-col items-center gap-2">
            <button
              onClick={onToggleCollapse}
              className="w-9 h-9 rounded-xl bg-[#4F8CFF] hover:bg-[#3D7AEA] flex items-center justify-center text-white shadow-md shadow-[#4F8CFF]/25 ring-1 ring-white/10 transition"
              title="Expand sidebar"
            >
              <svg
                className="w-5 h-5 text-white"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="2" y="5" width="20" height="14" rx="3" />
                <path d="M16 12h.01" />
                <path d="M2 10h20" />
              </svg>
            </button>
            {onToggleCollapse && (
              <button
                onClick={onToggleCollapse}
                className="p-1 rounded-lg text-[#94A0B2] hover:text-[#F3F6FB] hover:bg-[#1C2532] transition"
                title="Expand sidebar"
              >
                <PanelLeftOpen className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5 overflow-hidden">
              {/* Luminous Rising Trend Chart Icon */}
              <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#3B82F6] flex items-center justify-center text-white shadow-lg shadow-[#3B82F6]/30 ring-1 ring-white/20">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <div className="overflow-hidden transition-opacity duration-200">
                <div className="flex items-center gap-1.5">
                  <span className="text-[13px] font-black tracking-wider text-[#F3F6FB] uppercase">
                    AMAR
                  </span>
                  <span className="text-[13px] font-bold tracking-wide text-[#94A0B2]">
                    TRADING OS
                  </span>
                </div>
                <p className="text-[10px] text-[#94A0B2] font-medium leading-tight truncate">
                  Trade Smart. Grow Bigger.
                </p>
              </div>
            </div>

            {/* Peacock Feather Accent */}
            <div className="shrink-0 flex items-center gap-1">
              <svg className="w-6 h-8 drop-shadow-[0_0_8px_rgba(6,182,212,0.6)]" viewBox="0 0 40 50" fill="none">
                <path d="M20 48 C18 35 15 25 10 15 C8 11 12 5 20 2 C28 5 32 11 30 15 C25 25 22 35 20 48 Z" fill="url(#feather_grad)" stroke="#38BDF8" strokeWidth="1" />
                <ellipse cx="20" cy="14" rx="6" ry="8" fill="#0D9488" />
                <circle cx="20" cy="14" r="4.5" fill="#1D4ED8" />
                <circle cx="20" cy="14" r="2" fill="#F59E0B" />
                <path d="M20 48 L20 18" stroke="#FDE047" strokeWidth="1.2" strokeLinecap="round" />
                <path d="M14 22 L8 20 M26 22 L32 20 M15 28 L9 27 M25 28 L31 27 M16 35 L11 35 M24 35 L29 35" stroke="#34D399" strokeWidth="0.8" />
                <defs>
                  <linearGradient id="feather_grad" x1="0" y1="0" x2="40" y2="50" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#0284C7" />
                    <stop offset="0.5" stopColor="#059669" />
                    <stop offset="1" stopColor="#D97706" />
                  </linearGradient>
                </defs>
              </svg>

              {onToggleCollapse && (
                <button
                  onClick={onToggleCollapse}
                  className="p-1 rounded-lg text-[#94A0B2] hover:text-[#F3F6FB] hover:bg-[#1C2532] transition"
                  title="Collapse sidebar"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Sync Status Read-Only Pill matching PPT */}
        {!isCollapsed && (
          <div className="mt-3.5 px-3 py-2 rounded-lg bg-[#0B0D12] border border-[#293343] flex items-center justify-between">
            <div>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#36D399] animate-pulse" />
                <span className="text-[9px] font-bold text-[#F3F6FB] uppercase tracking-wider">
                  SYNC: READ-ONLY
                </span>
              </div>
              <p className="text-[9px] text-[#94A0B2] mt-0.5">Last sync 2 min ago</p>
            </div>
            <span className="px-1.5 py-0.5 rounded text-[8px] font-mono font-bold bg-[#FF647C]/15 text-[#FF647C] border border-[#FF647C]/30">
              EXEC OFF
            </span>
          </div>
        )}
      </div>

      {/* Primary Navigation matching PPT Slides */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-1">
        {!isCollapsed && (
          <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748B]">
            Core Workspaces
          </div>
        )}
        {primaryNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={isCollapsed ? item.label : undefined}
              className={`w-full flex items-center ${
                isCollapsed ? "justify-center px-0 py-2.5" : "justify-between px-3 py-2"
              } rounded-lg text-[13px] transition-all group relative ${
                isActive
                  ? "bg-gradient-to-r from-[#4F8CFF]/20 via-[#4F8CFF]/10 to-transparent text-[#F3F6FB] font-semibold border-l-2 border-[#4F8CFF] shadow-sm shadow-[#4F8CFF]/10 ring-1 ring-white/[0.04]"
                  : "text-[#94A0B2] hover:text-[#F3F6FB] hover:bg-[#1C2532]/60 font-medium"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    isActive
                      ? "text-[#4F8CFF]"
                      : "text-[#94A0B2] group-hover:text-[#F3F6FB]"
                  }`}
                />
                {!isCollapsed && <span>{item.label}</span>}
              </div>

              {!isCollapsed && item.badge && (
                <span
                  className={`px-1.5 py-0.2 rounded text-[10px] font-mono font-semibold ${
                    item.badgeColor === "green"
                      ? "bg-[#36D399]/15 text-[#36D399] border border-[#36D399]/30"
                      : "bg-[#293343] text-[#94A0B2]"
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Secondary Modules */}
        {!isCollapsed ? (
          <div className="pt-4 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-[#64748B]">
            Quant & Fleet Hub
          </div>
        ) : (
          <div className="my-2 border-t border-[#293343]/60" />
        )}
        {secondaryNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              title={isCollapsed ? item.label : undefined}
              className={`w-full flex items-center ${
                isCollapsed ? "justify-center px-0 py-2" : "justify-between px-3 py-1.5"
              } rounded-lg text-xs transition-all group relative ${
                isActive
                  ? "bg-gradient-to-r from-[#A78BFA]/20 via-[#A78BFA]/10 to-transparent text-[#F3F6FB] font-semibold border-l-2 border-[#A78BFA] shadow-sm shadow-[#A78BFA]/10 ring-1 ring-white/[0.04]"
                  : "text-[#94A0B2] hover:text-[#F3F6FB] hover:bg-[#1C2532]/40 font-medium"
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon
                  className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                    isActive ? "text-[#A78BFA]" : "text-[#94A0B2] group-hover:text-[#F3F6FB]"
                  }`}
                />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </div>
              {!isCollapsed && item.badge && (
                <span className="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-[#4F8CFF]/15 text-[#4F8CFF] border border-[#4F8CFF]/30">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Safety Compliance Footer */}
      <div className="p-3 border-t border-[#293343] bg-[#0B0D12]">
        <div className="flex items-center justify-between text-[11px] text-[#94A0B2]">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#36D399]" />
            {!isCollapsed && <span>Localhost 127.0.0.1</span>}
          </span>
          {!isCollapsed && <span className="font-mono text-[10px]">v0.1 PPT UI</span>}
        </div>
      </div>
    </aside>
  );
};
