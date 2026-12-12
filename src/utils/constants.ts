import { DataQuality, LifecycleStage } from "../types";

export const DEMO_ORGANIZATION_IDS = {
  ALLIANZ_GROUP: "org_allianz_demo",
  ALLIANZ_CLAIMS: "org_allianz_claims_demo",
  SAMPLE_CUSTOMER: "org_customer_demo",
} as const;

export const DEMO_APPLICATION_IDS = {
  CLAIMS_ASSISTANT: "app_claims_assistant",
  CUSTOMER_SUPPORT: "app_customer_support",
  DOCUMENT_PROCESSOR: "app_document_processor",
} as const;

export const DEMO_MODEL_IDS = {
  GEMINI_FLASH: "gemini-flash-demo",
  GEMINI_PRO: "gemini-pro-demo",
  LOCAL_MODEL: "local-model-demo",
} as const;

export const LIFECYCLE_STAGE_ORDER: LifecycleStage[] = [
  "DATA_PREPARATION",
  "MODEL_TRAINING",
  "FINE_TUNING",
  "INFERENCE",
  "MAINTENANCE",
  "HARDWARE_MANUFACTURING",
  "END_OF_LIFE",
];

export const LIFECYCLE_STAGE_LABELS: Record<LifecycleStage, string> = {
  DATA_PREPARATION: "Data Preparation",
  MODEL_TRAINING: "Model Training",
  FINE_TUNING: "Fine-tuning",
  INFERENCE: "Deployment & Inference",
  MAINTENANCE: "Maintenance",
  HARDWARE_MANUFACTURING: "Hardware Manufacturing",
  END_OF_LIFE: "End of Life",
};

export const DATA_QUALITY_LABELS: Record<DataQuality, string> = {
  MEASURED: "Measured",
  PROVIDER_REPORTED: "Provider reported",
  ESTIMATED: "Estimated",
  UNKNOWN: "Unknown",
};

export const ROLE_LABELS: Record<string, string> = {
  PLATFORM_ADMIN: "Platform Admin",
  ORG_ADMIN: "Organization Admin",
  SUSTAINABILITY_MANAGER: "Sustainability Manager",
  AI_DEVELOPER: "AI Developer",
  CUSTOMER_VIEWER: "Customer Viewer",
};

export const CATEGORY_LABELS: Record<string, string> = {
  INSURANCE_CLAIMS: "Insurance Claims",
  CUSTOMER_SUPPORT: "Customer Support",
  DOCUMENT_PROCESSING: "Document Processing",
  RISK_ANALYSIS: "Risk Analysis",
  INTERNAL_PRODUCTIVITY: "Internal Productivity",
  OTHER: "Other",
};
