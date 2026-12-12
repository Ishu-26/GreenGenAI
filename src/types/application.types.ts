export type ApplicationStatus =
  | "ACTIVE"
  | "INACTIVE"
  | "MONITORING"
  | "ERROR";

export type ApplicationCategory =
  | "INSURANCE_CLAIMS"
  | "CUSTOMER_SUPPORT"
  | "DOCUMENT_PROCESSING"
  | "RISK_ANALYSIS"
  | "INTERNAL_PRODUCTIVITY"
  | "OTHER";

export interface AiApplication {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  category: ApplicationCategory;
  provider: string;
  modelId: string;
  status: ApplicationStatus;
  createdAt: string;
  updatedAt: string;
}

export interface AiApplicationMetrics {
  applicationId: string;
  requestCount: number;
  totalEnergyKwh: number;
  totalCarbonKgCo2e: number;
  totalWaterLitres: number | null;
  lastActivityAt: string;
}
