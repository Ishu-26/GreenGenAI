import {
  CarbonImpact,
  CarbonTrendPoint,
  EnergyImpact,
  EnergyTrendPoint,
  GreenEfficiencyMetrics,
  ImpactSummary,
  LifecycleImpactBreakdown,
  RecentActivityItem,
  WaterImpact,
  WaterTrendPoint,
} from "../types";
import { DEMO_APPLICATION_IDS, DEMO_ORGANIZATION_IDS } from "../utils/constants";

export const MOCK_IMPACT_SUMMARIES: Record<string, ImpactSummary> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: {
    totalEnergyKwh: 125.5,
    totalCarbonKgCo2e: 48.2,
    totalWaterLitres: 1250,
    totalAiRequests: 18420,
    averageEnergyWhPerRequest: 6.81,
    lifecycleCompletenessPercent: 72,
    previousPeriodCarbonKgCo2e: 52.6,
    carbonChangePercent: -8.37,
  },
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: {
    totalEnergyKwh: 62.8,
    totalCarbonKgCo2e: 22.9,
    totalWaterLitres: 580,
    totalAiRequests: 9750,
    averageEnergyWhPerRequest: 6.44,
    lifecycleCompletenessPercent: 64,
    previousPeriodCarbonKgCo2e: 25.4,
    carbonChangePercent: -9.84,
  },
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: {
    totalEnergyKwh: 19.6,
    totalCarbonKgCo2e: 6.4,
    totalWaterLitres: null,
    totalAiRequests: 2450,
    averageEnergyWhPerRequest: 8.0,
    lifecycleCompletenessPercent: 43,
    previousPeriodCarbonKgCo2e: 7.1,
    carbonChangePercent: -9.86,
  },
};

export const MOCK_GREEN_EFFICIENCY: Record<string, GreenEfficiencyMetrics> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: {
    efficiencyScore: 94.2,
    renewableEnergySharePercent: 82,
    carbonAvoidedKgCo2e: 4200,
    workloadStatus: "OPTIMIZED",
  },
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: {
    efficiencyScore: 91.6,
    renewableEnergySharePercent: 78,
    carbonAvoidedKgCo2e: 1850,
    workloadStatus: "OPTIMIZED",
  },
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: {
    efficiencyScore: 84.5,
    renewableEnergySharePercent: 68,
    carbonAvoidedKgCo2e: 620,
    workloadStatus: "MODERATE",
  },
};

export const MOCK_ENERGY_TRENDS: Record<string, EnergyTrendPoint[]> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: [
    { timestamp: "2026-11-14", energyKwh: 16.4, carbonKgCo2e: 6.3 },
    { timestamp: "2026-11-18", energyKwh: 18.2, carbonKgCo2e: 7.0 },
    { timestamp: "2026-11-22", energyKwh: 17.1, carbonKgCo2e: 6.6 },
    { timestamp: "2026-11-26", energyKwh: 19.8, carbonKgCo2e: 7.6 },
    { timestamp: "2026-11-30", energyKwh: 18.5, carbonKgCo2e: 7.1 },
    { timestamp: "2026-12-04", energyKwh: 17.9, carbonKgCo2e: 6.9 },
    { timestamp: "2026-12-08", energyKwh: 17.6, carbonKgCo2e: 6.7 },
  ],
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: [
    { timestamp: "2026-11-14", energyKwh: 8.1, carbonKgCo2e: 3.0 },
    { timestamp: "2026-11-18", energyKwh: 9.2, carbonKgCo2e: 3.4 },
    { timestamp: "2026-11-22", energyKwh: 8.8, carbonKgCo2e: 3.2 },
    { timestamp: "2026-11-26", energyKwh: 9.6, carbonKgCo2e: 3.5 },
    { timestamp: "2026-11-30", energyKwh: 9.0, carbonKgCo2e: 3.3 },
    { timestamp: "2026-12-04", energyKwh: 9.1, carbonKgCo2e: 3.3 },
    { timestamp: "2026-12-08", energyKwh: 9.0, carbonKgCo2e: 3.2 },
  ],
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: [
    { timestamp: "2026-11-14", energyKwh: 2.5, carbonKgCo2e: 0.82 },
    { timestamp: "2026-11-18", energyKwh: 2.8, carbonKgCo2e: 0.92 },
    { timestamp: "2026-11-22", energyKwh: 2.7, carbonKgCo2e: 0.89 },
    { timestamp: "2026-11-26", energyKwh: 3.1, carbonKgCo2e: 1.02 },
    { timestamp: "2026-11-30", energyKwh: 2.9, carbonKgCo2e: 0.95 },
    { timestamp: "2026-12-04", energyKwh: 2.8, carbonKgCo2e: 0.92 },
    { timestamp: "2026-12-08", energyKwh: 2.8, carbonKgCo2e: 0.88 },
  ],
};

