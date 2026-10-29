"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  CandlestickChart,
  RefreshCw,
  Layers,
  ShieldCheck,
  TrendingUp,
  Info,
} from "lucide-react";
import { fetchApi } from "@/lib/api";

interface CandleItem {
  time: number;
  datetime_iso: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface MarketDataResponse {
  symbol: string;
  timeframe: string;
  data_status: string;
  notice: string;
  levels: {
    key_resistance: number;
    key_support: number;
    mid_pivot: number;
    method: string;
  };
  candles: CandleItem[];
}

export const MarketWorkspaceView: React.FC = () => {
  const [symbol, setSymbol] = useState("XAUUSD");
  const [timeframe, setTimeframe] = useState("H1");
  const [marketData, setMarketData] = useState<MarketDataResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const chartContainerRef = useRef<HTMLDivElement>(null);

  const loadCandles = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetchApi<MarketDataResponse>(`/market/candles?symbol=${symbol}&timeframe=${timeframe}&bars=150`);
      setMarketData(res);
    } catch (err: any) {
      setError(err.message || "Failed to load market data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCandles();
  }, [symbol, timeframe]);

  // Initialize Lightweight Charts dynamically in useEffect
  useEffect(() => {
    if (!chartContainerRef.current || !marketData || marketData.candles.length === 0) return;

    let chart: any = null;

    const initChart = async () => {
      try {
        const { createChart, ColorType } = await import("lightweight-charts");

        if (!chartContainerRef.current) return;
        chartContainerRef.current.innerHTML = "";

        chart = createChart(chartContainerRef.current, {
          layout: {
            background: { type: ColorType.Solid, color: "#0B0E14" },
            textColor: "#8E9EB5",
          },
          grid: {
            vertLines: { color: "#161F30" },
            horzLines: { color: "#161F30" },
          },
          timeScale: {
            timeVisible: true,
            secondsVisible: false,
            borderColor: "#23334D",
          },
          rightPriceScale: {
            borderColor: "#23334D",
          },
          crosshair: {
            mode: 1,
          },
          width: chartContainerRef.current.clientWidth,
          height: 480,
        });

        const candleSeries = chart.addCandlestickSeries({
          upColor: "#10B981",
          downColor: "#F43F5E",
          borderVisible: false,
          wickUpColor: "#10B981",
          wickDownColor: "#F43F5E",
        });

        const formattedCandles = marketData.candles.map((c) => ({
          time: c.time as any,
          open: c.open,
          high: c.high,
          low: c.low,
          close: c.close,
        }));

        candleSeries.setData(formattedCandles);

        // Add resistance & support price lines
        if (marketData.levels.key_resistance > 0) {
          candleSeries.createPriceLine({
            price: marketData.levels.key_resistance,
            color: "#F43F5E",
            lineWidth: 1,
            lineStyle: 2, // Dashed
            axisLabelVisible: true,
            title: "RESISTANCE (EST)",
          });
        }

        if (marketData.levels.key_support > 0) {
          candleSeries.createPriceLine({
            price: marketData.levels.key_support,
            color: "#10B981",
            lineWidth: 1,
            lineStyle: 2, // Dashed
            axisLabelVisible: true,
            title: "SUPPORT (EST)",
          });
        }

        chart.timeScale().fitContent();

        const handleResize = () => {
          if (chart && chartContainerRef.current) {
            chart.applyOptions({ width: chartContainerRef.current.clientWidth });
          }
        };

        window.addEventListener("resize", handleResize);

        return () => {
          window.removeEventListener("resize", handleResize);
          if (chart) chart.remove();
        };
      } catch (err) {
        console.error("Chart error:", err);
      }
    };

    initChart();

    return () => {
      if (chart) chart.remove();
    };
  }, [marketData]);

  const lastCandle = marketData?.candles[marketData.candles.length - 1];

  return (
    <div className="space-y-6">
      {/* Title & Timeframe Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg bg-terminal-surface border border-terminal-border">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded bg-terminal-amber/10 text-terminal-amber border border-terminal-amber/30">
            <CandlestickChart className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-lg font-semibold text-terminal-primary">{symbol}</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-card border border-terminal-borderSubtle text-terminal-blue">
                Spot Gold (USD)
              </span>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-terminal-emerald/10 text-terminal-emerald border border-terminal-emerald/30">
                READ-ONLY
              </span>
            </div>
            <p className="text-xs text-terminal-muted font-mono mt-0.5">
              Latest: {lastCandle ? `$${lastCandle.close.toFixed(2)}` : "-"} • Status: {marketData?.data_status}
            </p>
          </div>
        </div>

        {/* Timeframe selector */}
        <div className="flex items-center space-x-2">
          {["M15", "H1", "H4", "D1"].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1 text-xs font-mono rounded transition ${
                timeframe === tf
                  ? "bg-terminal-blue text-white font-bold shadow-sm"
                  : "bg-terminal-card text-terminal-muted hover:text-terminal-primary border border-terminal-borderSubtle"
              }`}
            >
              {tf}
            </button>
          ))}
          <button
            onClick={loadCandles}
            className="p-1.5 bg-terminal-card hover:bg-terminal-hover border border-terminal-border rounded text-terminal-muted"
            title="Refresh data"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Algorithmic Levels Bar */}
      {marketData && (
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-mono">
          <div className="p-3 bg-terminal-surface border border-terminal-border rounded">
            <span className="text-[10px] text-terminal-muted uppercase">Key Resistance Level</span>
            <div className="text-sm font-bold text-terminal-rose mt-0.5">
              ${marketData.levels.key_resistance.toFixed(2)}
            </div>
          </div>
          <div className="p-3 bg-terminal-surface border border-terminal-border rounded">
            <span className="text-[10px] text-terminal-muted uppercase">Median Session Pivot</span>
            <div className="text-sm font-bold text-terminal-blue mt-0.5">
              ${marketData.levels.mid_pivot.toFixed(2)}
            </div>
          </div>
          <div className="p-3 bg-terminal-surface border border-terminal-border rounded">
            <span className="text-[10px] text-terminal-muted uppercase">Key Support Level</span>
            <div className="text-sm font-bold text-terminal-emerald mt-0.5">
              ${marketData.levels.key_support.toFixed(2)}
            </div>
          </div>
          <div className="p-3 bg-terminal-surface border border-terminal-border rounded">
            <span className="text-[10px] text-terminal-muted uppercase">Liquidity Model Method</span>
            <div className="text-[11px] text-terminal-muted truncate mt-0.5">
              {marketData.levels.method}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Chart Container */}
      <div className="p-4 bg-terminal-surface border border-terminal-border rounded-lg space-y-3">
        <div className="flex items-center justify-between text-xs text-terminal-muted font-mono border-b border-terminal-borderSubtle pb-2">
          <span>TradingView Lightweight Candlestick Chart — {symbol} ({timeframe})</span>
          <span className="text-[10px] text-terminal-amber">
            ⚠️ Algorithmic historical estimates; no future price certainty implied.
          </span>
        </div>

        <div
          ref={chartContainerRef}
          className="w-full min-h-[480px] rounded overflow-hidden bg-terminal-bg"
        >
          {loading && (
            <div className="flex items-center justify-center min-h-[480px]">
              <RefreshCw className="w-6 h-6 text-terminal-blue animate-spin" />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

