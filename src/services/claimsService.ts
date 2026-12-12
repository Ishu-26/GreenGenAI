import { ClaimSummaryRequest, ClaimSummaryResponse } from "../types";
import { demoStore } from "../mocks/demoStore";
import { generateDemoClaimSummary } from "../mocks/mockClaims";
import { DEMO_MODEL_IDS } from "../utils/constants";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export const claimsService = {
  async summarizeClaim(
    payload: ClaimSummaryRequest & { file?: File | null; organizationId: string }
  ): Promise<ClaimSummaryResponse> {
    if (isDemoModeEnabled()) {
      // Simulate realistic network & processing delay
      await new Promise((resolve) => setTimeout(resolve, 650));

      const result = generateDemoClaimSummary({
        applicationId: payload.applicationId,
        sampleDocumentId: payload.sampleDocumentId,
        documentText: payload.documentText,
        requestedModelId: payload.requestedModelId,
      });

      const model = demoStore.models.find((m) => m.modelId === result.modelId);
      const provider = model?.provider || "Google Cloud Vertex AI";

      // Register simulated usage record into monitoring store
      demoStore.usageRecords.unshift({
        id: `usg_${Math.random().toString(36).slice(2, 8)}`,
        requestId: result.requestId,
        organizationId: payload.organizationId,
        applicationId: result.applicationId,
        provider,
        modelId: result.modelId,
        inputTokens: result.inputTokens,
        outputTokens: result.outputTokens,
        energyWh: result.energyWh,
        carbonKgCo2e: result.carbonKgCo2e,
        waterLitres:
          result.modelId === DEMO_MODEL_IDS.LOCAL_MODEL
            ? null
            : Number((((result.energyWh ?? 0) / 1000) * 10).toFixed(4)),
        latencyMs: result.latencyMs,
        timestamp: result.generatedAt,
        dataQuality: result.dataQuality,
        status: "SUCCESS",
        evidenceSource: "Simulated Demo Mode Claims Assistant run",
      });

      // Update application metrics & recent activity in demo store
      const metrics = demoStore.applicationMetrics[result.applicationId];
      if (metrics) {
        metrics.requestCount += 1;
        metrics.totalEnergyKwh = Number(
          (metrics.totalEnergyKwh + (result.energyWh ?? 0) / 1000).toFixed(3)
        );
        metrics.totalCarbonKgCo2e = Number(
          (metrics.totalCarbonKgCo2e + (result.carbonKgCo2e ?? 0)).toFixed(4)
        );
        metrics.lastActivityAt = result.generatedAt;
      }

      const app = demoStore.applications.find((a) => a.id === result.applicationId);
      demoStore.recentActivities.unshift({
        id: `act_${Math.random().toString(36).slice(2, 8)}`,
        organizationId: payload.organizationId,
        activity: `Insurance claim summary generated (${result.claimNumber})`,
        applicationId: result.applicationId,
        applicationName: app?.name || "AI Insurance Claims Assistant",
        impactSummary: `${result.energyWh?.toFixed(2) ?? "—"} Wh · ${
          result.carbonKgCo2e ? (result.carbonKgCo2e * 1000).toFixed(2) : "—"
        } g CO₂e (Simulated)`,
        timestamp: result.generatedAt,
        status: "COMPLETED",
      });

      return result;
    }

    if (payload.file) {
      const formData = new FormData();
      formData.append("file", payload.file);
      formData.append("applicationId", payload.applicationId);
      if (payload.requestedModelId) {
        formData.append("requestedModelId", payload.requestedModelId);
      }
      const { data } = await apiClient.post<ClaimSummaryResponse>(
        "/ai/claims/summarize",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      return data;
    }

    const { data } = await apiClient.post<ClaimSummaryResponse>(
      "/ai/claims/summarize",
      {
        applicationId: payload.applicationId,
        documentId: payload.documentId,
        documentText: payload.documentText,
        sampleDocumentId: payload.sampleDocumentId,
        requestedModelId: payload.requestedModelId,
      }
    );
    return data;
  },

  async getClaimSummary(requestId: string): Promise<ClaimSummaryResponse> {
    const { data } = await apiClient.get<ClaimSummaryResponse>(
      `/ai/claims/${requestId}`
    );
    return data;
  },
};
