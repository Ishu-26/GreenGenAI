import {
  CarbonTrendPoint,
  EnergyTrendPoint,
  GreenEfficiencyMetrics,
  ImpactSummary,
  LifecycleImpactBreakdown,
  QueryParams,
  RecentActivityItem,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export interface DashboardSummaryResponse {
  impactSummary: ImpactSummary;
  efficiencyMetrics: GreenEfficiencyMetrics;
  lifecycleBreakdown: LifecycleImpactBreakdown[];
  lastUpdatedAt: string;
}

export interface DashboardTrendsResponse {
  energyTrends: EnergyTrendPoint[];
  carbonTrends: CarbonTrendPoint[];
}

export const dashboardService = {
  async getSummary(params: QueryParams): Promise<DashboardSummaryResponse> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      const summary =
        demoStore.impactSummaries[orgId] ??
        demoStore.impactSummaries["org_allianz_demo"];
      const efficiency =
        demoStore.greenEfficiency[orgId] ??
        demoStore.greenEfficiency["org_allianz_demo"];
      const breakdown =
        demoStore.lifecycleBreakdown[orgId] ??
        demoStore.lifecycleBreakdown["org_allianz_demo"];

      return {
        impactSummary: summary,
        efficiencyMetrics: efficiency,
        lifecycleBreakdown: breakdown,
        lastUpdatedAt: new Date().toISOString(),
      };
    }

    const { data } = await apiClient.get<DashboardSummaryResponse>(
      "/dashboard/summary",
      { params }
    );
    return data;
  },

  async getTrends(params: QueryParams): Promise<DashboardTrendsResponse> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      return {
        energyTrends:
          demoStore.energyTrends[orgId] ?? demoStore.energyTrends["org_allianz_demo"],
        carbonTrends:
          demoStore.carbonTrends[orgId] ?? demoStore.carbonTrends["org_allianz_demo"],
      };
    }

    const { data } = await apiClient.get<DashboardTrendsResponse>(
      "/dashboard/trends",
      { params }
    );
    return data;
  },

  async getRecentActivity(params: QueryParams): Promise<RecentActivityItem[]> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId;
      return demoStore.recentActivities.filter(
        (item) => !orgId || item.organizationId === orgId
      );
    }

    const { data } = await apiClient.get<RecentActivityItem[]>(
      "/dashboard/recent-activity",
      { params }
    );
    return data;
  },
};