export const MOCK_CARBON_TRENDS: Record<string, CarbonTrendPoint[]> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: [
    { timestamp: "2026-11-14", carbonKgCo2e: 6.3, previousPeriodCarbonKgCo2e: 7.1 },
    { timestamp: "2026-11-18", carbonKgCo2e: 7.0, previousPeriodCarbonKgCo2e: 7.4 },
    { timestamp: "2026-11-22", carbonKgCo2e: 6.6, previousPeriodCarbonKgCo2e: 7.3 },
    { timestamp: "2026-11-26", carbonKgCo2e: 7.6, previousPeriodCarbonKgCo2e: 8.1 },
    { timestamp: "2026-11-30", carbonKgCo2e: 7.1, previousPeriodCarbonKgCo2e: 7.8 },
    { timestamp: "2026-12-04", carbonKgCo2e: 6.9, previousPeriodCarbonKgCo2e: 7.5 },
    { timestamp: "2026-12-08", carbonKgCo2e: 6.7, previousPeriodCarbonKgCo2e: 7.4 },
  ],
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: [
    { timestamp: "2026-11-14", carbonKgCo2e: 3.0, previousPeriodCarbonKgCo2e: 3.4 },
    { timestamp: "2026-11-18", carbonKgCo2e: 3.4, previousPeriodCarbonKgCo2e: 3.7 },
    { timestamp: "2026-11-22", carbonKgCo2e: 3.2, previousPeriodCarbonKgCo2e: 3.6 },
    { timestamp: "2026-11-26", carbonKgCo2e: 3.5, previousPeriodCarbonKgCo2e: 3.8 },
    { timestamp: "2026-11-30", carbonKgCo2e: 3.3, previousPeriodCarbonKgCo2e: 3.7 },
    { timestamp: "2026-12-04", carbonKgCo2e: 3.3, previousPeriodCarbonKgCo2e: 3.6 },
    { timestamp: "2026-12-08", carbonKgCo2e: 3.2, previousPeriodCarbonKgCo2e: 3.6 },
  ],
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: [
    { timestamp: "2026-11-14", carbonKgCo2e: 0.82, previousPeriodCarbonKgCo2e: 0.94 },
    { timestamp: "2026-11-18", carbonKgCo2e: 0.92, previousPeriodCarbonKgCo2e: 1.01 },
    { timestamp: "2026-11-22", carbonKgCo2e: 0.89, previousPeriodCarbonKgCo2e: 0.98 },
    { timestamp: "2026-11-26", carbonKgCo2e: 1.02, previousPeriodCarbonKgCo2e: 1.12 },
    { timestamp: "2026-11-30", carbonKgCo2e: 0.95, previousPeriodCarbonKgCo2e: 1.05 },
    { timestamp: "2026-12-04", carbonKgCo2e: 0.92, previousPeriodCarbonKgCo2e: 1.01 },
    { timestamp: "2026-12-08", carbonKgCo2e: 0.88, previousPeriodCarbonKgCo2e: 0.99 },
  ],
};

