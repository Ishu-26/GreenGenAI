import {
  GreenRecommendation,
  QueryParams,
  RecommendationStatus,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export const recommendationService = {
  async list(params: QueryParams): Promise<GreenRecommendation[]> {
    if (isDemoModeEnabled()) {
      return demoStore.recommendations.filter(
        (rec) =>
          (!params.organizationId || rec.organizationId === params.organizationId) &&
          (!params.applicationId ||
            params.applicationId === "ALL" ||
            rec.applicationId === params.applicationId)
      );
    }
    const { data } = await apiClient.get<GreenRecommendation[]>("/recommendations", {
      params,
    });
    return data;
  },

  async getById(recommendationId: string): Promise<GreenRecommendation> {
    if (isDemoModeEnabled()) {
      const found = demoStore.recommendations.find((r) => r.id === recommendationId);
      if (!found) {
        throw { status: 404, code: "NOT_FOUND", message: "Recommendation not found" };
      }
      return found;
    }
    const { data } = await apiClient.get<GreenRecommendation>(
      `/recommendations/${recommendationId}`
    );
    return data;
  },

  async create(
    payload: Omit<GreenRecommendation, "id" | "createdAt">
  ): Promise<GreenRecommendation> {
    if (isDemoModeEnabled()) {
      const created: GreenRecommendation = {
        ...payload,
        id: `rec_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
      };
      demoStore.recommendations.unshift(created);
      return created;
    }
    const { data } = await apiClient.post<GreenRecommendation>(
      "/recommendations",
      payload
    );
    return data;
  },

  async updateStatus(
    recommendationId: string,
    status: RecommendationStatus
  ): Promise<GreenRecommendation> {
    if (isDemoModeEnabled()) {
      const idx = demoStore.recommendations.findIndex(
        (r) => r.id === recommendationId
      );
      if (idx === -1) {
        throw { status: 404, code: "NOT_FOUND", message: "Recommendation not found" };
      }
      demoStore.recommendations[idx] = {
        ...demoStore.recommendations[idx],
        status,
      };
      return demoStore.recommendations[idx];
    }
    const { data } = await apiClient.put<GreenRecommendation>(
      `/recommendations/${recommendationId}/status`,
      { status }
    );
    return data;
  },
};
