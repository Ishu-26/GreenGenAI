import React from "react";
import { GreenEfficiencyMetrics } from "../../types";

interface GreenEfficiencyOrbProps {
  metrics: GreenEfficiencyMetrics;
}

export const GreenEfficiencyOrb: React.FC<GreenEfficiencyOrbProps> = ({ metrics }) => {
  const score = Math.min(100, Math.max(0, metrics.efficiencyScore));
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const tonnesAvoided = (metrics.carbonAvoidedKgCo2e / 1000).toFixed(1);
  const statusLabel =
    metrics.workloadStatus === "OPTIMIZED"
      ? "Optimized"
      : metrics.workloadStatus === "MODERATE"
      ? "Moderate"
      : "High Impact";

  return (
    <div className="relative overflow-hidden rounded-2xl border border-emerald-200 dark:border-[#245B43] greengen-orb-card-bg text-[#052B1C] dark:text-white p-6 flex flex-col justify-between">
      {/* Subtle circular radial highlight from light green to white/transparent outwards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70 dark:opacity-45"
        style={{
          background:
            "radial-gradient(circle at 38% 52%, rgba(163, 230, 53, 0.24) 0%, rgba(16, 185, 129, 0.14) 34%, rgba(209, 250, 229, 0.12) 60%, rgba(255, 255, 255, 0) 85%)",
        }}
      />

      <div className="relative z-10 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold tracking-tight text-[#052B1C] dark:text-white">
            Green AI Efficiency Indicator
          </h2>
          <p className="text-xs text-[#2E5E48] dark:text-[#A7C4B4] mt-0.5">
            Composite operational renewable & workload routing index (Demo Indicator)
          </p>
        </div>
        <span className="text-[11px] font-medium text-[#1E523B] dark:text-[#D1FAE5] whitespace-nowrap shrink-0">
          Illustrative Score
        </span>
      </div>

      {/* Central Radial Visualization + Floating Metric Labels */}
      <div className="relative z-10 my-5 flex flex-col md:flex-row items-center justify-center gap-6 lg:gap-8">
        {/* Radial SVG Orb */}
        <div className="relative w-56 h-56 flex items-center justify-center shrink-0">
          <svg
            viewBox="0 0 220 220"
            className="w-full h-full -rotate-90"
            aria-label={`AI Environmental Efficiency ${score.toFixed(1)}%`}
          >
            <defs>
              <radialGradient id="solarCoreGradient" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="68%" stopColor="#FDE047" stopOpacity="0.95" />
                <stop offset="100%" stopColor="#A3E635" stopOpacity="0.9" />
              </radialGradient>
              <linearGradient id="limeEmeraldRing" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FDE047" />
                <stop offset="45%" stopColor="#A3E635" />
                <stop offset="100%" stopColor="#10B981" />
              </linearGradient>
            </defs>

            {/* Outer ambient rings */}
            <circle
              cx="110"
              cy="110"
              r="105"
              fill="none"
              stroke="#10B981"
              strokeWidth="1"
              strokeOpacity="0.28"
            />
            <circle
              cx="110"
              cy="110"
              r="95"
              fill="none"
              stroke="#10B981"
              strokeWidth="1.5"
              strokeOpacity="0.4"
            />

            {/* Track ring */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke="currentColor"
              className="text-emerald-200/70 dark:text-[#083623]"
              strokeWidth="11"
            />

            {/* Animated progress ring */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke="url(#limeEmeraldRing)"
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              style={{ transition: "stroke-dashoffset 700ms cubic-bezier(0.16, 1, 0.3, 1)" }}
            />

            {/* Solar yellow glowing inner core */}
            <circle
              cx="110"
              cy="110"
              r="65"
              fill="url(#solarCoreGradient)"
              stroke="#FEF08A"
              strokeWidth="2"
              strokeOpacity="0.8"
            />
          </svg>

          {/* Center Value */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
            <span className="text-3xl font-extrabold tracking-tight tabular-nums text-[#052B1C]">
              {score.toFixed(1)}%
            </span>
            <span className="text-[11px] font-semibold text-[#073824] mt-0.5 leading-tight max-w-[110px]">
              AI Environmental Efficiency
            </span>
          </div>
        </div>

        {/* Three Floating Metric Callouts */}
        <div className="flex flex-col gap-3 w-full max-w-[260px]">
          <div className="rounded-xl border border-emerald-200 dark:border-[#245B43] bg-white/85 dark:bg-[#0D5437]/85 px-4 py-2.5 flex items-center justify-between gap-3">
            <span className="text-xs text-[#1E523B] dark:text-[#D1FAE5]">
              Renewable Energy Share
            </span>
            <span className="text-sm font-bold tabular-nums text-[#073824] dark:text-[#FDE047]">
              {metrics.renewableEnergySharePercent}%
            </span>
          </div>

          <div className="rounded-xl border border-emerald-200 dark:border-[#245B43] bg-white/85 dark:bg-[#0D5437]/85 px-4 py-2.5 flex items-center justify-between gap-3">
            <span className="text-xs text-[#1E523B] dark:text-[#D1FAE5]">CO₂e Avoided</span>
            <span className="text-sm font-bold tabular-nums text-emerald-700 dark:text-[#A3E635]">
              {tonnesAvoided} tonnes
            </span>
          </div>

          <div className="rounded-xl border border-emerald-200 dark:border-[#245B43] bg-white/85 dark:bg-[#0D5437]/85 px-4 py-2.5 flex items-center justify-between gap-3">
            <span className="text-xs text-[#1E523B] dark:text-[#D1FAE5]">
              AI Workload Status
            </span>
            <span className="text-sm font-bold text-[#052B1C] dark:text-white">
              {statusLabel}
            </span>
          </div>
        </div>
      </div>

      <p className="relative z-10 text-[11px] text-[#2E5E48] dark:text-[#A7C4B4] border-t border-emerald-200/80 dark:border-[#245B43]/80 pt-3">
        Prototype indicator: Efficiency score combines illustrative renewable energy share and model routing ratios; it is not a standardized universal metric.
      </p>
    </div>
  );
};
