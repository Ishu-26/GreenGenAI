export type ReportType =
  | "MONTHLY_ENVIRONMENTAL"
  | "APPLICATION_FOOTPRINT"
  | "LIFECYCLE_ASSESSMENT"
  | "MODEL_COMPARISON"
  | "GREEN_OPTIMIZATION"
  | "ORGANIZATION_SUMMARY";

export interface EnvironmentalReport {
  id: string;
  organizationId: string;
  reportName: string;
  reportType: ReportType | string;
  reportingPeriodStart: string;
  reportingPeriodEnd: string;
  generatedAt: string;
  generatedBy: string;
  status: "GENERATED" | "PROCESSING" | "FAILED";
  fileUrl: string | null;
  applicationId?: string | null;
  summaryHighlights?: {
    totalEnergyKwh: number;
    totalCarbonKgCo2e: number;
    totalWaterLitres: number | null;
    totalRequests: number;
    lifecycleCompletenessPercent: number;
  };
}

export interface GenerateReportRequest {
  organizationId: string;
  reportName: string;
  reportType: ReportType;
  applicationId?: string;
  reportingPeriodStart: string;
  reportingPeriodEnd: string;
}
