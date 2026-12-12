import {
  CarbonImpact,
  EnergyImpact,
  EnergyTrendPoint,
  ImpactSummary,
  QueryParams,
  WaterImpact,
  WaterTrendPoint,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export const impactService = {
  async getSummary(params: QueryParams): Promise<ImpactSummary> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      return demoStore.impactSummaries[orgId] ?? demoStore.impactSummaries["org_allianz_demo"];
    }
    const { data } = await apiClient.get<ImpactSummary>("/impact/summary", { params });
    return data;
  },

  async getEnergy(params: QueryParams): Promise<EnergyImpact> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      return demoStore.energyImpact[orgId] ?? demoStore.energyImpact["org_allianz_demo"];
    }
    const { data } = await apiClient.get<EnergyImpact>("/impact/energy", { params });
    return data;
  },

  async getCarbon(params: QueryParams): Promise<CarbonImpact> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      return demoStore.carbonImpact[orgId] ?? demoStore.carbonImpact["org_allianz_demo"];
    }
    const { data } = await apiClient.get<CarbonImpact>("/impact/carbon", { params });
    return data;
  },

  async getWater(params: QueryParams): Promise<WaterImpact> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      return demoStore.waterImpact[orgId] ?? demoStore.waterImpact["org_allianz_demo"];
    }
    const { data } = await apiClient.get<WaterImpact>("/impact/water", { params });
    return data;
  },

  async getTrends(
    params: QueryParams
  ): Promise<{ energy: EnergyTrendPoint[]; water: WaterTrendPoint[] }> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      return {
        energy: demoStore.energyTrends[orgId] ?? [],
        water: demoStore.waterTrends[orgId] ?? [],
      };
    }
    const { data } = await apiClient.get<{ energy: EnergyTrendPoint[]; water: WaterTrendPoint[] }>(
      "/impact/trends",
      { params }
    );
    return data;
  },

  async getApplicationBreakdown(params: QueryParams) {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      return demoStore.energyImpact[orgId]?.applicationBreakdown ?? [];
    }
    const { data } = await apiClient.get("/impact/application-breakdown", { params });
    return data;
  },
};
