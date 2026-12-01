"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { API_ORIGIN } from "@/lib/api";

export type CurrencyMode = "DUAL" | "INR" | "USD";

export interface AccountTelemetry {
  accountId: string;
  equity: number;
  balance: number;
  floatingPnl: number;
  timestamp: string;
}

export interface AppStoreContextType {
  // Currency & Financial Config
  currencyMode: CurrencyMode;
  setCurrencyMode: (mode: CurrencyMode) => void;
  fxRate: number;
  setFxRate: (rate: number) => void;
  
  // Privacy & Wallets
  showWallets: boolean;
  setShowWallets: (show: boolean) => void;
  toggleWallets: () => void;

  // Real-time Telemetry & Stream Status
  isLiveStreaming: boolean;
  lastTelemetryPing: string | null;
  latestTelemetry: Record<string, AccountTelemetry>;

  // Financial Formatting Utility
  formatCurrency: (usdVal: number, overrideMode?: CurrencyMode) => {
    primary: string;
    secondary?: string;
  };
}

const AppStoreContext = createContext<AppStoreContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY_CURRENCY = "amar_trading_os_currency_mode";
const LOCAL_STORAGE_KEY_SHOW_WALLETS = "amar_trading_os_show_wallets";
const DEFAULT_FX_RATE = 85.50; // Pegged institutional rate from Prop_Firm_Journey_Tracker.xlsx

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [currencyMode, setCurrencyModeState] = useState<CurrencyMode>("DUAL");
  const [fxRate, setFxRate] = useState<number>(DEFAULT_FX_RATE);
  const [showWallets, setShowWalletsState] = useState<boolean>(true);
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(false);
  const [lastTelemetryPing, setLastTelemetryPing] = useState<string | null>(null);
  const [latestTelemetry, setLatestTelemetry] = useState<Record<string, AccountTelemetry>>({});

  // Initialize from LocalStorage
  useEffect(() => {
    try {
      const savedCurrency = localStorage.getItem(LOCAL_STORAGE_KEY_CURRENCY) as CurrencyMode | null;
      if (savedCurrency && ["DUAL", "INR", "USD"].includes(savedCurrency)) {
        setCurrencyModeState(savedCurrency);
      }
      const savedWallets = localStorage.getItem(LOCAL_STORAGE_KEY_SHOW_WALLETS);
      if (savedWallets !== null) {
        setShowWalletsState(savedWallets === "true");
      }
    } catch {
      // LocalStorage unavailable (e.g. SSR or incognito guard)
    }
  }, []);

  const setCurrencyMode = (mode: CurrencyMode) => {
    setCurrencyModeState(mode);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_CURRENCY, mode);
    } catch {
      // Ignore
    }
  };

  const setShowWallets = (show: boolean) => {
    setShowWalletsState(show);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY_SHOW_WALLETS, String(show));
    } catch {
      // Ignore
    }
  };

  const toggleWallets = () => {
    setShowWallets(!showWallets);
  };

  // SSE Real-time Telemetry Stream Connection
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let reconnectTimer: NodeJS.Timeout | null = null;

    const connectSSE = () => {
      try {
        const streamUrl = `${API_ORIGIN}/api/v1/stream/telemetry`;
        eventSource = new EventSource(streamUrl);

        eventSource.onopen = () => {
          setIsLiveStreaming(true);
        };

        eventSource.addEventListener("telemetry", (event: MessageEvent) => {
          try {
            const data = JSON.parse(event.data);
            setLastTelemetryPing(new Date().toLocaleTimeString());
            if (data.accounts && Array.isArray(data.accounts)) {
              setLatestTelemetry((prev) => {
                const next = { ...prev };
                for (const acc of data.accounts) {
                  next[acc.accountId] = acc;
                }
                return next;
              });
            }
          } catch {
            // parse error
          }
        });

        eventSource.onerror = () => {
          setIsLiveStreaming(false);
          if (eventSource) {
            eventSource.close();
            eventSource = null;
          }
          // Retry connection after 5 seconds
          reconnectTimer = setTimeout(connectSSE, 5000);
        };
      } catch {
        setIsLiveStreaming(false);
      }
    };

    connectSSE();

    return () => {
      if (eventSource) {
        eventSource.close();
      }
      if (reconnectTimer) {
        clearTimeout(reconnectTimer);
      }
    };
  }, []);

  // Universal formatting function
  const formatCurrency = (usdVal: number, overrideMode?: CurrencyMode) => {
    const activeMode = overrideMode || currencyMode;
    const inrVal = usdVal * fxRate;
    const isNegative = usdVal < 0;
    const absUsd = Math.abs(usdVal);
    const absInr = Math.abs(inrVal);

    const sign = isNegative ? "-" : "";

    const usdFormatted = `${sign}$${absUsd.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    const inrFormatted = `${sign}₹${absInr.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

    if (activeMode === "INR") {
      return { primary: inrFormatted };
    }
    if (activeMode === "USD") {
      return { primary: usdFormatted };
    }
    // DUAL mode: Primary USD, Secondary INR
    return {
      primary: usdFormatted,
      secondary: `(${inrFormatted})`,
    };
  };

  return (
    <AppStoreContext.Provider
      value={{
        currencyMode,
        setCurrencyMode,
        fxRate,
        setFxRate,
        showWallets,
        setShowWallets,
        toggleWallets,
        isLiveStreaming,
        lastTelemetryPing,
        latestTelemetry,
        formatCurrency,
      }}
    >
      {children}
    </AppStoreContext.Provider>
  );
}

export function useAppStore(): AppStoreContextType {
  const context = useContext(AppStoreContext);
  if (!context) {
    throw new Error("useAppStore must be used within an AppStoreProvider");
  }
  return context;
}
