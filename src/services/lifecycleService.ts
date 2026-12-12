import {
  LifecycleCompletenessSummary,
  LifecycleRecord,
  QueryParams,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { LIFECYCLE_STAGE_ORDER } from "../utils/constants";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export const lifecycleService = {
  async list(params: QueryParams): Promise<LifecycleRecord[]> {
    if (isDemoModeEnabled()) {
      return demoStore.lifecycleRecords.filter((rec) => {
        if (params.organizationId && rec.organizationId !== params.organizationId) {
          return false;
        }
        if (
          params.applicationId &&
          params.applicationId !== "ALL" &&
          rec.applicationId !== params.applicationId
        ) {
          return false;
        }
        return true;
      });
    }
    const { data } = await apiClient.get<LifecycleRecord[]>("/lifecycle", { params });
    return data;
  },

  async getById(recordId: string): Promise<LifecycleRecord> {
    if (isDemoModeEnabled()) {
      const found = demoStore.lifecycleRecords.find((r) => r.id === recordId);
      if (!found) {
        throw { status: 404, code: "NOT_FOUND", message: "Lifecycle record not found" };
      }
      return found;
    }
    const { data } = await apiClient.get<LifecycleRecord>(`/lifecycle/${recordId}`);
    return data;
  },

  async create(payload: Omit<LifecycleRecord, "id" | "lastUpdatedAt">): Promise<LifecycleRecord> {
    if (isDemoModeEnabled()) {
      const created: LifecycleRecord = {
        ...payload,
        id: `lca_${Math.random().toString(36).slice(2, 8)}`,
        lastUpdatedAt: new Date().toISOString(),
      };
      demoStore.lifecycleRecords.push(created);
      return created;
    }
    const { data } = await apiClient.post<LifecycleRecord>("/lifecycle", payload);
    return data;
  },

  async update(
    recordId: string,
    payload: Partial<LifecycleRecord>
  ): Promise<LifecycleRecord> {
    if (isDemoModeEnabled()) {
      const idx = demoStore.lifecycleRecords.findIndex((r) => r.id === recordId);
      if (idx === -1) {
        throw { status: 404, code: "NOT_FOUND", message: "Lifecycle record not found" };
      }
      const updated: LifecycleRecord = {
        ...demoStore.lifecycleRecords[idx],
        ...payload,
        lastUpdatedAt: new Date().toISOString(),
      };
      demoStore.lifecycleRecords[idx] = updated;
      return updated;
    }
    const { data } = await apiClient.put<LifecycleRecord>(
      `/lifecycle/${recordId}`,
      payload
    );
    return data;
  },

  async getCompleteness(params: QueryParams): Promise<LifecycleCompletenessSummary> {
    if (isDemoModeEnabled()) {
      const records = await this.list(params);
      const totalStages = LIFECYCLE_STAGE_ORDER.length;
      const populatedStages = records.filter((r) => r.dataQuality !== "UNKNOWN").length;
      const measuredOrProviderReportedCount = records.filter(
        (r) => r.dataQuality === "MEASURED" || r.dataQuality === "PROVIDER_REPORTED"
      ).length;
      const estimatedCount = records.filter((r) => r.dataQuality === "ESTIMATED").length;
      const unknownCount = totalStages - populatedStages;

      return {
        organizationId: params.organizationId || "org_allianz_demo",
        applicationId: params.applicationId || "ALL",
        totalStages,
        populatedStages,
        completenessPercent: Math.round((populatedStages / totalStages) * 100),
        measuredOrProviderReportedCount,
        estimatedCount,
        unknownCount: Math.max(0, unknownCount),
      };
    }
    const { data } = await apiClient.get<LifecycleCompletenessSummary>(
      "/lifecycle/completeness",
      { params }
    );
    return data;
  },
};
