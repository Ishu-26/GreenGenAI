import React from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  XCircle,
} from "lucide-react";

interface StatusBadgeProps {
  status: string;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toUpperCase();

  let classes =
    "text-slate-700 bg-slate-100 border-slate-200 dark:text-[#A7C4B4] dark:bg-[#052B1C] dark:border-[#245B43]";
  let icon: React.ReactNode = <Clock className="w-3.5 h-3.5 shrink-0" />;

  if (
    [
      "ACTIVE",
      "SUCCESS",
      "COMPLETED",
      "CONNECTED",
      "GENERATED",
      "IMPLEMENTED",
      "OPTIMIZED",
    ].includes(normalized)
  ) {
    classes =
      "text-emerald-800 bg-emerald-50 border-emerald-200 dark:text-[#A3E635] dark:bg-[#073824] dark:border-[#245B43]";
    icon = <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />;
  } else if (
    ["MONITORING", "AVAILABLE", "ACCEPTED", "REVIEWED", "UPDATED", "MODERATE"].includes(
      normalized
    )
  ) {
    classes =
      "text-teal-800 bg-teal-50 border-teal-200 dark:text-[#D1FAE5] dark:bg-[#0B4930] dark:border-[#245B43]";
    icon = <Activity className="w-3.5 h-3.5 shrink-0" />;
  } else if (["PENDING", "PROCESSING", "INVITED", "NEW", "NOT_CONFIGURED", "MEDIUM"].includes(normalized)) {
    classes =
      "text-amber-800 bg-amber-50 border-amber-200 dark:text-[#FDE047] dark:bg-[#2F2A0D] dark:border-[#6B5A1B]";
    icon = <AlertTriangle className="w-3.5 h-3.5 shrink-0" />;
  } else if (
    ["ERROR", "FAILED", "DISABLED", "REJECTED", "INACTIVE", "HIGH", "HIGH_IMPACT", "WARNING"].includes(
      normalized
    )
  ) {
    classes =
      "text-red-700 bg-red-50 border-red-200 dark:text-red-300 dark:bg-red-950/50 dark:border-red-800/60";
    icon = <XCircle className="w-3.5 h-3.5 shrink-0" />;
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${classes}`}
    >
      {icon}
      <span>{normalized.replace(/_/g, " ")}</span>
    </span>
  );
};
