"use client";

import React, { useState, useEffect } from "react";
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Info,
  RefreshCw,
  Check,
} from "lucide-react";
import { NotificationItem } from "@/types";
import { fetchApi } from "@/lib/api";

export const NotificationsView: React.FC = () => {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetchApi<NotificationItem[]>("/notifications");
      setNotifications(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkRead = async (id: string) => {
    try {
      await fetchApi(`/notifications/${id}/read`, { method: "POST" });
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
      );
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="p-4 rounded-lg bg-terminal-surface border border-terminal-border flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-terminal-primary flex items-center gap-2">
            <Bell className="w-5 h-5 text-terminal-blue" />
            Notifications & System Alerts
          </h2>
          <p className="text-xs text-terminal-muted mt-0.5">
            Real-time event feed for risk alerts, import reconciliation notices, and payout status updates.
          </p>
        </div>

        <button
          onClick={loadNotifications}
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
      ) : notifications.length === 0 ? (
        <div className="text-center py-12 bg-terminal-surface border border-terminal-border rounded-lg">
          <p className="text-sm text-terminal-muted">No notifications recorded.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 rounded-lg border transition flex items-start justify-between gap-4 ${
                n.is_read
                  ? "bg-terminal-surface/60 border-terminal-borderSubtle opacity-80"
                  : "bg-terminal-surface border-terminal-border shadow-sm"
              }`}
            >
              <div className="flex items-start space-x-3">
                <div
                  className={`p-2 rounded mt-0.5 ${
                    n.severity === "CRITICAL"
                      ? "bg-terminal-rose/20 text-terminal-rose"
                      : n.severity === "WARNING"
                      ? "bg-terminal-amber/20 text-terminal-amber"
                      : "bg-terminal-blue/20 text-terminal-blue"
                  }`}
                >
                  {n.severity === "CRITICAL" || n.severity === "WARNING" ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : (
                    <Info className="w-4 h-4" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <h4 className="text-xs font-semibold text-terminal-primary">{n.title}</h4>
                    <span className="px-1.5 py-0.2 rounded text-[9px] font-mono bg-terminal-card border border-terminal-borderSubtle text-terminal-muted">
                      {n.category}
                    </span>
                    {!n.is_read && (
                      <span className="w-2 h-2 rounded-full bg-terminal-blue"></span>
                    )}
                  </div>
                  <p className="text-xs text-terminal-muted">{n.message}</p>
                  <p className="text-[10px] text-terminal-muted font-mono">{new Date(n.created_at).toLocaleString()}</p>
                </div>
              </div>

              {!n.is_read && (
                <button
                  onClick={() => handleMarkRead(n.id)}
                  className="px-2.5 py-1 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-[11px] text-terminal-muted hover:text-terminal-primary flex items-center space-x-1"
                >
                  <Check className="w-3 h-3" />
                  <span>Mark read</span>
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

