import {
  ProcessComparison,
  QueryParams,
  SimulationRequest,
  SimulationResult,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { runDemoSimulation } from "../utils/environmentalCalculations";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export const simulationService = {
  async runSimulation(
    payload: SimulationRequest,
    gridIntensityGPerKwh = 384
  ): Promise<SimulationResult> {
    if (isDemoModeEnabled()) {
      const result = runDemoSimulation(
        payload,
        demoStore.models,
        gridIntensityGPerKwh
      );
      return {
        ...result,
        id: `sim_${Math.random().toString(36).slice(2, 8)}`,
      };
    }
    const { data } = await apiClient.post<SimulationResult>("/simulations", payload);
    return data;
  },

  async getSimulation(simulationId: string): Promise<SimulationResult> {
    const { data } = await apiClient.get<SimulationResult>(
      `/simulations/${simulationId}`
    );
    return data;
  },

  async listProcessComparisons(params: QueryParams): Promise<ProcessComparison[]> {
    if (isDemoModeEnabled()) {
      return demoStore.processComparisons.filter(
        (c) => !params.organizationId || c.organizationId === params.organizationId
      );
    }
    const { data } = await apiClient.get<ProcessComparison[]>(
      "/process-comparisons",
      { params }
    );
    return data;
  },

  async createProcessComparison(
    payload: Omit<ProcessComparison, "id" | "createdAt">
  ): Promise<ProcessComparison> {
    if (isDemoModeEnabled()) {
      const created: ProcessComparison = {
        ...payload,
        id: `cmp_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
      };
      demoStore.processComparisons.unshift(created);
      return created;
    }
    const { data } = await apiClient.post<ProcessComparison>(
      "/process-comparisons",
      payload
    );
    return data;
  },

  async getProcessComparison(comparisonId: string): Promise<ProcessComparison> {
    if (isDemoModeEnabled()) {
      const found = demoStore.processComparisons.find((c) => c.id === comparisonId);
      if (!found) {
        throw { status: 404, code: "NOT_FOUND", message: "Comparison not found" };
      }
      return found;
    }
    const { data } = await apiClient.get<ProcessComparison>(
      `/process-comparisons/${comparisonId}`
    );
    return data;
  },
};
