"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Bell, Clock, Terminal, CheckCircle2 } from "lucide-react";
import { NavTab } from "./Sidebar";

interface TopStatusBarProps {
  onSelectTab: (tab: NavTab) => void;
  unreadCount?: number;
}

export const TopStatusBar: React.FC<TopStatusBarProps> = ({ onSelectTab, unreadCount = 0 }) => {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      // Formatted in IST (Asia/Kolkata)
      const options: Intl.DateTimeFormatOptions = {
        timeZone: "Asia/Kolkata",
        hour12: false,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        year: "numeric",
        month: "short",
        day: "2-digit",
      };
      setCurrentTime(new Intl.DateTimeFormat("en-IN", options).format(now));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-14 bg-terminal-surface border-b border-terminal-border px-6 flex items-center justify-between fixed top-0 right-0 left-64 z-20">
      {/* Welcome Banner */}
      <div className="flex items-center space-x-3">
        <h2 className="text-xs font-medium text-terminal-primary flex items-center gap-1.5">
          <span>Hello Amar 👋</span>
          <span className="text-terminal-muted font-normal">Welcome to your trading world.</span>
        </h2>
      </div>

      {/* Center Persistent Safety Banner */}
      <div className="flex items-center space-x-2 px-3 py-1 bg-terminal-card border border-terminal-border rounded-full shadow-inner">
        <ShieldCheck className="w-3.5 h-3.5 text-terminal-emerald" />
        <span className="text-[11px] font-semibold text-terminal-emerald tracking-wide uppercase font-mono">
          READ-ONLY MODE — LIVE EXECUTION DISABLED
        </span>
      </div>

      {/* Right Controls: Time, Notifications, MT5 Status */}
      <div className="flex items-center space-x-3">
        {/* Economic News Radar Pill */}
        <div
          onClick={() => onSelectTab("calendar")}
          className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 bg-terminal-emerald/10 hover:bg-terminal-emerald/20 border border-terminal-emerald/30 rounded cursor-pointer transition text-[11px] font-mono text-terminal-emerald"
          title="Click to view Economic Calendar & News Blackout Windows"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-terminal-emerald animate-pulse"></span>
          <span>News Radar: Clear Window</span>
        </div>

        {/* Fleet Live Quick Link */}
        <div
          onClick={() => onSelectTab("fleet")}
          className="flex items-center space-x-1.5 px-2.5 py-1 bg-terminal-blue/10 hover:bg-terminal-blue/20 border border-terminal-blue/30 rounded cursor-pointer transition text-[11px] font-mono text-terminal-blue"
          title="Click to view Fleet Command"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-terminal-blue animate-ping"></span>
          <span>Fleet: 6 Bots Active</span>
        </div>

        {/* Terminal Ping Status */}
        <div
          onClick={() => onSelectTab("sync")}
          className="flex items-center space-x-1.5 px-2.5 py-1 bg-terminal-card hover:bg-terminal-hover border border-terminal-borderSubtle rounded cursor-pointer transition text-[11px] font-mono text-terminal-muted hover:text-terminal-primary"
          title="Click to view MT5 Read-Only Status"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-terminal-emerald"></span>
          <span>NYS Markets Live</span>
        </div>

        {/* Time (Asia/Kolkata) */}
        <div className="flex items-center space-x-1.5 text-terminal-muted text-xs font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span>{currentTime || "IST (UTC+5:30)"}</span>
        </div>

        {/* Notification Bell */}
        <button
          onClick={() => onSelectTab("notifications")}
          className="relative p-1.5 rounded-md hover:bg-terminal-card text-terminal-muted hover:text-terminal-primary transition"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 bg-terminal-rose text-white text-[9px] font-mono rounded-full flex items-center justify-center font-bold">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};

