"use client";

import React, { useEffect, useState } from "react";
import { Bell, Clock } from "lucide-react";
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
    <header className="h-16 bg-terminal-surface/85 backdrop-blur-xl border-b border-indigo-500/15 px-6 flex items-center justify-between fixed top-0 right-0 left-64 z-20 shadow-sm">
      {/* User Greeting - Clean & Minimal */}
      <div className="flex items-center space-x-3">
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white font-bold text-xs shadow-glow-cyan">
          A
        </div>
        <div>
          <h2 className="text-xs font-bold text-terminal-primary leading-tight">
            Hello Amar
          </h2>
          <p className="text-[10px] text-terminal-muted font-mono">
            Prop &amp; Quant Terminal
          </p>
        </div>
      </div>

      {/* Right Controls: Minimal Time & Notifications */}
      <div className="flex items-center space-x-3">
        {/* Time (Asia/Kolkata) */}
        <div className="flex items-center space-x-1.5 px-3 py-1.5 text-terminal-muted text-xs font-mono bg-terminal-card/40 rounded-xl border border-indigo-500/10">
          <Clock className="w-3.5 h-3.5 text-cyan-400" />
          <span>{currentTime || "IST (UTC+5:30)"}</span>
        </div>

        {/* Notification Bell */}
        <button
          onClick={() => onSelectTab("notifications")}
          className="relative p-2 rounded-xl bg-terminal-card/60 hover:bg-terminal-card border border-indigo-500/15 text-terminal-muted hover:text-cyan-400 transition"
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
