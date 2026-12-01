"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  Bell,
  Search,
  Clock,
  Radio,
  Activity,
  X,
  LayoutDashboard,
  Wallet,
  Shield,
  BookOpen,
  LineChart,
  FlaskConical,
  Banknote,
  Settings,
  Compass,
  Receipt,
  RefreshCw,
  ArrowRight,
  TrendingUp,
  Tag,
  Building2,
  Eye,
  EyeOff,
  Menu,
} from "lucide-react";
import { NavTab } from "./Sidebar";
import { useAppStore } from "@/context/AppStoreContext";

interface TopStatusBarProps {
  onSelectTab: (tab: NavTab) => void;
  unreadCount?: number;
  isSidebarCollapsed?: boolean;
  onOpenMobileMenu?: () => void;
}

function getMarketSessionInfo() {
  const now = new Date();
  const utcHour = now.getUTCHours();
  const utcMin = now.getUTCMinutes();
  const totalUtcMin = utcHour * 60 + utcMin;

  // NY Reset is 22:00 UTC (17:00 EST)
  let minsToReset = 22 * 60 - totalUtcMin;
  if (minsToReset <= 0) minsToReset += 24 * 60;
  const rh = Math.floor(minsToReset / 60);
  const rm = minsToReset % 60;
  const countdown = `${String(rh).padStart(2, "0")}h ${String(rm).padStart(2, "0")}m`;

  let session = "ASIAN SESSION";
  let color = "amber";
  if (utcHour >= 8 && utcHour < 13) {
    session = "LONDON OPEN";
    color = "emerald";
  } else if (utcHour >= 13 && utcHour < 17) {
    session = "LONDON / NY OVERLAP";
    color = "emerald";
  } else if (utcHour >= 17 && utcHour < 22) {
    session = "NEW YORK SESSION";
    color = "blue";
  }
  return { session, color, countdown };
}

