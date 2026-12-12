import React, { useCallback, useEffect, useState } from "react";
import { Check, CheckCheck, X } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { applicationService } from "../../services/applicationService";
import { impactService } from "../../services/impactService";
import { recommendationService } from "../../services/recommendationService";
import {
  AiApplication,
  GreenRecommendation,
  RecommendationStatus,
} from "../../types";
import { formatCurrency } from "../../utils/formatters";
import { DemoBanner } from "../../components/common/DemoBanner";
import { StatusBadge } from "../../components/common/StatusBadge";
import { EmptyState } from "../../components/common/EmptyState";

export const RecommendationsPage: React.FC = () => {
  const { activeOrganization, notify } = useAppContext();

  const [recommendations, setRecommendations] = useState<GreenRecommendation[]>([]);
  const [applications, setApplications] = useState<AiApplication[]>([]);
  const [baselineCarbon, setBaselineCarbon] = useState<number>(48.2);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recs, apps, summary] = await Promise.all([
        recommendationService.list({ organizationId: activeOrganization.id }),
        applicationService.list({ organizationId: activeOrganization.id }),
        impactService.getSummary({ organizationId: activeOrganization.id }),
      ]);
      setRecommendations(recs);
      setApplications(apps);
      setBaselineCarbon(summary.totalCarbonKgCo2e);
    } catch {
      notify("error", "Error", "Failed to load recommendations.");
    } finally {
      setLoading(false);
    }
  }, [activeOrganization.id, notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleStatusChange = async (
    recId: string,
    status: RecommendationStatus
  ) => {
    try {
      const updated = await recommendationService.updateStatus(recId, status);
      setRecommendations((prev) =>
        prev.map((r) => (r.id === recId ? updated : r))
      );
      notify("success", "Recommendation updated", `Marked as ${status.toLowerCase()}.`);
    } catch {
      notify("error", "Update failed", "Could not update recommendation status.");
    }
  };

  const getAppName = (appId: string) =>
    applications.find((a) => a.id === appId)?.name || appId;

  const activeSavings = recommendations.filter(
    (r) => r.status === "ACCEPTED" || r.status === "IMPLEMENTED" || r.status === "NEW"
  );
  const projectedCarbonSavings = activeSavings
    .filter((r) => r.status !== "REJECTED")
    .reduce((sum, r) => sum + (r.estimatedCarbonSavingKgCo2e ?? 0), 0);
  const projectedEnergySavings = activeSavings
    .filter((r) => r.status !== "REJECTED")
    .reduce((sum, r) => sum + (r.estimatedEnergySavingKwh ?? 0), 0);
  const projectedCostSavings = activeSavings
    .filter((r) => r.status !== "REJECTED")
    .reduce((sum, r) => sum + (r.estimatedCostSaving ?? 0), 0);

  const projectedAfterCarbon = Math.max(0, baselineCarbon - projectedCarbonSavings);

  const filtered = recommendations.filter(
    (r) => statusFilter === "ALL" || r.status === statusFilter
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            Green AI Recommendations
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Actionable optimizations to reduce operational energy and carbon without compromising quality.
          </p>
        </div>

        <select
          aria-label="Filter recommendations by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824] px-3 py-2 text-xs font-medium self-start"
        >
          <option value="ALL">All Statuses</option>
          <option value="NEW">New</option>
          <option value="ACCEPTED">Accepted</option>
          <option value="IMPLEMENTED">Implemented</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <DemoBanner message="Estimated savings are projections until verified with post-implementation measurements in Usage Monitoring." />

      {/* Before & After Projection Panel */}
      <div className="rounded-2xl border border-[#245B43] bg-[#073824] text-white p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <div className="text-xs text-[#A7C4B4]">Current Baseline CO₂e</div>
          <div className="text-2xl font-bold tabular-nums mt-1">
            {baselineCarbon.toFixed(1)} kg
          </div>
        </div>
        <div>
          <div className="text-xs text-[#A7C4B4]">Projected CO₂e After Actions</div>
          <div className="text-2xl font-bold tabular-nums text-[#FDE047] mt-1">
            {projectedAfterCarbon.toFixed(1)} kg
          </div>
        </div>
        <div>
          <div className="text-xs text-[#A7C4B4]">Projected Energy Savings</div>
          <div className="text-2xl font-bold tabular-nums text-[#A3E635] mt-1">
            {projectedEnergySavings.toFixed(1)} kWh
          </div>
        </div>
        <div>
          <div className="text-xs text-[#A7C4B4]">Projected Cost Savings</div>
          <div className="text-2xl font-bold tabular-nums mt-1">
            {formatCurrency(projectedCostSavings, "EUR")}
          </div>
        </div>
      </div>

      {/* Recommendation Cards */}
      {loading ? (
        <div className="h-64 rounded-2xl bg-slate-200/60 dark:bg-[#0B4930]/60 animate-pulse" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No recommendations in this filter"
          description="Select another status filter to view optimization recommendations."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filtered.map((rec) => (
            <div
              key={rec.id}
              className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                    {getAppName(rec.applicationId)} · {rec.recommendationType.replace(/_/g, " ")}
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <StatusBadge status={rec.priority} />
                    <StatusBadge status={rec.status} />
                  </div>
                </div>

                <h2 className="text-base font-semibold text-[#052B1C] dark:text-white leading-snug">
                  {rec.title}
                </h2>

                <p className="text-xs text-slate-600 dark:text-[#D1FAE5] leading-relaxed">
                  {rec.description}
                </p>

                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3 text-xs">
                  <span className="font-semibold">Why it matters: </span>
                  <span className="text-slate-600 dark:text-[#A7C4B4]">
                    {rec.whyItMatters}
                  </span>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-[#245B43]/70">
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                      Est. Energy Saved
                    </div>
                    <div className="font-semibold tabular-nums">
                      {rec.estimatedEnergySavingKwh !== null
                        ? `${rec.estimatedEnergySavingKwh} kWh`
                        : "Unavailable"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                      Est. Carbon Saved
                    </div>
                    <div className="font-semibold tabular-nums text-emerald-700 dark:text-[#A3E635]">
                      {rec.estimatedCarbonSavingKgCo2e !== null
                        ? `${rec.estimatedCarbonSavingKgCo2e} kg`
                        : "Unavailable"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                      Est. Cost Saved
                    </div>
                    <div className="font-semibold tabular-nums">
                      {formatCurrency(rec.estimatedCostSaving, rec.currency)}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={rec.status === "ACCEPTED"}
                    onClick={() => handleStatusChange(rec.id, "ACCEPTED")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] disabled:opacity-45 transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Accept</span>
                  </button>

                  <button
                    type="button"
                    disabled={rec.status === "IMPLEMENTED"}
                    onClick={() => handleStatusChange(rec.id, "IMPLEMENTED")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#245B43] text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#073824] disabled:opacity-45 transition-colors"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark Implemented</span>
                  </button>

                  <button
                    type="button"
                    disabled={rec.status === "REJECTED"}
                    onClick={() => handleStatusChange(rec.id, "REJECTED")}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-[#245B43] text-xs font-medium text-red-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-45 transition-colors"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
