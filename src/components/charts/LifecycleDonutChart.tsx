import React from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { LifecycleImpactBreakdown } from "../../types";
import { LIFECYCLE_STAGE_LABELS } from "../../utils/constants";
import { DataQualityBadge } from "../common/DataQualityBadge";

interface LifecycleDonutChartProps {
  breakdown: LifecycleImpactBreakdown[];
}

const STAGE_COLORS = ["#FDE047", "#A3E635", "#10B981", "#34D399", "#6EE7B7"];

export const LifecycleDonutChart: React.FC<LifecycleDonutChartProps> = ({
  breakdown,
}) => {
  const availableStages = breakdown.filter(
    (b) => b.carbonKgCo2e !== null && b.dataQuality !== "UNKNOWN"
  );
  const unavailableStages = breakdown.filter(
    (b) => b.carbonKgCo2e === null || b.dataQuality === "UNKNOWN"
  );

  const chartData = availableStages.map((item) => ({
    name: LIFECYCLE_STAGE_LABELS[item.stage],
    value: item.carbonKgCo2e as number,
    energyKwh: item.energyKwh,
    dataQuality: item.dataQuality,
  }));

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 flex flex-col justify-between gap-4">
      <div>
        <h3 className="text-base font-semibold tracking-tight text-[#052B1C] dark:text-white">
          Lifecycle Distribution
        </h3>
        <p className="text-xs text-slate-500 dark:text-[#A7C4B4]">
          Carbon share across disclosed stages (kg CO₂e)
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div className="h-52 w-full">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {chartData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={STAGE_COLORS[idx % STAGE_COLORS.length]}
                      stroke="#073824"
                      strokeWidth={1}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#073824",
                    borderColor: "#245B43",
                    borderRadius: "10px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                  formatter={(value) => [`${value ?? 0} kg CO₂e`, "Carbon"]}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-xs text-slate-500 dark:text-[#A7C4B4]">
              No lifecycle carbon data available yet.
            </div>
          )}
        </div>

        <div className="space-y-2">
          {availableStages.map((stage, idx) => (
            <div
              key={stage.stage}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-xs shrink-0"
                  style={{ backgroundColor: STAGE_COLORS[idx % STAGE_COLORS.length] }}
                />
                <span className="truncate text-slate-700 dark:text-[#D1FAE5]">
                  {LIFECYCLE_STAGE_LABELS[stage.stage]}
                </span>
              </div>
              <span className="font-semibold tabular-nums text-[#052B1C] dark:text-white whitespace-nowrap shrink-0">
                {stage.carbonKgCo2e} kg
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Explicitly display unavailable stages separately */}
      <div className="border-t border-slate-200 dark:border-[#245B43] pt-3">
        <div className="text-[11px] font-semibold text-slate-600 dark:text-[#A7C4B4] mb-2">
          Unavailable / Undisclosed Lifecycle Stages (Not Treated as Zero)
        </div>
        {unavailableStages.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {unavailableStages.map((stage) => (
              <div
                key={stage.stage}
                className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-1 text-[11px]"
              >
                <span className="text-slate-700 dark:text-[#D1FAE5]">
                  {LIFECYCLE_STAGE_LABELS[stage.stage]}
                </span>
                <DataQualityBadge quality="UNKNOWN" compact />
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[11px] text-emerald-700 dark:text-[#A3E635]">
            All 7 lifecycle stages have documented estimates or measurements.
          </p>
        )}
      </div>
    </div>
  );
};
