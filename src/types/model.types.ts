import { DataQuality } from "./common.types";

export interface ModelBenchmark {
  modelId: string;
  modelName: string;
  provider: string;
  energyWhPerRequest: number | null;
  carbonGCo2ePerRequest: number | null;
  latencyMs: number | null;
  costPerRequest: number | null;
  currency: string;
  qualityScorePercent: number | null;
  dataQuality: DataQuality;
  deploymentType: "CLOUD_API" | "SELF_HOSTED";
  summaryNotes?: string;
}

export interface ModelComparisonCriteria {
  taskType:
    | "CLAIM_SUMMARIZATION"
    | "CUSTOMER_CHAT"
    | "DOCUMENT_EXTRACTION"
    | "RISK_SCORING";
  minQualityPercent: number;
  maxLatencyMs: number;
  maxCostPerRequest: number;
  privacyRequirement: "STANDARD_EU_CLOUD" | "STRICT_ON_PREMISE";
  preferredProvider: string;
}

export interface ModelComparisonAnalysis {
  candidates: ModelBenchmark[];
  lowestEnergyCandidate: ModelBenchmark | null;
  lowestCarbonCandidate: ModelBenchmark | null;
  fastestCandidate: ModelBenchmark | null;
  lowestCostCandidate: ModelBenchmark | null;
  recommendedCandidate: ModelBenchmark | null;
  explanation: string;
  qualifyingModelIds: string[];
}
