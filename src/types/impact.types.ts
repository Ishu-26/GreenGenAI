import { DataQuality, LifecycleStage } from "./common.types";

export interface ImpactSummary {
  totalEnergyKwh: number;
  totalCarbonKgCo2e: number;
  totalWaterLitres: number | null;
  totalAiRequests: number;
  averageEnergyWhPerRequest: number;
  lifecycleCompletenessPercent: number;
  previousPeriodCarbonKgCo2e: number;
  carbonChangePercent: number;
}

export interface GreenEfficiencyMetrics {
  efficiencyScore: number;
  renewableEnergySharePercent: number;
  carbonAvoidedKgCo2e: number;
  workloadStatus: "OPTIMIZED" | "MODERATE" | "HIGH_IMPACT";
}

export interface EnergyTrendPoint {
  timestamp: string;
  energyKwh: number;
  carbonKgCo2e: number;
}

export interface CarbonTrendPoint {
  timestamp: string;
  carbonKgCo2e: number;
  previousPeriodCarbonKgCo2e?: number;
}

export interface WaterTrendPoint {
  timestamp: string;
  waterLitres: number | null;
}

export interface LifecycleImpactBreakdown {
  stage: LifecycleStage;
  energyKwh: number | null;
  carbonKgCo2e: number | null;
  waterLitres: number | null;
  dataQuality: DataQuality;
}

export interface EnergyImpact {
  totalEnergyKwh: number;
  averageEnergyWhPerRequest: number;
  applicationBreakdown: {
    applicationId: string;
    applicationName: string;
    energyKwh: number | null;
  }[];
  modelBreakdown: {
    modelId: string;
    modelName: string;
    energyKwh: number | null;
  }[];
}

export interface CarbonImpact {
  totalCarbonKgCo2e: number;
  gridCarbonIntensityGPerKwh: number | null;
  avoidedCarbonKgCo2e: number | null;
  applicationBreakdown: {
    applicationId: string;
    applicationName: string;
    carbonKgCo2e: number | null;
  }[];
  providerBreakdown: {
    provider: string;
    carbonKgCo2e: number | null;
  }[];
}

export interface WaterImpact {
  totalWaterLitres: number | null;
  disclosedSharePercent: number;
  applicationBreakdown: {
    applicationId: string;
    applicationName: string;
    waterLitres: number | null;
  }[];
  providerBreakdown: {
    provider: string;
    waterLitres: number | null;
  }[];
}

export interface RecentActivityItem {
  id: string;
  organizationId: string;
  activity: string;
  applicationId: string;
  applicationName: string;
  impactSummary: string;
  timestamp: string;
  status: "COMPLETED" | "UPDATED" | "REVIEWED" | "WARNING";
}
