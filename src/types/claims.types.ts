import { DataQuality } from "./common.types";

export interface ClaimSummaryRequest {
  applicationId: string;
  documentId?: string;
  documentText?: string;
  sampleDocumentId?: string;
  requestedModelId?: string;
}

export interface ClaimSummaryResponse {
  requestId: string;
  applicationId: string;
  modelId: string;
  summary: string;
  claimNumber: string;
  claimType: string;
  incidentDate: string;
  estimatedClaimAmount: number | null;
  keyFindings: string[];
  riskIndicators: string[];
  recommendedNextSteps: string[];
  inputTokens: number | null;
  outputTokens: number | null;
  latencyMs: number;
  energyWh: number | null;
  carbonKgCo2e: number | null;
  dataQuality: DataQuality;
  generatedAt: string;
}

export interface SampleClaimDocument {
  id: string;
  claimNumber: string;
  title: string;
  claimType: string;
  fileName: string;
  fileSizeLabel: string;
  content: string;
}
