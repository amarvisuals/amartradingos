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
  // 1. Command Center Section
  const commandNavItems = [
    { id: "dashboard" as NavTab, label: "Dashboard", icon: LayoutDashboard },
    { id: "accounts" as NavTab, label: "Accounts Hub", icon: Wallet, badge: "6", badgeColor: "blue" },
    { id: "risk" as NavTab, label: "Risk Guardian", icon: Shield, badge: "Safe", badgeColor: "green" },
  ];

  // 2. Quant & Execution Section
  const executionNavItems = [
    { id: "journal" as NavTab, label: "Trade Journal", icon: BookOpen },
    { id: "analytics" as NavTab, label: "Trade Analytics", icon: LineChart },
    { id: "strategies" as NavTab, label: "Strategy Lab", icon: FlaskConical },
    { id: "backtesting" as NavTab, label: "Backtesting", icon: Search },
    { id: "fleet" as NavTab, label: "Live Fleet (6 Bots)", icon: Radio, badge: "Active", badgeColor: "blue" },
  ];

  // 3. Treasury & Compliance Section
  const treasuryNavItems = [
    { id: "payouts" as NavTab, label: "Payouts & Expenses", icon: Banknote, badge: "₹12.4k", badgeColor: "green" },
    { id: "offers" as NavTab, label: "Prop Partners & Deals", icon: Building2, badge: "Hot", badgeColor: "amber" },
    { id: "tax" as NavTab, label: "Tax & Compliance", icon: Receipt },
    { id: "sync" as NavTab, label: "MT5 Telemetry Hub", icon: RefreshCw },
    { id: "settings" as NavTab, label: "Settings & System", icon: Settings },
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
            <div className="flex items-center gap-2 min-w-0">
              {/* Luminous Rising Trend Chart Icon */}
              <div className="w-8 h-8 shrink-0 rounded-xl bg-gradient-to-br from-[#2563EB] to-[#3B82F6] flex items-center justify-center text-white shadow-[0_0_15px_rgba(56,189,248,0.35)] border border-[#38BDF8]/40">
                <TrendingUp className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <span className="text-xs font-black tracking-wider text-[#F3F6FB] uppercase">
                    AMAR
                  </span>
                  <span className="text-xs font-extrabold tracking-wider text-[#38BDF8]">
                    TRADING OS
                  </span>
                </div>
                <p className="text-[9px] font-mono text-[#94A0B2] whitespace-nowrap tracking-tight leading-none mt-1">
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

      {/* Clustered Institutional Navigation */}
      <div className="flex-1 overflow-y-auto px-2.5 py-3 space-y-4">
        {/* Section 1: Command Center */}
        <div className="space-y-1">
          {!isCollapsed && (
            <div className="px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#4F8CFF]/90">
              Command Center
            </div>
          )}
          {commandNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? "justify-center px-0 py-2.5" : "justify-between px-3 py-2"
                } rounded-xl text-[13px] transition-all group relative ${
                  isActive
                    ? "bg-[#2563EB]/20 text-[#60A5FA] font-bold border-l-2 border-[#38BDF8] shadow-[0_0_15px_rgba(37,99,235,0.25)] ring-1 ring-[#38BDF8]/20"
                    : "text-[#94A0B2] hover:text-[#F3F6FB] hover:bg-[#1C2532]/70 font-medium"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? "text-[#38BDF8]" : "text-[#94A0B2] group-hover:text-[#F3F6FB]"
                    }`}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && item.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      item.badgeColor === "green"
                        ? "bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30"
                        : "bg-[#2563EB]/20 text-[#60A5FA] border border-[#3B82F6]/30"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Section 2: Quant & Execution */}
        <div className="space-y-1">
          {!isCollapsed ? (
            <div className="pt-2 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#A855F7]/90">
              Quant &amp; Execution
            </div>
          ) : (
            <div className="my-1 border-t border-[#293343]/60" />
          )}
          {executionNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? "justify-center px-0 py-2.5" : "justify-between px-3 py-2"
                } rounded-xl text-[13px] transition-all group relative ${
                  isActive
                    ? "bg-[#8B5CF6]/20 text-[#C4B5FD] font-bold border-l-2 border-[#A855F7] shadow-[0_0_15px_rgba(139,92,246,0.25)] ring-1 ring-[#A855F7]/20"
                    : "text-[#94A0B2] hover:text-[#F3F6FB] hover:bg-[#1C2532]/70 font-medium"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? "text-[#C4B5FD]" : "text-[#94A0B2] group-hover:text-[#F3F6FB]"
                    }`}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && item.badge && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-[#3B82F6]/20 text-[#60A5FA] border border-[#3B82F6]/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Section 3: Treasury & Compliance */}
        <div className="space-y-1">
          {!isCollapsed ? (
            <div className="pt-2 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.14em] text-[#10B981]/90">
              Treasury &amp; System
            </div>
          ) : (
            <div className="my-1 border-t border-[#293343]/60" />
          )}
          {treasuryNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                title={isCollapsed ? item.label : undefined}
                className={`w-full flex items-center ${
                  isCollapsed ? "justify-center px-0 py-2.5" : "justify-between px-3 py-2"
                } rounded-xl text-[13px] transition-all group relative ${
                  isActive
                    ? "bg-[#10B981]/20 text-[#34D399] font-bold border-l-2 border-[#10B981] shadow-[0_0_15px_rgba(16,185,129,0.25)] ring-1 ring-[#10B981]/20"
                    : "text-[#94A0B2] hover:text-[#F3F6FB] hover:bg-[#1C2532]/70 font-medium"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <Icon
                    className={`w-4 h-4 shrink-0 transition-colors ${
                      isActive ? "text-[#34D399]" : "text-[#94A0B2] group-hover:text-[#F3F6FB]"
                    }`}
                  />
                  {!isCollapsed && <span>{item.label}</span>}
                </div>
                {!isCollapsed && item.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                      item.badgeColor === "amber"
                        ? "bg-[#F59E0B]/20 text-[#FCD34D] border border-[#F59E0B]/30"
                        : "bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/30"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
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
