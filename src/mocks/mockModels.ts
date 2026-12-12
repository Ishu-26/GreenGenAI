import { ModelBenchmark } from "../types";
import { DEMO_MODEL_IDS } from "../utils/constants";

export const MOCK_MODELS: ModelBenchmark[] = [
  {
    modelId: DEMO_MODEL_IDS.GEMINI_FLASH,
    modelName: "Gemini Flash (Demo)",
    provider: "Google Cloud Vertex AI",
    energyWhPerRequest: 3.85,
    carbonGCo2ePerRequest: 1.48,
    latencyMs: 580,
    costPerRequest: 0.0014,
    currency: "EUR",
    qualityScorePercent: 91.5,
    dataQuality: "ESTIMATED",
    deploymentType: "CLOUD_API",
    summaryNotes:
      "Fast, lower-impact candidate suited for high-volume claim summarization, triage, and extraction.",
  },
  {
    modelId: DEMO_MODEL_IDS.GEMINI_PRO,
    modelName: "Gemini Pro (Demo)",
    provider: "Google Cloud Vertex AI",
    energyWhPerRequest: 11.4,
    carbonGCo2ePerRequest: 4.38,
    latencyMs: 1490,
    costPerRequest: 0.0086,
    currency: "EUR",
    qualityScorePercent: 96.4,
    dataQuality: "ESTIMATED",
    deploymentType: "CLOUD_API",
    summaryNotes:
      "Higher-capability candidate for complex multi-document policy reasoning and nuanced risk synthesis.",
  },
  {
    modelId: DEMO_MODEL_IDS.LOCAL_MODEL,
    modelName: "Open-Source Local Model (Demo)",
    provider: "On-Premise Kubernetes GPU",
    energyWhPerRequest: 7.1,
    carbonGCo2ePerRequest: 2.73,
    latencyMs: 940,
    costPerRequest: 0.0022,
    currency: "EUR",
    qualityScorePercent: 86.0,
    dataQuality: "MEASURED",
    deploymentType: "SELF_HOSTED",
    summaryNotes:
      "Locally hosted quantized model with direct CodeCarbon power telemetry and strict data residency.",
  },
];
