import { DataQuality, LifecycleStage } from "./common.types";

export interface LifecycleRecord {
  id: string;
  organizationId: string;
  applicationId: string;
  stage: LifecycleStage;
  energyKwh: number | null;
  carbonKgCo2e: number | null;
  waterLitres: number | null;
  dataQuality: DataQuality;
  evidenceSource: string | null;
  methodologyVersion: string;
  lastUpdatedAt: string;
  notes: string | null;
}

export interface LifecycleCompletenessSummary {
  organizationId: string;
  applicationId: string;
  totalStages: number;
  populatedStages: number;
  completenessPercent: number;
  measuredOrProviderReportedCount: number;
  estimatedCount: number;
  unknownCount: number;
}
