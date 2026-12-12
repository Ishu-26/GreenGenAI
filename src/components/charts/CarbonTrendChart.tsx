import React from "react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CarbonTrendPoint } from "../../types";
import { formatIsoDate } from "../../utils/formatters";

interface CarbonTrendChartProps {
  data: CarbonTrendPoint[];
  carbonChangePercent: number;
}

export const CarbonTrendChart: React.FC<CarbonTrendChartProps> = ({
  data,
  carbonChangePercent,
}) => {
  const chartData = data.map((d) => ({
    ...d,
    label: formatIsoDate(d.timestamp, "MMM d"),
  }));

  const isReduction = carbonChangePercent <= 0;

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-[#052B1C] dark:text-white">
            Carbon Emissions Trend
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#A7C4B4]">
            Current vs previous period operational CO₂e (kg)
          </p>
        </div>

        <div
          className={`inline-flex items-center gap-1 text-xs font-semibold tabular-nums whitespace-nowrap shrink-0 ${
            isReduction
              ? "text-emerald-700 dark:text-[#A3E635]"
              : "text-amber-700 dark:text-[#F59E0B]"
          }`}
        >
          {isReduction ? (
            <ArrowDownRight className="w-4 h-4" />
          ) : (
            <ArrowUpRight className="w-4 h-4" />
          )}
          <span>
            {carbonChangePercent > 0
              ? `+${carbonChangePercent.toFixed(2)}% vs prior`
              : `${carbonChangePercent.toFixed(2)}% vs prior`}
          </span>
        </div>
      </div>

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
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
              unit=" kg"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#073824",
                borderColor: "#245B43",
                borderRadius: "10px",
                color: "#FFFFFF",
                fontSize: "12px",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Line
              type="monotone"
              dataKey="carbonKgCo2e"
              name="Current Period (kg CO₂e)"
              stroke="#10B981"
              strokeWidth={2.5}
              dot={{ r: 3, fill: "#FDE047", stroke: "#10B981" }}
            />
            <Line
              type="monotone"
              dataKey="previousPeriodCarbonKgCo2e"
              name="Previous Period (kg CO₂e)"
              stroke="#A7C4B4"
              strokeWidth={2}
              strokeDasharray="4 4"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
