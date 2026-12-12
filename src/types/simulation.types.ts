export type WorkloadScheduleStrategy =
  | "IMMEDIATE"
  | "LOW_CARBON_WINDOW"
  | "OFF_PEAK_BATCH";

export interface SimulationRequest {
  applicationId: string;
  modelId: string;
  numberOfRequests: number;
  averageInputTokens: number;
  averageOutputTokens: number;
  promptReductionPercent: number;
  cachingPercent: number;
  renewableEnergySharePercent: number;
  scheduleStrategy?: WorkloadScheduleStrategy;
}

export interface SimulationResult {
  id?: string;
  baselineEnergyKwh: number;
  projectedEnergyKwh: number;
  baselineCarbonKgCo2e: number;
  projectedCarbonKgCo2e: number;
  energySavedKwh: number;
  carbonSavedKgCo2e: number;
  energyReductionPercent: number;
  carbonReductionPercent: number;
  assumptions: string[];
}

export interface ProcessComparison {
  id: string;
  organizationId: string;
  processName: string;
  traditionalProcessingTimeMinutes: number | null;
  aiProcessingTimeMinutes: number | null;
  traditionalEnergyKwh: number | null;
  aiEnergyKwh: number | null;
  traditionalCarbonKgCo2e: number | null;
  aiCarbonKgCo2e: number | null;
  humanInvolvementNote: string;
  gridCarbonIntensityGPerKwh: number;
  casesProcessed: number;
  systemBoundaryNotes: string;
  createdAt: string;
}
