import { DataQuality } from "./common.types";

export type RequestStatus = "SUCCESS" | "FAILED" | "PENDING";

export interface AiUsageRecord {
  id: string;
  requestId: string;
  organizationId: string;
  applicationId: string;
  provider: string;
  modelId: string;
  inputTokens: number | null;
  outputTokens: number | null;
  energyWh: number | null;
  carbonKgCo2e: number | null;
  waterLitres: number | null;
  latencyMs: number | null;
  timestamp: string;
  dataQuality: DataQuality;
  status: RequestStatus;
  evidenceSource?: string;
}
