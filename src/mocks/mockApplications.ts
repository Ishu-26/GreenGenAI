import { AiApplication, AiApplicationMetrics } from "../types";
import {
  DEMO_APPLICATION_IDS,
  DEMO_MODEL_IDS,
  DEMO_ORGANIZATION_IDS,
} from "../utils/constants";

export const MOCK_APPLICATIONS: AiApplication[] = [
  {
    id: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    name: "AI Insurance Claims Assistant",
    description:
      "Structured summarization, entity extraction, and risk flagging for motor, property, and health claim dossiers.",
    category: "INSURANCE_CLAIMS",
    provider: "Google Cloud Vertex AI",
    modelId: DEMO_MODEL_IDS.GEMINI_FLASH,
    status: "ACTIVE",
    createdAt: "2026-01-20T10:00:00Z",
    updatedAt: "2026-12-12T05:10:00Z",
  },
  {
    id: DEMO_APPLICATION_IDS.CUSTOMER_SUPPORT,
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    name: "Policyholder Support Copilot",
    description:
      "Drafts policy coverage explanations and renewal responses for regional service desk specialists.",
    category: "CUSTOMER_SUPPORT",
    provider: "Google Cloud Vertex AI",
    modelId: DEMO_MODEL_IDS.GEMINI_PRO,
    status: "ACTIVE",
    createdAt: "2026-02-10T11:20:00Z",
    updatedAt: "2026-12-12T04:45:00Z",
  },
  {
    id: DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR,
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    name: "Underwriting Document Classifier",
    description:
      "Local privacy-preserving extraction of commercial property inspection schedules and endorsements.",
    category: "DOCUMENT_PROCESSING",
    provider: "On-Premise Kubernetes GPU",
    modelId: DEMO_MODEL_IDS.LOCAL_MODEL,
    status: "MONITORING",
    createdAt: "2026-03-04T09:15:00Z",
    updatedAt: "2026-12-11T22:30:00Z",
  },
  {
    id: "app_risk_triage_claims",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS,
    name: "Motor Claims Triage Engine",
    description:
      "Automated severity classification and repair estimate cross-checking for European motor claims.",
    category: "RISK_ANALYSIS",
    provider: "Google Cloud Vertex AI",
    modelId: DEMO_MODEL_IDS.GEMINI_FLASH,
    status: "ACTIVE",
    createdAt: "2026-02-14T08:00:00Z",
    updatedAt: "2026-12-12T05:00:00Z",
  },
  {
    id: "app_fraud_pattern_review",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS,
    name: "SIU Evidence Narrative Reviewer",
    description:
      "Cross-references claim narratives against policy terms for Special Investigation Unit review.",
    category: "INSURANCE_CLAIMS",
    provider: "Google Cloud Vertex AI",
    modelId: DEMO_MODEL_IDS.GEMINI_PRO,
    status: "ACTIVE",
    createdAt: "2026-03-11T13:10:00Z",
    updatedAt: "2026-12-12T03:25:00Z",
  },
  {
    id: "app_customer_kyc_brief",
    organizationId: DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER,
    name: "Commercial Onboarding Brief",
    description:
      "Synthesizes public corporate registry filings for commercial account onboarding teams.",
    category: "INTERNAL_PRODUCTIVITY",
    provider: "On-Premise Kubernetes GPU",
    modelId: DEMO_MODEL_IDS.LOCAL_MODEL,
    status: "ACTIVE",
    createdAt: "2026-04-02T10:40:00Z",
    updatedAt: "2026-12-11T18:10:00Z",
  },
];

// Matches the exact org_allianz_demo totals:
// 52.8 + 44.3 + 28.4 = 125.5 kWh
// 20.3 + 17.0 + 10.9 = 48.2 kg CO2e
// 510 + 480 + 260 = 1250 L
// 9240 + 5180 + 4000 = 18420 requests
export const MOCK_APPLICATION_METRICS: Record<string, AiApplicationMetrics> = {
  [DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT]: {
    applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
    requestCount: 9240,
    totalEnergyKwh: 52.8,
    totalCarbonKgCo2e: 20.3,
    totalWaterLitres: 510,
    lastActivityAt: "2026-12-12T05:10:00Z",
  },
  [DEMO_APPLICATION_IDS.CUSTOMER_SUPPORT]: {
    applicationId: DEMO_APPLICATION_IDS.CUSTOMER_SUPPORT,
    requestCount: 5180,
    totalEnergyKwh: 44.3,
    totalCarbonKgCo2e: 17.0,
    totalWaterLitres: 480,
    lastActivityAt: "2026-12-12T04:45:00Z",
  },
  [DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR]: {
    applicationId: DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR,
    requestCount: 4000,
    totalEnergyKwh: 28.4,
    totalCarbonKgCo2e: 10.9,
    totalWaterLitres: 260,
    lastActivityAt: "2026-12-11T22:30:00Z",
  },
  app_risk_triage_claims: {
    applicationId: "app_risk_triage_claims",
    requestCount: 6840,
    totalEnergyKwh: 34.2,
    totalCarbonKgCo2e: 12.5,
    totalWaterLitres: 310,
    lastActivityAt: "2026-12-12T05:00:00Z",
  },
  app_fraud_pattern_review: {
    applicationId: "app_fraud_pattern_review",
    requestCount: 2910,
    totalEnergyKwh: 28.6,
    totalCarbonKgCo2e: 10.4,
    totalWaterLitres: 270,
    lastActivityAt: "2026-12-12T03:25:00Z",
  },
  app_customer_kyc_brief: {
    applicationId: "app_customer_kyc_brief",
    requestCount: 2450,
    totalEnergyKwh: 19.6,
    totalCarbonKgCo2e: 6.4,
    totalWaterLitres: null,
    lastActivityAt: "2026-12-11T18:10:00Z",
  },
};
