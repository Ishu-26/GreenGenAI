import React from "react";
import { RecentActivityItem } from "../../types";
import { formatIsoDateTime } from "../../utils/formatters";
import { StatusBadge } from "../common/StatusBadge";

interface RecentActivityTableProps {
  activities: RecentActivityItem[];
  organizationName: string;
}

export const RecentActivityTable: React.FC<RecentActivityTableProps> = ({
  activities,
  organizationName,
}) => {
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] overflow-hidden">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-[#245B43] flex items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold tracking-tight text-[#052B1C] dark:text-white">
            Recent Environmental & AI Activity
          </h3>
          <p className="text-xs text-slate-500 dark:text-[#A7C4B4]">
            Latest assessments, generated summaries, and optimization events
          </p>
        </div>
        <span className="text-xs text-slate-500 dark:text-[#A7C4B4] tabular-nums whitespace-nowrap">
          {activities.length} events
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#073824]/70 text-slate-600 dark:text-[#A7C4B4]">
              <th className="py-3 px-4 font-semibold">Activity</th>
              <th className="py-3 px-4 font-semibold">AI Application</th>
              <th className="py-3 px-4 font-semibold">Organization</th>
              <th className="py-3 px-4 font-semibold">Impact</th>
              <th className="py-3 px-4 font-semibold">Timestamp</th>
              <th className="py-3 px-4 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-[#245B43]/60">
            {activities.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-8 text-center text-slate-500 dark:text-[#A7C4B4]"
                >
                  No recent activity recorded for this organization.
                </td>
              </tr>
            ) : (
              activities.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50 dark:hover:bg-[#073824]/50 transition-colors"
                >
                  <td className="py-3 px-4 font-medium text-[#052B1C] dark:text-white">
                    {item.activity}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-[#D1FAE5]">
                    {item.applicationName}
                  </td>
                  <td className="py-3 px-4 text-slate-500 dark:text-[#A7C4B4]">
                    {organizationName}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[#052B1C] dark:text-[#FDE047]">
                    {item.impactSummary}
                  </td>
                  <td className="py-3 px-4 tabular-nums text-slate-500 dark:text-[#A7C4B4] whitespace-nowrap">
                    {formatIsoDateTime(item.timestamp)}
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={item.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
