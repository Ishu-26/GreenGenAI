import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { applicationService } from "../../services/applicationService";
import { usageService } from "../../services/usageService";
import { lifecycleService } from "../../services/lifecycleService";
import {
  AiApplication,
  AiApplicationMetrics,
  AiUsageRecord,
  LifecycleRecord,
} from "../../types";
import { CATEGORY_LABELS, DEMO_APPLICATION_IDS, LIFECYCLE_STAGE_LABELS } from "../../utils/constants";
import { formatInteger, formatIsoDateTime, formatMetric } from "../../utils/formatters";
import { StatusBadge } from "../../components/common/StatusBadge";
import { DataQualityBadge } from "../../components/common/DataQualityBadge";
import { DemoBanner } from "../../components/common/DemoBanner";

export const ApplicationDetailsPage: React.FC = () => {
  const { applicationId } = useParams<{ applicationId: string }>();
  const { activeOrganization } = useAppContext();

  const [app, setApp] = useState<AiApplication | null>(null);
  const [metrics, setMetrics] = useState<AiApplicationMetrics | null>(null);
  const [usage, setUsage] = useState<AiUsageRecord[]>([]);
  const [lifecycle, setLifecycle] = useState<LifecycleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!applicationId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      applicationService.getById(applicationId),
      applicationService.getMetricsMap(activeOrganization.id),
      usageService.list({ organizationId: activeOrganization.id, applicationId }),
      lifecycleService.list({ organizationId: activeOrganization.id, applicationId }),
    ])
      .then(([appData, metricsMap, usageData, lcaData]) => {
        if (cancelled) return;
        setApp(appData);
        setMetrics(metricsMap[applicationId] ?? null);
        setUsage(usageData);
        setLifecycle(lcaData);
      })
      .catch((err) => {
        if (!cancelled) setError(err?.message || "Application could not be loaded.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [applicationId, activeOrganization.id]);

  if (loading) {
    return (
      <div className="h-64 rounded-2xl bg-slate-200/60 dark:bg-[#0B4930]/60 animate-pulse" />
    );
  }

  if (error || !app) {
    return (
      <div className="space-y-4">
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-[#A3E635] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to AI Applications</span>
        </Link>
        <div className="rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-6 text-sm text-red-700 dark:text-red-200">
          {error || "Application not found."}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/applications"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-[#A3E635] hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to AI Applications</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
              {app.name}
            </h1>
            <StatusBadge status={app.status} />
          </div>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            {app.description}
          </p>
        </div>

        {app.id === DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT && (
          <Link
            to="/claims-assistant"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FDE047] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-4 h-4" />
            <span>Open Live Claims AI Demo</span>
          </Link>
        )}
      </div>

      <DemoBanner />

      {/* Metadata & KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
          <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">Category & Provider</div>
          <div className="text-sm font-semibold mt-1">{CATEGORY_LABELS[app.category]}</div>
          <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-0.5">{app.provider}</div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
          <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">Monitored Requests</div>
          <div className="text-2xl font-bold tabular-nums mt-1">
            {formatInteger(metrics?.requestCount ?? 0)}
          </div>
          <div className="text-xs font-mono text-slate-500 dark:text-[#FDE047] mt-0.5">
            {app.modelId}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
          <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">Operational Energy</div>
          <div className="text-2xl font-bold tabular-nums mt-1">
            {formatMetric(metrics?.totalEnergyKwh ?? 0, 2, "kWh")}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-0.5">
            Water:{" "}
            {metrics?.totalWaterLitres !== null && metrics?.totalWaterLitres !== undefined
              ? `${formatInteger(metrics.totalWaterLitres)} L`
              : "Data unavailable"}
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
          <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">Operational Carbon</div>
          <div className="text-2xl font-bold tabular-nums text-emerald-700 dark:text-[#A3E635] mt-1">
            {formatMetric(metrics?.totalCarbonKgCo2e ?? 0, 2, "kg CO₂e")}
          </div>
          <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-0.5 tabular-nums">
            Updated {formatIsoDateTime(app.updatedAt)}
          </div>
        </div>
      </div>

      {/* Recent Requests for this Application */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-[#245B43] flex items-center justify-between">
          <h2 className="text-base font-semibold">Recent Usage Requests</h2>
          <Link
            to="/usage"
            className="text-xs font-medium text-emerald-700 dark:text-[#A3E635] hover:underline"
          >
            View all in Usage Monitoring
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#073824]/70 text-slate-600 dark:text-[#A7C4B4]">
                <th className="py-2.5 px-4 font-semibold">Request ID</th>
                <th className="py-2.5 px-4 font-semibold">Model</th>
                <th className="py-2.5 px-4 font-semibold">Tokens (In / Out)</th>
                <th className="py-2.5 px-4 font-semibold">Energy (Wh)</th>
                <th className="py-2.5 px-4 font-semibold">Quality</th>
                <th className="py-2.5 px-4 font-semibold">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#245B43]/60">
              {usage.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500 dark:text-[#A7C4B4]">
                    No individual requests recorded yet for this application.
                  </td>
                </tr>
              ) : (
                usage.slice(0, 8).map((u) => (
                  <tr key={u.id}>
                    <td className="py-2.5 px-4 font-mono">{u.requestId}</td>
                    <td className="py-2.5 px-4 font-mono">{u.modelId}</td>
                    <td className="py-2.5 px-4 tabular-nums">
                      {u.inputTokens ?? "—"} / {u.outputTokens ?? "—"}
                    </td>
                    <td className="py-2.5 px-4 tabular-nums">
                      {u.energyWh !== null ? `${u.energyWh.toFixed(2)} Wh` : "Unavailable"}
                    </td>
                    <td className="py-2.5 px-4">
                      <DataQualityBadge quality={u.dataQuality} compact />
                    </td>
                    <td className="py-2.5 px-4 tabular-nums text-slate-500 dark:text-[#A7C4B4]">
                      {formatIsoDateTime(u.timestamp)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Lifecycle Records */}
      {lifecycle.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-3">
          <h2 className="text-base font-semibold">Associated Lifecycle Assessment Records</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lifecycle.map((rec) => (
              <div
                key={rec.id}
                className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold">
                    {LIFECYCLE_STAGE_LABELS[rec.stage]}
                  </span>
                  <DataQualityBadge quality={rec.dataQuality} compact />
                </div>
                <div className="text-xs tabular-nums text-slate-600 dark:text-[#D1FAE5]">
                  Energy:{" "}
                  {rec.energyKwh !== null ? `${rec.energyKwh} kWh` : "Unavailable"} · Carbon:{" "}
                  {rec.carbonKgCo2e !== null ? `${rec.carbonKgCo2e} kg` : "Unavailable"}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