export const MOCK_WATER_TRENDS: Record<string, WaterTrendPoint[]> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: [
    { timestamp: "2026-11-14", waterLitres: 168 },
    { timestamp: "2026-11-18", waterLitres: 185 },
    { timestamp: "2026-11-22", waterLitres: 172 },
    { timestamp: "2026-11-26", waterLitres: 194 },
    { timestamp: "2026-11-30", waterLitres: 180 },
    { timestamp: "2026-12-04", waterLitres: 176 },
    { timestamp: "2026-12-08", waterLitres: 175 },
  ],
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: [
    { timestamp: "2026-11-14", waterLitres: 78 },
    { timestamp: "2026-11-18", waterLitres: 86 },
    { timestamp: "2026-11-22", waterLitres: 82 },
    { timestamp: "2026-11-26", waterLitres: 89 },
    { timestamp: "2026-11-30", waterLitres: 83 },
    { timestamp: "2026-12-04", waterLitres: 82 },
    { timestamp: "2026-12-08", waterLitres: 80 },
  ],
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: [
    { timestamp: "2026-11-14", waterLitres: null },
    { timestamp: "2026-11-18", waterLitres: null },
    { timestamp: "2026-11-22", waterLitres: null },
    { timestamp: "2026-11-26", waterLitres: null },
    { timestamp: "2026-11-30", waterLitres: null },
    { timestamp: "2026-12-04", waterLitres: null },
    { timestamp: "2026-12-08", waterLitres: null },
  ],
};

