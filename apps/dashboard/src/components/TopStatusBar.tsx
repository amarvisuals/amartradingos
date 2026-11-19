"use client";

import React, { useEffect, useState } from "react";
import { ShieldCheck, Bell, Clock, Terminal, CheckCircle2, Zap, Radio, Globe2 } from "lucide-react";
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
    <header className="h-16 bg-terminal-surface/85 backdrop-blur-xl border-b border-indigo-500/15 px-6 flex items-center justify-between fixed top-0 right-0 left-64 z-20 shadow-md">
      {/* User Greeting & Market Session */}
      <div className="flex items-center space-x-3.5">
        <div className="flex items-center space-x-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-glow-cyan">
            A
          </div>
          <div>
            <h2 className="text-xs font-bold text-terminal-primary flex items-center gap-1.5">
              <span>Hello Amar</span>
              <span className="text-[10px] px-1.5 py-0.2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full font-mono">
                PRO QUANT
              </span>
            </h2>
            <p className="text-[10px] text-terminal-muted flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span>Global Prop Fleet Active</span>
            </p>
          </div>
        </div>
      </div>

      {/* Center Persistent Safety Pill */}
      <div className="hidden md:flex items-center space-x-2 px-3.5 py-1 bg-terminal-card/80 border border-emerald-500/30 rounded-full shadow-inner">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
        <span className="text-[10px] font-bold text-emerald-400 tracking-wider uppercase font-mono">
          READ-ONLY SHIELD ENFORCED
        </span>
      </div>

      {/* Right Controls: Quick Statuses, Time, Alerts */}
      <div className="flex items-center space-x-2.5">
        {/* Economic News Radar Pill */}
        <div
          onClick={() => onSelectTab("calendar")}
          className="hidden xl:flex items-center space-x-1.5 px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 rounded-lg cursor-pointer transition text-[11px] font-mono text-emerald-400 shadow-sm"
          title="Click to view Economic Calendar & News Blackout Windows"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>News Radar: Clear</span>
        </div>

        {/* Fleet Live Quick Link */}
        <div
          onClick={() => onSelectTab("fleet")}
          className="flex items-center space-x-1.5 px-3 py-1 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/30 rounded-lg cursor-pointer transition text-[11px] font-mono text-cyan-400 shadow-sm"
          title="Click to view Fleet Command"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
          <span>Fleet: 6 Bots Live</span>
        </div>

        {/* NYS Markets Live Pill */}
        <div
          onClick={() => onSelectTab("sync")}
          className="hidden sm:flex items-center space-x-1.5 px-3 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/25 rounded-lg cursor-pointer transition text-[11px] font-mono text-indigo-300 shadow-sm"
          title="Click to view MT5 Read-Only Status"
        >
          <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" />
          <span>NYS Markets</span>
        </div>

        {/* Time (Asia/Kolkata) */}
        <div className="flex items-center space-x-1.5 px-2.5 py-1 text-terminal-muted text-xs font-mono bg-terminal-card/40 rounded-lg border border-indigo-500/10">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>{currentTime || "IST (UTC+5:30)"}</span>
        </div>

        {/* Notification Bell */}
        <button
          onClick={() => onSelectTab("notifications")}
          className="relative p-2 rounded-lg bg-terminal-card/60 hover:bg-terminal-card border border-indigo-500/15 text-terminal-muted hover:text-cyan-400 transition"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 w-4 h-4 bg-terminal-rose text-white text-[9px] font-mono rounded-full flex items-center justify-center font-bold shadow-glow-pink">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
};
