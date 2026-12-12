import React from "react";
import { Leaf } from "lucide-react";

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center py-12 px-6 rounded-2xl border border-dashed border-slate-300 dark:border-[#245B43] bg-white/60 dark:bg-[#0B4930]/40">
      <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-[#073824] border border-emerald-200 dark:border-[#245B43] flex items-center justify-center text-[#10B981] dark:text-[#A3E635] mb-3">
        <Leaf className="w-5 h-5" />
      </div>
      <h3 className="text-sm font-semibold text-[#052B1C] dark:text-white">{title}</h3>
      <p className="text-xs text-slate-600 dark:text-[#A7C4B4] max-w-md mt-1 leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-4 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};
