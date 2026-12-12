import React from "react";
import { CheckCircle2, FileSpreadsheet, HelpCircle, Calculator } from "lucide-react";
import { DataQuality } from "../../types";
import { DATA_QUALITY_LABELS } from "../../utils/constants";

interface DataQualityBadgeProps {
  quality: DataQuality;
  compact?: boolean;
}

export const DataQualityBadge: React.FC<DataQualityBadgeProps> = ({
  quality,
  compact = false,
}) => {
  const config: Record<
    DataQuality,
    { icon: React.ReactNode; classes: string }
  > = {
    MEASURED: {
      icon: <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />,
      classes:
        "text-emerald-700 bg-emerald-50 border-emerald-200 dark:text-[#A3E635] dark:bg-[#073824] dark:border-[#245B43]",
    },
    PROVIDER_REPORTED: {
      icon: <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />,
      classes:
        "text-teal-700 bg-teal-50 border-teal-200 dark:text-[#D1FAE5] dark:bg-[#0B4930] dark:border-[#245B43]",
    },
    ESTIMATED: {
      icon: <Calculator className="w-3.5 h-3.5 shrink-0" />,
      classes:
        "text-amber-700 bg-amber-50 border-amber-200 dark:text-[#FDE047] dark:bg-[#2F2A0D] dark:border-[#6B5A1B]",
    },
    UNKNOWN: {
      icon: <HelpCircle className="w-3.5 h-3.5 shrink-0" />,
      classes:
        "text-slate-600 bg-slate-100 border-slate-300 dark:text-[#A7C4B4] dark:bg-[#052B1C] dark:border-[#245B43]",
    },
  };

  const { icon, classes } = config[quality] ?? config.UNKNOWN;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium whitespace-nowrap shrink-0 ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
      } ${classes}`}
    >
      {icon}
      <span>{DATA_QUALITY_LABELS[quality]}</span>
    </span>
  );
};
