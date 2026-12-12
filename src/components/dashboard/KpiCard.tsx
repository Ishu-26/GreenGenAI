import React from "react";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string;
  unit?: string;
  comparisonText: string;
  trendPercent?: number | null;
  positiveIsLower?: boolean;
  icon: React.ReactNode;
}

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  unit,
  comparisonText,
  trendPercent,
  positiveIsLower = true,
  icon,
}) => {
  const hasTrend = trendPercent !== null && trendPercent !== undefined;
  const isDecrease = hasTrend && trendPercent < 0;
  const isIncrease = hasTrend && trendPercent > 0;

  const isGood = positiveIsLower ? isDecrease : isIncrease;
  const trendColor = !hasTrend || trendPercent === 0
    ? "text-slate-500 dark:text-[#A7C4B4]"
    : isGood
    ? "text-emerald-700 dark:text-[#A3E635]"
    : "text-amber-700 dark:text-[#F59E0B]";

  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 flex flex-col justify-between gap-3 transition-colors hover:border-[#10B981]/60">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-600 dark:text-[#A7C4B4] truncate">
          {title}
        </span>
        <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-[#073824] border border-emerald-200/80 dark:border-[#245B43] flex items-center justify-center text-[#10B981] dark:text-[#FDE047] shrink-0">
          {icon}
        </div>
      </div>

      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl font-bold tracking-tight tabular-nums text-[#052B1C] dark:text-white">
          {value}
        </span>
        {unit && (
          <span className="text-xs font-medium text-slate-500 dark:text-[#A7C4B4]">
            {unit}
          </span>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-[#245B43]/60 text-[11px]">
        <span className="text-slate-500 dark:text-[#A7C4B4] truncate">
          {comparisonText}
        </span>
        {hasTrend && (
          <span className={`inline-flex items-center gap-0.5 font-semibold tabular-nums whitespace-nowrap shrink-0 ${trendColor}`}>
            {isDecrease ? (
              <ArrowDownRight className="w-3.5 h-3.5" />
            ) : isIncrease ? (
              <ArrowUpRight className="w-3.5 h-3.5" />
            ) : (
              <Minus className="w-3.5 h-3.5" />
            )}
            {trendPercent > 0 ? `+${trendPercent.toFixed(1)}%` : `${trendPercent.toFixed(1)}%`}
          </span>
        )}
      </div>
    </div>
  );
};
