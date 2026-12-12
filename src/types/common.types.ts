export type DataQuality =
  | "MEASURED"
  | "PROVIDER_REPORTED"
  | "ESTIMATED"
  | "UNKNOWN";

export type LifecycleStage =
  | "DATA_PREPARATION"
  | "MODEL_TRAINING"
  | "FINE_TUNING"
  | "INFERENCE"
  | "HARDWARE_MANUFACTURING"
  | "MAINTENANCE"
  | "END_OF_LIFE";

export interface QueryParams {
  organizationId?: string;
  applicationId?: string;
  startDate?: string;
  endDate?: string;
  page?: number;
  size?: number;
  sortBy?: string;
  sortDirection?: "ASC" | "DESC";
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
}

export type DataSourceStatus = "CONNECTED" | "AVAILABLE" | "NOT_CONFIGURED" | "ERROR";
export type DataSourceType = "API" | "LOCAL_TOOL" | "MANUAL";

export interface EnvironmentalDataSource {
  id: string;
  name: string;
  category: string;
  description: string;
  status: DataSourceStatus;
  lastSyncAt: string | null;
  sourceType: DataSourceType;
  documentationUrl: string;
  simulatedInDemo: boolean;
}

export interface OrganizationSettings {
  organizationId: string;
  defaultGridCarbonIntensityGPerKwh: number;
  preferredEnergyUnit: "kWh" | "Wh";
  defaultCurrency: "EUR" | "USD" | "GBP";
  defaultReportingPeriod: "7D" | "30D" | "90D" | "YTD";
  waterImpactAvailable: boolean;
  methodologyVersion: string;
  emailAlertsEnabled: boolean;
  highCarbonThresholdKgPerDay: number;
  weeklyDigestEnabled: boolean;
  apiBaseUrl: string;
  demoMode: boolean;
}
