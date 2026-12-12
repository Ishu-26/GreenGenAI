import React from "react";
import { Info } from "lucide-react";
import { useAppContext } from "../../context/AppContext";

interface DemoBannerProps {
  message?: string;
}

export const DemoBanner: React.FC<DemoBannerProps> = ({ message }) => {
  const { demoMode } = useAppContext();
  if (!demoMode) return null;

  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-[#245B43]/30 dark:border-[#245B43] bg-emerald-50/80 dark:bg-[#0B4930]/70 px-3.5 py-2 text-xs text-[#073824] dark:text-[#D1FAE5]">
      <Info className="w-4 h-4 text-[#10B981] dark:text-[#FDE047] shrink-0" />
      <p className="leading-snug">
        <strong className="font-semibold text-[#052B1C] dark:text-[#FDE047]">
          DEMO DATA
        </strong>{" "}
        —{" "}
        {message ||
          "Figures shown are illustrative prototype values for demonstration, not measured production Allianz data. Unknown values are labeled separately and never shown as zero."}
      </p>
    </div>
  );
};