export const MOCK_LIFECYCLE_BREAKDOWN: Record<string, LifecycleImpactBreakdown[]> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: [
    {
      stage: "DATA_PREPARATION",
      energyKwh: 14.2,
      carbonKgCo2e: 5.4,
      waterLitres: 115,
      dataQuality: "ESTIMATED",
    },
    {
      stage: "MODEL_TRAINING",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
    {
      stage: "FINE_TUNING",
      energyKwh: 22.8,
      carbonKgCo2e: 8.7,
      waterLitres: 190,
      dataQuality: "PROVIDER_REPORTED",
    },
    {
      stage: "INFERENCE",
      energyKwh: 125.5,
      carbonKgCo2e: 48.2,
      waterLitres: 1250,
      dataQuality: "ESTIMATED",
    },
    {
      stage: "HARDWARE_MANUFACTURING",
      energyKwh: 38.0,
      carbonKgCo2e: 16.4,
      waterLitres: null,
      dataQuality: "ESTIMATED",
    },
    {
      stage: "MAINTENANCE",
      energyKwh: 9.6,
      carbonKgCo2e: 3.7,
      waterLitres: 64,
      dataQuality: "MEASURED",
    },
    {
      stage: "END_OF_LIFE",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
  ],
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: [
    {
      stage: "DATA_PREPARATION",
      energyKwh: 7.4,
      carbonKgCo2e: 2.7,
      waterLitres: 62,
      dataQuality: "ESTIMATED",
    },
    {
      stage: "MODEL_TRAINING",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
    {
      stage: "FINE_TUNING",
      energyKwh: 11.2,
      carbonKgCo2e: 4.1,
      waterLitres: 95,
      dataQuality: "PROVIDER_REPORTED",
    },
    {
      stage: "INFERENCE",
      energyKwh: 62.8,
      carbonKgCo2e: 22.9,
      waterLitres: 580,
      dataQuality: "ESTIMATED",
    },
    {
      stage: "HARDWARE_MANUFACTURING",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
    {
      stage: "MAINTENANCE",
      energyKwh: 4.8,
      carbonKgCo2e: 1.7,
      waterLitres: null,
      dataQuality: "ESTIMATED",
    },
    {
      stage: "END_OF_LIFE",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
  ],
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: [
    {
      stage: "DATA_PREPARATION",
      energyKwh: 3.2,
      carbonKgCo2e: 1.0,
      waterLitres: null,
      dataQuality: "ESTIMATED",
    },
    {
      stage: "MODEL_TRAINING",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
    {
      stage: "FINE_TUNING",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
    {
      stage: "INFERENCE",
      energyKwh: 19.6,
      carbonKgCo2e: 6.4,
      waterLitres: null,
      dataQuality: "MEASURED",
    },
    {
      stage: "HARDWARE_MANUFACTURING",
      energyKwh: 6.5,
      carbonKgCo2e: 2.1,
      waterLitres: null,
      dataQuality: "ESTIMATED",
    },
    {
      stage: "MAINTENANCE",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
    {
      stage: "END_OF_LIFE",
      energyKwh: null,
      carbonKgCo2e: null,
      waterLitres: null,
      dataQuality: "UNKNOWN",
    },
  ],
};

export const MOCK_ENERGY_IMPACT: Record<string, EnergyImpact> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: {
    totalEnergyKwh: 125.5,
    averageEnergyWhPerRequest: 6.81,
    applicationBreakdown: [
      {
        applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
        applicationName: "AI Insurance Claims Assistant",
        energyKwh: 52.8,
      },
      {
        applicationId: DEMO_APPLICATION_IDS.CUSTOMER_SUPPORT,
        applicationName: "Policyholder Support Copilot",
        energyKwh: 44.3,
      },
      {
        applicationId: DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR,
        applicationName: "Underwriting Document Classifier",
        energyKwh: 28.4,
      },
    ],
    modelBreakdown: [
      { modelId: "gemini-flash-demo", modelName: "Gemini Flash (Demo)", energyKwh: 52.8 },
      { modelId: "gemini-pro-demo", modelName: "Gemini Pro (Demo)", energyKwh: 44.3 },
      { modelId: "local-model-demo", modelName: "Open-Source Local (Demo)", energyKwh: 28.4 },
    ],
  },
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: {
    totalEnergyKwh: 62.8,
    averageEnergyWhPerRequest: 6.44,
    applicationBreakdown: [
      {
        applicationId: "app_risk_triage_claims",
        applicationName: "Motor Claims Triage Engine",
        energyKwh: 34.2,
      },
      {
        applicationId: "app_fraud_pattern_review",
        applicationName: "SIU Evidence Narrative Reviewer",
        energyKwh: 28.6,
      },
    ],
    modelBreakdown: [
      { modelId: "gemini-flash-demo", modelName: "Gemini Flash (Demo)", energyKwh: 34.2 },
      { modelId: "gemini-pro-demo", modelName: "Gemini Pro (Demo)", energyKwh: 28.6 },
    ],
  },
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: {
    totalEnergyKwh: 19.6,
    averageEnergyWhPerRequest: 8.0,
    applicationBreakdown: [
      {
        applicationId: "app_customer_kyc_brief",
        applicationName: "Commercial Onboarding Brief",
        energyKwh: 19.6,
      },
    ],
    modelBreakdown: [
      { modelId: "local-model-demo", modelName: "Open-Source Local (Demo)", energyKwh: 19.6 },
    ],
  },
};

export const MOCK_CARBON_IMPACT: Record<string, CarbonImpact> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: {
    totalCarbonKgCo2e: 48.2,
    gridCarbonIntensityGPerKwh: 384,
    avoidedCarbonKgCo2e: 4.4,
    applicationBreakdown: [
      {
        applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
        applicationName: "AI Insurance Claims Assistant",
        carbonKgCo2e: 20.3,
      },
      {
        applicationId: DEMO_APPLICATION_IDS.CUSTOMER_SUPPORT,
        applicationName: "Policyholder Support Copilot",
        carbonKgCo2e: 17.0,
      },
      {
        applicationId: DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR,
        applicationName: "Underwriting Document Classifier",
        carbonKgCo2e: 10.9,
      },
    ],
    providerBreakdown: [
      { provider: "Google Cloud Vertex AI", carbonKgCo2e: 37.3 },
      { provider: "On-Premise Kubernetes GPU", carbonKgCo2e: 10.9 },
    ],
  },
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: {
    totalCarbonKgCo2e: 22.9,
    gridCarbonIntensityGPerKwh: 365,
    avoidedCarbonKgCo2e: 2.5,
    applicationBreakdown: [
      {
        applicationId: "app_risk_triage_claims",
        applicationName: "Motor Claims Triage Engine",
        carbonKgCo2e: 12.5,
      },
      {
        applicationId: "app_fraud_pattern_review",
        applicationName: "SIU Evidence Narrative Reviewer",
        carbonKgCo2e: 10.4,
      },
    ],
    providerBreakdown: [
      { provider: "Google Cloud Vertex AI", carbonKgCo2e: 22.9 },
    ],
  },
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: {
    totalCarbonKgCo2e: 6.4,
    gridCarbonIntensityGPerKwh: 328,
    avoidedCarbonKgCo2e: 0.7,
    applicationBreakdown: [
      {
        applicationId: "app_customer_kyc_brief",
        applicationName: "Commercial Onboarding Brief",
        carbonKgCo2e: 6.4,
      },
    ],
    providerBreakdown: [
      { provider: "On-Premise Kubernetes GPU", carbonKgCo2e: 6.4 },
    ],
  },
};

export const MOCK_WATER_IMPACT: Record<string, WaterImpact> = {
  [DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP]: {
    totalWaterLitres: 1250,
    disclosedSharePercent: 78,
    applicationBreakdown: [
      {
        applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
        applicationName: "AI Insurance Claims Assistant",
        waterLitres: 510,
      },
      {
        applicationId: DEMO_APPLICATION_IDS.CUSTOMER_SUPPORT,
        applicationName: "Policyholder Support Copilot",
        waterLitres: 480,
      },
      {
        applicationId: DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR,
        applicationName: "Underwriting Document Classifier",
        waterLitres: 260,
      },
    ],
    providerBreakdown: [
      { provider: "Google Cloud Vertex AI", waterLitres: 990 },
      { provider: "On-Premise Kubernetes GPU", waterLitres: 260 },
    ],
  },
  [DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS]: {
    totalWaterLitres: 580,
    disclosedSharePercent: 72,
    applicationBreakdown: [
      {
        applicationId: "app_risk_triage_claims",
        applicationName: "Motor Claims Triage Engine",
        waterLitres: 310,
      },
      {
        applicationId: "app_fraud_pattern_review",
        applicationName: "SIU Evidence Narrative Reviewer",
        waterLitres: 270,
      },
    ],
    providerBreakdown: [
      { provider: "Google Cloud Vertex AI", waterLitres: 580 },
    ],
  },
  [DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER]: {
    totalWaterLitres: null,
    disclosedSharePercent: 0,
    applicationBreakdown: [
      {
        applicationId: "app_customer_kyc_brief",
        applicationName: "Commercial Onboarding Brief",
        waterLitres: null,
      },
    ],
    providerBreakdown: [
      { provider: "On-Premise Kubernetes GPU", waterLitres: null },
    ],
  },
};

export const MOCK_RECENT_ACTIVITIES: RecentActivityItem[] = [
  {
    id: "act_01",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    activity: "Insurance claim summary generated (CLM-2026-001)",
    applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
    applicationName: "AI Insurance Claims Assistant",
    impactSummary: "4.18 Wh · 1.61 g CO₂e (Estimated)",
    timestamp: "2026-12-12T05:10:00Z",
    status: "COMPLETED",
  },
  {
    id: "act_02",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    activity: "Model recommendation completed: Flash routing",
    applicationId: DEMO_APPLICATION_IDS.CUSTOMER_SUPPORT,
    applicationName: "Policyholder Support Copilot",
    impactSummary: "Projected -16.4 kg CO₂e / mo",
    timestamp: "2026-12-12T04:45:00Z",
    status: "REVIEWED",
  },
  {
    id: "act_03",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    activity: "Carbon assessment updated (Electricity Maps DE-LU)",
    applicationId: DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR,
    applicationName: "Underwriting Document Classifier",
    impactSummary: "384 gCO₂e/kWh grid factor applied",
    timestamp: "2026-12-12T03:30:00Z",
    status: "UPDATED",
  },
  {
    id: "act_04",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    activity: "Environmental report generated (Nov-Dec 2026)",
    applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
    applicationName: "AI Insurance Claims Assistant",
    impactSummary: "125.5 kWh · 48.2 kg CO₂e",
    timestamp: "2026-12-11T17:15:00Z",
    status: "COMPLETED",
  },
  {
    id: "act_05",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS,
    activity: "Motor claim triage batch evaluated",
    applicationId: "app_risk_triage_claims",
    applicationName: "Motor Claims Triage Engine",
    impactSummary: "3.92 Wh / req · 1.43 g CO₂e",
    timestamp: "2026-12-12T05:00:00Z",
    status: "COMPLETED",
  },
  {
    id: "act_06",
    organizationId: DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER,
    activity: "Water telemetry flagged as not disclosed",
    applicationId: "app_customer_kyc_brief",
    applicationName: "Commercial Onboarding Brief",
    impactSummary: "Water impact: Data unavailable",
    timestamp: "2026-12-11T18:10:00Z",
    status: "WARNING",
  },
];
