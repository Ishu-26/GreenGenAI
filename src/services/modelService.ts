import {
  ModelBenchmark,
  ModelComparisonAnalysis,
  ModelComparisonCriteria,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export const modelService = {
  async listModels(): Promise<ModelBenchmark[]> {
    if (isDemoModeEnabled()) {
      return demoStore.models;
    }
    const { data } = await apiClient.get<ModelBenchmark[]>("/models");
    return data;
  },

  async getBenchmarks(): Promise<ModelBenchmark[]> {
    if (isDemoModeEnabled()) {
      return demoStore.models;
    }
    const { data } = await apiClient.get<ModelBenchmark[]>("/models/benchmarks");
    return data;
  },

  async compareModels(
    criteria: ModelComparisonCriteria
  ): Promise<ModelComparisonAnalysis> {
    if (isDemoModeEnabled()) {
      const candidates = demoStore.models;

      const withEnergy = candidates.filter((m) => m.energyWhPerRequest !== null);
      const withCarbon = candidates.filter((m) => m.carbonGCo2ePerRequest !== null);
      const withLatency = candidates.filter((m) => m.latencyMs !== null);
      const withCost = candidates.filter((m) => m.costPerRequest !== null);

      const lowestEnergyCandidate =
        [...withEnergy].sort(
          (a, b) => (a.energyWhPerRequest ?? 999) - (b.energyWhPerRequest ?? 999)
        )[0] ?? null;
      const lowestCarbonCandidate =
        [...withCarbon].sort(
          (a, b) => (a.carbonGCo2ePerRequest ?? 999) - (b.carbonGCo2ePerRequest ?? 999)
        )[0] ?? null;
      const fastestCandidate =
        [...withLatency].sort(
          (a, b) => (a.latencyMs ?? 99999) - (b.latencyMs ?? 99999)
        )[0] ?? null;
      const lowestCostCandidate =
        [...withCost].sort(
          (a, b) => (a.costPerRequest ?? 999) - (b.costPerRequest ?? 999)
        )[0] ?? null;

      // Filter strictly by constraints — never recommend a model failing quality or privacy
      const qualifying = candidates.filter((m) => {
        if ((m.qualityScorePercent ?? 0) < criteria.minQualityPercent) return false;
        if ((m.latencyMs ?? Number.MAX_SAFE_INTEGER) > criteria.maxLatencyMs)
          return false;
        if ((m.costPerRequest ?? Number.MAX_SAFE_INTEGER) > criteria.maxCostPerRequest)
          return false;
        if (
          criteria.privacyRequirement === "STRICT_ON_PREMISE" &&
          m.deploymentType !== "SELF_HOSTED"
        ) {
          return false;
        }
        return true;
      });

      const preferredFiltered =
        criteria.preferredProvider !== "ANY"
          ? qualifying.filter((m) => m.provider === criteria.preferredProvider)
          : qualifying;

      const pool = preferredFiltered.length > 0 ? preferredFiltered : qualifying;

      // Rank qualifying models by lowest operational carbon, then energy
      const recommendedCandidate =
        [...pool].sort(
          (a, b) =>
            (a.carbonGCo2ePerRequest ?? 999) - (b.carbonGCo2ePerRequest ?? 999)
        )[0] ?? null;

      let explanation = "";
      if (recommendedCandidate) {
        explanation = `${recommendedCandidate.modelName} is recommended for ${criteria.taskType
          .replace(/_/g, " ")
          .toLowerCase()} because it satisfies your minimum quality threshold (${
          criteria.minQualityPercent
        }%), latency ceiling (${criteria.maxLatencyMs} ms), cost budget (EUR ${criteria.maxCostPerRequest.toFixed(
          4
        )}), and ${
          criteria.privacyRequirement === "STRICT_ON_PREMISE"
            ? "strict on-premise residency"
            : "EU cloud privacy"
        } while delivering the lowest operational carbon (${recommendedCandidate.carbonGCo2ePerRequest?.toFixed(
          2
        )} g CO₂e/request, illustrative demo data) among qualifying models.`;
      } else {
        explanation =
          "No model benchmark meets all selected constraints simultaneously. Consider adjusting the minimum quality threshold, latency ceiling, or privacy residency requirement.";
      }

      return {
        candidates,
        lowestEnergyCandidate,
        lowestCarbonCandidate,
        fastestCandidate,
        lowestCostCandidate,
        recommendedCandidate,
        explanation,
        qualifyingModelIds: qualifying.map((m) => m.modelId),
      };
    }

    const { data } = await apiClient.post<ModelComparisonAnalysis>(
      "/models/compare",
      criteria
    );
    return data;
  },
};