export const TopStatusBar: React.FC<TopStatusBarProps> = ({
  onSelectTab,
  unreadCount = 0,
  isSidebarCollapsed = false,
  onOpenMobileMenu,
}) => {
  const { isLiveStreaming, currencyMode, setCurrencyMode, showWallets, toggleWallets } = useAppStore();
  const [currentDateFormatted, setCurrentDateFormatted] = useState("");
  const [sessionInfo, setSessionInfo] = useState(() => getMarketSessionInfo());
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const updateClock = () => {
      try {
        const now = new Date();
        setCurrentDateFormatted(
          new Intl.DateTimeFormat("en-GB", {
            weekday: "short",
            day: "numeric",
            month: "short",
            year: "numeric",
          }).format(now)
        );
      } catch {
        // fallback
      }
      setSessionInfo(getMarketSessionInfo());
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  // Keyboard shortcut Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsCommandOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    if (isCommandOpen) {
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setSearchQuery("");
    }
  }, [isCommandOpen]);

  useEffect(() => {
    setActiveIndex(0);
  }, [searchQuery]);

  const commandItems = [
    { id: "dashboard" as NavTab, label: "Dashboard", category: "Core Workspaces", icon: LayoutDashboard, desc: "Executive KPI portfolio overview" },
    { id: "accounts" as NavTab, label: "Accounts Hub", category: "Core Workspaces", icon: Wallet, desc: "Stage cards, profit splits & targets" },
    { id: "risk" as NavTab, label: "Risk Guardian", category: "Core Workspaces", icon: Shield, desc: "Daily loss limits & caution gauge" },
    { id: "journal" as NavTab, label: "Trade Journal", category: "Core Workspaces", icon: BookOpen, desc: "Deal table & screenshot inspection" },
    { id: "analytics" as NavTab, label: "Trade Analytics", category: "Core Workspaces", icon: LineChart, desc: "Win-rate donut & session heatmaps" },
    { id: "strategies" as NavTab, label: "Strategy Lab", category: "Core Workspaces", icon: FlaskConical, desc: "Quantitative edge comparison" },
    { id: "backtesting" as NavTab, label: "Backtesting", category: "Core Workspaces", icon: Search, desc: "Historical simulation & drawdown" },
    { id: "payouts" as NavTab, label: "Payouts & Expenses", category: "Core Workspaces", icon: Banknote, desc: "Financial flow & withdrawal tracker" },
    { id: "journey" as NavTab, label: "Prop Journey Tracker", category: "Quant & Fleet", icon: Compass, desc: "All challenge stages & ROI tracker" },
    { id: "fleet" as NavTab, label: "Live Fleet (6 Bots)", category: "Quant & Fleet", icon: Radio, desc: "Real-time bot engine telemetry" },
    { id: "tax" as NavTab, label: "Tax & Compliance", category: "Quant & Fleet", icon: Receipt, desc: "Section 44ADA & business codes" },
    { id: "sync" as NavTab, label: "MT5 Telemetry Hub", category: "Quant & Fleet", icon: RefreshCw, desc: "MetaTrader 5 gateway connection" },
    { id: "offers" as NavTab, label: "Prop Firm Partners & Offers", category: "Core Workspaces", icon: Building2, desc: "Official broker partners, flash discounts & bot rules" },
    { id: "settings" as NavTab, label: "Settings & System", category: "System", icon: Settings, desc: "Architecture & safety assertions" },
  ];

  const filteredCommands = commandItems.filter(
    (c) =>
      c.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.desc.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <header
        className={`h-16 bg-[#080C14]/90 backdrop-blur-md border-b border-[#1E293B] px-4 sm:px-6 flex items-center justify-between fixed top-0 right-0 left-0 ${
          isSidebarCollapsed ? "lg:left-16" : "lg:left-64"
        } z-20 shadow-[0_4px_20px_rgba(0,0,0,0.4)] transition-all duration-300 ease-in-out`}
      >
        {/* Welcome Greeting & Live Market Badge */}
        <div className="flex items-center space-x-3 shrink-0 min-w-0">
          {onOpenMobileMenu && (
            <button
              onClick={onOpenMobileMenu}
              className="lg:hidden p-2 rounded-xl bg-[#0F1623] border border-[#1E293B] text-[#94A3B8] hover:text-[#F8FAFC] transition"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
          )}
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xs sm:text-sm font-bold text-[#F8FAFC] tracking-tight shrink-0">
                Amar Trading OS
              </h2>
              {/* Live Session Pill */}
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border shrink-0 ${
                  sessionInfo.color === "emerald"
                    ? "bg-[#10B981]/10 text-[#34D399] border-[#10B981]/30"
                    : sessionInfo.color === "blue"
                    ? "bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30"
                    : "bg-[#F59E0B]/10 text-[#FBBF24] border-[#F59E0B]/30"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                    sessionInfo.color === "emerald"
                      ? "bg-[#10B981]"
                      : sessionInfo.color === "blue"
                      ? "bg-[#38BDF8]"
                      : "bg-[#F59E0B]"
                  }`}
                />
                {sessionInfo.session}
              </span>
            </div>
            <p className="hidden md:block text-[11px] text-[#64748B] mt-0.5 truncate max-w-[260px] lg:max-w-xs">
              {currentDateFormatted} · 6 active prop accounts
            </p>
          </div>

          {/* Live 17:00 EST NY Reset Countdown Pill */}
          <div className="hidden 2xl:flex items-center space-x-1.5 px-3 py-1 rounded-xl bg-[#0F1623] border border-[#1E293B] text-[11px] text-[#94A3B8] shrink-0">
            <Clock className="w-3.5 h-3.5 text-[#F59E0B]" />
            <span>NY Reset:</span>
            <span className="font-mono font-semibold text-[#F8FAFC]">{sessionInfo.countdown}</span>
          </div>
        </div>

        {/* Center Command Bar / Spotlight Search with <kbd>Ctrl+K</kbd> */}
        <div
          onClick={() => setIsCommandOpen(true)}
          className="hidden md:flex items-center flex-1 max-w-xs xl:max-w-sm 2xl:max-w-md mx-4 px-3.5 py-1.5 rounded-xl bg-[#070D18] border border-[#1E293B] hover:border-[#38BDF8] cursor-pointer transition-all shadow-inner group min-w-0"
        >
          <Search className="w-4 h-4 text-[#94A0B2] group-hover:text-[#38BDF8] shrink-0 mr-2.5 transition" />
          <span className="text-xs text-[#94A0B2] group-hover:text-[#F8FAFC] flex-1 truncate transition">
            Search workspaces, symbols (Ctrl+K)...
          </span>
          <kbd className="hidden lg:inline-block px-1.5 py-0.5 rounded-md bg-[#0B1322] text-[10px] font-mono font-semibold text-[#94A0B2] border border-[#1E293B] group-hover:border-[#38BDF8]/50 transition shrink-0 ml-1">
            Ctrl+K
          </kbd>
        </div>

        {/* Right Controls with Responsive Scaling */}
        <div className="flex items-center space-x-2 sm:space-x-3 shrink-0">
          {/* Quick Action Shortcuts */}
          <div className="hidden lg:flex items-center space-x-1.5 xl:space-x-2 shrink-0">
            <button
              onClick={() => onSelectTab("journal")}
              className="px-3 py-1.5 rounded-xl bg-[#070D18] hover:bg-[#1E293B] border border-[#1E293B] text-xs font-semibold text-[#F8FAFC] hover:border-[#38BDF8] transition flex items-center gap-1.5 shrink-0 shadow-sm"
              title="Record Trade"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#38BDF8] shrink-0" />
              <span className="hidden xl:inline">Record Trade</span>
            </button>
            <button
              onClick={() => onSelectTab("accounts")}
              className="px-3 py-1.5 rounded-xl bg-[#2563EB]/15 hover:bg-[#2563EB]/25 border border-[#3B82F6]/40 text-xs font-semibold text-[#60A5FA] transition flex items-center gap-1.5 shrink-0 shadow-[0_0_12px_rgba(37,99,235,0.25)]"
              title="Add Account"
            >
              <Wallet className="w-3.5 h-3.5 shrink-0 text-[#38BDF8]" />
              <span className="hidden xl:inline">Add Account</span>
            </button>
          </div>

          {/* Universal Currency Toggle Pill (Dual / INR / USD) */}
          <div className="hidden sm:flex items-center p-0.5 rounded-xl bg-[#070D18] border border-[#1E293B] text-[11px] font-mono font-bold shadow-inner">
            <button
              onClick={() => setCurrencyMode("DUAL")}
              className={`px-2 py-1 rounded-lg transition ${
                currencyMode === "DUAL"
                  ? "bg-[#2563EB] text-white shadow-[0_0_10px_rgba(37,99,235,0.4)]"
                  : "text-[#94A0B2] hover:text-[#F8FAFC]"
              }`}
              title="Dual Currency Mode ($ and ₹)"
            >
              Dual ($/₹)
            </button>
            <button
              onClick={() => setCurrencyMode("INR")}
              className={`px-2 py-1 rounded-lg transition ${
                currencyMode === "INR"
                  ? "bg-[#10B981] text-white shadow-[0_0_10px_rgba(16,185,129,0.4)]"
                  : "text-[#94A0B2] hover:text-[#F8FAFC]"
              }`}
              title="Indian Rupees (₹85.50)"
            >
              INR (₹)
            </button>
            <button
              onClick={() => setCurrencyMode("USD")}
              className={`px-2 py-1 rounded-lg transition ${
                currencyMode === "USD"
                  ? "bg-[#38BDF8] text-[#070D18] font-black shadow-[0_0_10px_rgba(56,189,248,0.4)]"
                  : "text-[#94A0B2] hover:text-[#F8FAFC]"
              }`}
              title="US Dollars ($)"
            >
              USD ($)
            </button>
          </div>

          {/* Privacy Toggle (Hide/Show Wallets) */}
          <button
            onClick={toggleWallets}
            className="p-1.5 rounded-xl bg-[#070D18] hover:bg-[#1E293B] border border-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] transition shrink-0"
            title={showWallets ? "Hide sensitive balances" : "Reveal sensitive balances"}
          >
            {showWallets ? <EyeOff className="w-4 h-4 text-[#F43F5E]" /> : <Eye className="w-4 h-4 text-[#38BDF8]" />}
          </button>

          {/* MT5 Connected Badge matching Screenshot style & SSE Stream Pill */}
          <div
            onClick={() => onSelectTab("sync")}
            className="flex items-center space-x-2 px-3 py-1.5 rounded-full bg-[#070D18] border border-[#10B981]/50 shadow-[0_0_15px_rgba(16,185,129,0.25)] cursor-pointer hover:border-[#10B981] transition shrink-0"
            title={isLiveStreaming ? "MT5 Live Telemetry Stream Active (SSE)" : "MT5 Connected (Read-Only Safety Lock)"}
          >
            <span className={`w-2 h-2 rounded-full bg-[#10B981] shadow-sm shadow-[#10B981] ${isLiveStreaming ? "animate-ping" : "animate-pulse"} shrink-0`} />
            <span className="text-xs font-mono font-medium text-[#34D399] whitespace-nowrap">
              MT5: {isLiveStreaming ? "Live Stream" : "Connected"}
            </span>
          </div>

          {/* Notification Bell */}
          <button
            onClick={() => onSelectTab("risk")}
            className="relative p-2 rounded-xl bg-[#070D18] hover:bg-[#1E293B] border border-[#1E293B] text-[#94A0B2] hover:text-[#F8FAFC] transition shrink-0"
            aria-label="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#EF4444] text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-[#080E1A] shadow-[0_0_8px_rgba(239,68,68,0.5)]">
                {unreadCount}
              </span>
            )}
          </button>

          {/* User Avatar Circle with Neon Ring */}
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#2563EB] to-[#38BDF8] border border-[#38BDF8]/60 flex items-center justify-center text-xs font-black text-white shadow-[0_0_12px_rgba(37,99,235,0.4)] cursor-pointer hover:scale-105 transition shrink-0">
            A
          </div>
        </div>
      </header>

      {/* Spotlight Command Palette Modal */}
      {isCommandOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center pt-24 bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => setIsCommandOpen(false)}
        >
          <div
            className="w-full max-w-xl bg-[#151B24] border border-[#293343] rounded-2xl shadow-2xl overflow-hidden ring-1 ring-white/[0.08]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Input Header */}
            <div className="flex items-center px-4 py-3 border-b border-[#1E293B] bg-[#080C14]">
              <Search className="w-5 h-5 text-[#38BDF8] mr-3 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (filteredCommands.length === 0) return;
                  if (e.key === "ArrowDown") {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev + 1) % filteredCommands.length);
                  } else if (e.key === "ArrowUp") {
                    e.preventDefault();
                    setActiveIndex((prev) => (prev - 1 + filteredCommands.length) % filteredCommands.length);
                  } else if (e.key === "Enter") {
                    e.preventDefault();
                    const chosen = filteredCommands[activeIndex];
                    if (chosen) {
                      onSelectTab(chosen.id);
                      setIsCommandOpen(false);
                    }
                  }
                }}
                placeholder="Type a command or jump to workspace..."
                className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none"
              />
              <button
                onClick={() => setIsCommandOpen(false)}
                className="p-1 rounded text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B] transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* List */}
            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filteredCommands.length > 0 ? (
                filteredCommands.map((cmd, idx) => {
                  const Icon = cmd.icon;
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={cmd.id}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        onSelectTab(cmd.id);
                        setIsCommandOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-3 rounded-xl text-left transition group ${
                        isSelected ? "bg-[#1E293B] ring-1 ring-[#38BDF8]/40" : "hover:bg-[#161F30]"
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div
                          className={`w-8 h-8 rounded-lg bg-[#080C14] border flex items-center justify-center transition ${
                            isSelected
                              ? "text-[#38BDF8] border-[#38BDF8]/40"
                              : "text-[#94A3B8] border-[#1E293B] group-hover:text-[#38BDF8]"
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <p
                            className={`text-xs font-semibold transition ${
                              isSelected ? "text-[#38BDF8]" : "text-[#F8FAFC] group-hover:text-[#38BDF8]"
                            }`}
                          >
                            {cmd.label}
                          </p>
                          <p className="text-[10px] text-[#94A3B8]">{cmd.desc}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-[#080C14] text-[#94A3B8] border border-[#1E293B]">
                          {cmd.category}
                        </span>
                        <ArrowRight
                          className={`w-3.5 h-3.5 text-[#38BDF8] transition ${
                            isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                          }`}
                        />
                      </div>
                    </button>
                  );
                })
              ) : (
                <div className="py-8 text-center text-xs text-[#94A0B2]">
                  No matching workspaces or commands found.
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-4 py-2 border-t border-[#293343] bg-[#0B0D12] flex items-center justify-between text-[10px] text-[#94A0B2]">
              <span>Use <kbd className="px-1 py-0.5 rounded bg-[#1C2532] text-[9px] font-mono">↑</kbd> <kbd className="px-1 py-0.5 rounded bg-[#1C2532] text-[9px] font-mono">↓</kbd> to navigate</span>
              <span><kbd className="px-1 py-0.5 rounded bg-[#1C2532] text-[9px] font-mono">ESC</kbd> to close</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
