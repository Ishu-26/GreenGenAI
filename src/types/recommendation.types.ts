export type RecommendationPriority = "HIGH" | "MEDIUM" | "LOW";

export type RecommendationStatus =
  | "NEW"
  | "ACCEPTED"
  | "REJECTED"
  | "IMPLEMENTED";

export interface GreenRecommendation {
  id: string;
  organizationId: string;
  applicationId: string;
  title: string;
  description: string;
  whyItMatters: string;
  recommendationType: string;
  priority: RecommendationPriority;
  estimatedEnergySavingKwh: number | null;
  estimatedCarbonSavingKgCo2e: number | null;
  estimatedCostSaving: number | null;
  currency: string;
  status: RecommendationStatus;
  createdAt: string;
}
