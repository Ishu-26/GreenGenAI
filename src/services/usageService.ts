import {
  AiUsageRecord,
  EnergyTrendPoint,
  QueryParams,
  RequestStatus,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export interface UsageQueryParams extends QueryParams {
  provider?: string;
  modelId?: string;
  status?: RequestStatus | "ALL";
  search?: string;
}

export const usageService = {
  async list(params: UsageQueryParams): Promise<AiUsageRecord[]> {
    if (isDemoModeEnabled()) {
      return demoStore.usageRecords.filter((rec) => {
        if (params.organizationId && rec.organizationId !== params.organizationId) {
          return false;
        }
        if (params.applicationId && params.applicationId !== "ALL" && rec.applicationId !== params.applicationId) {
          return false;
        }
        if (params.provider && params.provider !== "ALL" && rec.provider !== params.provider) {
          return false;
        }
        if (params.modelId && params.modelId !== "ALL" && rec.modelId !== params.modelId) {
          return false;
        }
        if (params.status && params.status !== "ALL" && rec.status !== params.status) {
          return false;
        }
        if (params.startDate && rec.timestamp.slice(0, 10) < params.startDate) {
          return false;
        }
        if (params.endDate && rec.timestamp.slice(0, 10) > params.endDate) {
          return false;
        }
        if (params.search && params.search.trim()) {
          const q = params.search.trim().toLowerCase();
          if (!rec.requestId.toLowerCase().includes(q)) {
            return false;
          }
        }
        return true;
      });
    }

    const { data } = await apiClient.get<AiUsageRecord[]>("/usage", { params });
    return data;
  },

  async getByRequestId(requestId: string): Promise<AiUsageRecord> {
    if (isDemoModeEnabled()) {
      const found = demoStore.usageRecords.find((r) => r.requestId === requestId);
      if (!found) {
        throw { status: 404, code: "NOT_FOUND", message: "Usage record not found" };
      }
      return found;
    }
    const { data } = await apiClient.get<AiUsageRecord>(`/usage/${requestId}`);
    return data;
  },

  async getSummary(params: QueryParams): Promise<{ totalRequests: number; successRatePercent: number }> {
    if (isDemoModeEnabled()) {
      const items = await this.list(params);
      const ok = items.filter((i) => i.status === "SUCCESS").length;
      return {
        totalRequests: items.length,
        successRatePercent: items.length > 0 ? Math.round((ok / items.length) * 100) : 100,
      };
    }
    const { data } = await apiClient.get<{ totalRequests: number; successRatePercent: number }>(
      "/usage/summary",
      { params }
    );
    return data;
  },

  async getTrends(params: QueryParams): Promise<EnergyTrendPoint[]> {
    if (isDemoModeEnabled()) {
      const orgId = params.organizationId || "org_allianz_demo";
      return demoStore.energyTrends[orgId] ?? [];
    }
    const { data } = await apiClient.get<EnergyTrendPoint[]>("/usage/trends", {
      params,
    });
    return data;
  },
};
