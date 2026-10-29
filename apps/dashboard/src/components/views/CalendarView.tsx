"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  AlertTriangle,
  Info,
  Layers,
  ArrowDownLeft,
  RefreshCw,
} from "lucide-react";
import { CalendarEvent } from "@/types";
import { fetchApi } from "@/lib/api";

export const CalendarView: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);

  const loadEvents = async () => {
    try {
      setLoading(true);
      const res = await fetchApi<CalendarEvent[]>("/calendar");
      setEvents(res);
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvents();
  }, []);

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-lg bg-terminal-surface border border-terminal-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <CalendarIcon className="w-5 h-5 text-terminal-blue" />
            Events, Catalysts & Prop Deadlines
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Key tier-1 economic events on Gold (PCE, NFP, FOMC) and challenge evaluation period conclusions.
          </p>
        </div>

        <button
          onClick={loadEvents}
          className="px-3 py-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-xs text-terminal-muted flex items-center space-x-1.5"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
        </div>
      ) : (
        <div className="space-y-3">
          {events.map((ev) => {
            const isEconomic = ev.category === "ECONOMIC_EVENT";
            const isDeadline = ev.category === "CHALLENGE_DEADLINE";
            const isCritical = ev.severity === "CRITICAL";
            const isWarning = ev.severity === "WARNING";

            return (
              <div
                key={ev.id}
                className={`p-4 rounded-lg border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                  isCritical
                    ? "bg-terminal-rose/10 border-terminal-rose/40"
                    : isWarning
                    ? "bg-terminal-amber/10 border-terminal-amber/40"
                    : "bg-terminal-surface border-terminal-border"
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div
                    className={`p-2 rounded mt-0.5 ${
                      isEconomic
                        ? "bg-terminal-blue/20 text-terminal-blue"
                        : isDeadline
                        ? "bg-terminal-amber/20 text-terminal-amber"
                        : "bg-terminal-emerald/20 text-terminal-emerald"
                    }`}
                  >
                    {isEconomic ? <Clock className="w-4 h-4" /> : isDeadline ? <Layers className="w-4 h-4" /> : <ArrowDownLeft className="w-4 h-4" />}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center space-x-2">
                      <h4 className="text-sm font-semibold text-terminal-primary">{ev.title}</h4>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-terminal-card text-terminal-muted uppercase border border-terminal-borderSubtle">
                        {ev.category}
                      </span>
                    </div>
                    <p className="text-xs text-terminal-muted">{ev.description}</p>
                    {ev.account_label && (
                      <p className="text-[11px] text-terminal-blue font-mono">Account: {ev.account_label}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3 text-xs font-mono sm:text-right">
                  <div>
                    <div className="text-terminal-primary font-bold">{ev.date}</div>
                    <span
                      className={`text-[10px] ${
                        isCritical
                          ? "text-terminal-rose font-bold"
                          : isWarning
                          ? "text-terminal-amber font-semibold"
                          : "text-terminal-muted"
                      }`}
                    >
                      {ev.severity} PRIORITY
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

