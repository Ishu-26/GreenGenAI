import React, { useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EnergyTrendPoint } from "../../types";
import { formatIsoDate } from "../../utils/formatters";

interface EnergyTrendChartProps {
  data: EnergyTrendPoint[];
}

export const EnergyTrendChart: React.FC<EnergyTrendChartProps> = ({ data }) => {
  const [granularity, setGranularity] = useState<"DAILY" | "WEEKLY" | "MONTHLY">("WEEKLY");

  const chartData = React.useMemo(() => {
    if (granularity === "DAILY") {
      return data.map((d) => ({
        ...d,
        label: formatIsoDate(d.timestamp, "MMM d"),
        energyKwh: Number((d.energyKwh / 4).toFixed(2)),
      }));
    }
    if (granularity === "MONTHLY") {
      const total = data.reduce((sum, d) => sum + d.energyKwh, 0);
      return [
        { label: "Oct 2026", energyKwh: Number((total * 1.08).toFixed(1)), carbonKgCo2e: 52.1 },
        { label: "Nov 2026", energyKwh: Number((total * 1.04).toFixed(1)), carbonKgCo2e: 50.2 },
        { label: "Dec 2026", energyKwh: Number(total.toFixed(1)), carbonKgCo2e: 48.2 },
      ];
    }
    return data.map((d) => ({
      ...d,
      label: formatIsoDate(d.timestamp, "MMM d"),
    }));
  }, [data, granularity]);

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-[#052B1C] dark:text-white">
            Energy Consumption Over Time
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#A7C4B4]">
            Operational electricity consumption in kWh (Demo Data)
          </p>
        </div>
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#052B1C] border border-slate-200 dark:border-[#245B43]">
          {(["DAILY", "WEEKLY", "MONTHLY"] as const).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGranularity(g)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                granularity === g
                  ? "bg-[#10B981] text-[#052B1C] font-semibold"
                  : "text-slate-600 dark:text-[#A7C4B4] hover:text-[#052B1C] dark:hover:text-white"
              }`}
            >
              {g.charAt(0) + g.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <defs>
              <linearGradient id="energyAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#A3E635" stopOpacity={0.45} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: "#648875" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#648875" }}
              axisLine={false}
              tickLine={false}
              unit=" kWh"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#073824",
                borderColor: "#245B43",
                borderRadius: "10px",
                color: "#FFFFFF",
                fontSize: "12px",
              }}
              formatter={(value) => [`${value ?? 0} kWh`, "Energy"]}
            />
            <Area
              type="monotone"
              dataKey="energyKwh"
              stroke="#A3E635"
              strokeWidth={2.5}
              fill="url(#energyAreaFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
