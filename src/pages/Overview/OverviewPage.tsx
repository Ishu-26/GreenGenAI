import React, { useEffect, useState } from "react";
import {
  Activity,
  CheckSquare,
  Cloud,
  Download,
  Droplets,
  Gauge,
  Zap,
} from "lucide-react";
import { useAppContext, ReportingPeriod } from "../../context/AppContext";
import {
  dashboardService,
  DashboardSummaryResponse,
  DashboardTrendsResponse,
} from "../../services/dashboardService";
import { reportService } from "../../services/reportService";
import { RecentActivityItem } from "../../types";
import { formatInteger, formatIsoDateTime, formatMetric } from "../../utils/formatters";
import { DemoBanner } from "../../components/common/DemoBanner";
import { KpiCard } from "../../components/dashboard/KpiCard";
import { GreenEfficiencyOrb } from "../../components/dashboard/GreenEfficiencyOrb";
import { EnergyTrendChart } from "../../components/charts/EnergyTrendChart";
import { CarbonTrendChart } from "../../components/charts/CarbonTrendChart";
import { LifecycleDonutChart } from "../../components/charts/LifecycleDonutChart";
import { RecentActivityTable } from "../../components/dashboard/RecentActivityTable";

export const OverviewPage: React.FC = () => {
  const {
    activeOrganization,
    reportingPeriod,
    setReportingPeriod,
    dateRange,
    setDateRange,
    notify,
  } = useAppContext();

  const [summaryData, setSummaryData] = useState<DashboardSummaryResponse | null>(null);
  const [trendsData, setTrendsData] = useState<DashboardTrendsResponse | null>(null);
  const [activities, setActivities] = useState<RecentActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    Promise.all([
      dashboardService.getSummary({
        organizationId: activeOrganization.id,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }),
      dashboardService.getTrends({
        organizationId: activeOrganization.id,
        startDate: dateRange.startDate,
        endDate: dateRange.endDate,
      }),
      dashboardService.getRecentActivity({
        organizationId: activeOrganization.id,
      }),
    ])
      .then(([sum, tr, act]) => {
        if (cancelled) return;
        setSummaryData(sum);
        setTrendsData(tr);
        setActivities(act);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || "Failed to load dashboard overview metrics.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeOrganization.id, dateRange.startDate, dateRange.endDate]);

  const handleExportReport = async () => {
    try {
      const report = await reportService.generate({
        organizationId: activeOrganization.id,
        reportName: `Environmental Summary — ${activeOrganization.name}`,
        reportType: "ORGANIZATION_SUMMARY",
        reportingPeriodStart: dateRange.startDate,
        reportingPeriodEnd: dateRange.endDate,
      });
      await reportService.downloadPdf(report, activeOrganization.name);
      notify("success", "Report exported", "PDF summary generated and downloaded.");
    } catch {
      notify("error", "Export failed", "Unable to generate the overview PDF report.");
    }
  };

  if (loading || !summaryData || !trendsData) {
    return (
      <div className="space-y-6">
        <div className="h-20 rounded-2xl bg-slate-200/60 dark:bg-[#0B4930]/60 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-32 rounded-2xl bg-slate-200/60 dark:bg-[#0B4930]/60 animate-pulse"
            />
          ))}
        </div>
        <div className="h-80 rounded-2xl bg-slate-200/60 dark:bg-[#0B4930]/60 animate-pulse" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-6 text-sm text-red-700 dark:text-red-200">
        {error}
      </div>
    );
  }

  const { impactSummary, efficiencyMetrics, lifecycleBreakdown, lastUpdatedAt } =
    summaryData;

  return (
    <div className="space-y-6">
      {/* Header & Global Filters */}
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#052B1C] dark:text-white text-balance">
            Environmental Intelligence Overview
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Monitor, understand and reduce the environmental footprint of your Generative AI ecosystem.
          </p>
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-[#A7C4B4] mt-2">
            <span className="font-medium text-[#052B1C] dark:text-[#D1FAE5]">
              {activeOrganization.name}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              Last updated: {formatIsoDateTime(lastUpdatedAt)}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 p-1 rounded-lg border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824]">
            {(["7D", "30D", "90D"] as ReportingPeriod[]).map((period) => (
              <button
                key={period}
                type="button"
                onClick={() => setReportingPeriod(period)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  reportingPeriod === period
                    ? "bg-[#10B981] text-[#052B1C] font-semibold"
                    : "text-slate-600 dark:text-[#A7C4B4] hover:text-[#052B1C] dark:hover:text-white"
                }`}
              >
                {period}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824] px-2.5 py-1.5 text-xs">
            <input
              type="date"
              aria-label="Start date"
              value={dateRange.startDate}
              onChange={(e) => {
                setReportingPeriod("CUSTOM");
                setDateRange({ ...dateRange, startDate: e.target.value });
              }}
              className="bg-transparent text-xs tabular-nums focus:outline-none"
            />
            <span className="text-slate-400">–</span>
            <input
              type="date"
              aria-label="End date"
              value={dateRange.endDate}
              onChange={(e) => {
                setReportingPeriod("CUSTOM");
                setDateRange({ ...dateRange, endDate: e.target.value });
              }}
              className="bg-transparent text-xs tabular-nums focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      <DemoBanner />

      {/* 6 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <KpiCard
          title="Total Energy"
          value={formatMetric(impactSummary.totalEnergyKwh, 1)}
          unit="kWh"
          comparisonText="Operational inference"
          trendPercent={-6.4}
          icon={<Zap className="w-4 h-4" />}
        />
        <KpiCard
          title="Carbon Footprint"
          value={formatMetric(impactSummary.totalCarbonKgCo2e, 1)}
          unit="kg CO₂e"
          comparisonText={`Prior: ${impactSummary.previousPeriodCarbonKgCo2e} kg`}
          trendPercent={impactSummary.carbonChangePercent}
          icon={<Cloud className="w-4 h-4" />}
        />
        <KpiCard
          title="Water Consumption"
          value={
            impactSummary.totalWaterLitres !== null
              ? formatInteger(impactSummary.totalWaterLitres)
              : "Unavailable"
          }
          unit={impactSummary.totalWaterLitres !== null ? "litres" : undefined}
          comparisonText={
            impactSummary.totalWaterLitres !== null
              ? "Disclosed cloud cooling est."
              : "Provider not disclosed"
          }
          trendPercent={impactSummary.totalWaterLitres !== null ? -4.2 : null}
          icon={<Droplets className="w-4 h-4" />}
        />
        <KpiCard
          title="AI Requests"
          value={formatInteger(impactSummary.totalAiRequests)}
          unit="count"
          comparisonText="Monitored API calls"
          trendPercent={12.4}
          positiveIsLower={false}
          icon={<Activity className="w-4 h-4" />}
        />
        <KpiCard
          title="Avg Energy / Request"
          value={formatMetric(impactSummary.averageEnergyWhPerRequest, 2)}
          unit="Wh"
          comparisonText="Target < 7.00 Wh"
          trendPercent={-9.1}
          icon={<Gauge className="w-4 h-4" />}
        />
        <KpiCard
          title="Lifecycle Completeness"
          value={`${impactSummary.lifecycleCompletenessPercent}`}
          unit="%"
          comparisonText="Across 7 AI lifecycle stages"
          trendPercent={5.0}
          positiveIsLower={false}
          icon={<CheckSquare className="w-4 h-4" />}
        />
      </section>

      {/* Main Focal Visualization + Lifecycle Distribution */}
      <section className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch">
        <div className="xl:col-span-6 flex flex-col">
          <div className="flex-1">
            <GreenEfficiencyOrb metrics={efficiencyMetrics} />
          </div>
        </div>
        <div className="xl:col-span-6 flex flex-col">
          <div className="flex-1">
            <LifecycleDonutChart breakdown={lifecycleBreakdown} />
          </div>
        </div>
      </section>

      {/* Energy & Carbon Trends */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EnergyTrendChart data={trendsData.energyTrends} />
        <CarbonTrendChart
          data={trendsData.carbonTrends}
          carbonChangePercent={impactSummary.carbonChangePercent}
        />
      </section>

      {/* Recent Activity */}
      <RecentActivityTable
        activities={activities}
        organizationName={activeOrganization.name}
      />
    </div>
  );
};
