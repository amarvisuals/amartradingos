"use client";

import React, { useId, useMemo } from "react";

export type CyberSparklineColor = "emerald" | "rose" | "purple" | "cyan" | "amber" | "blue";

interface CyberSparklineProps {
  data?: number[];
  color?: CyberSparklineColor;
  height?: number;
  width?: number | string;
  strokeWidth?: number;
  showFill?: boolean;
  className?: string;
}

const COLOR_MAP: Record<
  CyberSparklineColor,
  {
    stroke: string;
    stopStart: string;
    stopEnd: string;
    glow: string;
  }
> = {
  emerald: {
    stroke: "#10B981",
    stopStart: "rgba(16,185,129,0.35)",
    stopEnd: "rgba(16,185,129,0.0)",
    glow: "rgba(16,185,129,0.5)",
  },
  rose: {
    stroke: "#F43F5E",
    stopStart: "rgba(244,63,94,0.35)",
    stopEnd: "rgba(244,63,94,0.0)",
    glow: "rgba(244,63,94,0.5)",
  },
  purple: {
    stroke: "#A855F7",
    stopStart: "rgba(168,85,247,0.35)",
    stopEnd: "rgba(168,85,247,0.0)",
    glow: "rgba(168,85,247,0.5)",
  },
  cyan: {
    stroke: "#06B6D4",
    stopStart: "rgba(6,182,212,0.35)",
    stopEnd: "rgba(6,182,212,0.0)",
    glow: "rgba(6,182,212,0.5)",
  },
  amber: {
    stroke: "#F59E0B",
    stopStart: "rgba(245,158,11,0.35)",
    stopEnd: "rgba(245,158,11,0.0)",
    glow: "rgba(245,158,11,0.5)",
  },
  blue: {
    stroke: "#3B82F6",
    stopStart: "rgba(59,130,246,0.35)",
    stopEnd: "rgba(59,130,246,0.0)",
    glow: "rgba(59,130,246,0.5)",
  },
};

export const CyberSparkline: React.FC<CyberSparklineProps> = ({
  data = [10, 15, 8, 22, 18, 27, 24, 32, 28, 40],
  color = "emerald",
  height = 36,
  width = "100%",
  strokeWidth = 2,
  showFill = true,
  className = "",
}) => {
  const uniqueId = useId().replace(/:/g, "");
  const palette = COLOR_MAP[color] || COLOR_MAP.emerald;

  const { pathD, areaD } = useMemo(() => {
    if (!data || data.length < 2) {
      return { pathD: "", areaD: "" };
    }

    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max === min ? 1 : max - min;
    const svgWidth = 100;
    const svgHeight = 40;
    const padding = 4;
    const effHeight = svgHeight - padding * 2;

    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * svgWidth;
      const normalized = (val - min) / range;
      // Invert Y for SVG coordinates
      const y = svgHeight - padding - normalized * effHeight;
      return { x, y };
    });

    // Smooth spline interpolation
    let d = `M ${points[0].x.toFixed(1)},${points[0].y.toFixed(1)}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const cx = (curr.x + next.x) / 2;
      d += ` C ${cx.toFixed(1)},${curr.y.toFixed(1)} ${cx.toFixed(1)},${next.y.toFixed(1)} ${next.x.toFixed(1)},${next.y.toFixed(1)}`;
    }

    const area = `${d} L ${svgWidth},${svgHeight} L 0,${svgHeight} Z`;

    return { pathD: d, areaD: area };
  }, [data]);

  const gradId = `spark-grad-${uniqueId}`;
  const filterId = `spark-glow-${uniqueId}`;

  return (
    <div className={`relative overflow-hidden pointer-events-none select-none ${className}`} style={{ height }}>
      <svg
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        className="w-full h-full block"
        style={{ width }}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.stopStart} />
            <stop offset="100%" stopColor={palette.stopEnd} />
          </linearGradient>
          <filter id={filterId} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="1" stdDeviation="1.5" floodColor={palette.glow} />
          </filter>
        </defs>

        {showFill && (
          <path d={areaD} fill={`url(#${gradId})`} />
        )}

        <path
          d={pathD}
          fill="none"
          stroke={palette.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          filter={`url(#${filterId})`}
        />
      </svg>
    </div>
  );
};
