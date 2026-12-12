import { GreenRecommendation } from "../types";
import { DEMO_APPLICATION_IDS, DEMO_ORGANIZATION_IDS } from "../utils/constants";

export const MOCK_RECOMMENDATIONS: GreenRecommendation[] = [
  {
    id: "rec_01",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    applicationId: DEMO_APPLICATION_IDS.CUSTOMER_SUPPORT,
    title: "Route routine policyholder inquiries from Gemini Pro to Gemini Flash",
    description:
      "68% of Policyholder Support Copilot requests are single-policy FAQ lookups where Gemini Flash achieves 91.5% quality parity at one-third the inference energy.",
    whyItMatters:
      "Right-sizing model capacity per task avoids unnecessary compute cycles without degrading response accuracy.",
    recommendationType: "MODEL_RIGHT_SIZING",
    priority: "HIGH",
    estimatedEnergySavingKwh: 20.4,
    estimatedCarbonSavingKgCo2e: 7.8,
    estimatedCostSaving: 310,
    currency: "EUR",
    status: "NEW",
    createdAt: "2026-12-10T09:30:00Z",
  },
  {
    id: "rec_02",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
    title: "Introduce semantic response caching for repeated clause lookups",
    description:
      "Standard policy exclusion checks repeat across motor and property claims. Caching validated clause summaries can eliminate ~24% of redundant inference calls.",
    whyItMatters:
      "The lowest-energy AI request is the one you do not need to re-compute.",
    recommendationType: "RESPONSE_CACHING",
    priority: "HIGH",
    estimatedEnergySavingKwh: 12.6,
    estimatedCarbonSavingKgCo2e: 4.8,
    estimatedCostSaving: 145,
    currency: "EUR",
    status: "ACCEPTED",
    createdAt: "2026-12-09T11:15:00Z",
  },
  {
    id: "rec_03",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
    title: "Trim redundant system prompt boilerplate (420 tokens per call)",
    description:
      "Move static legal preamble and few-shot examples to structured schema constraints, cutting average input prompt tokens by 28%.",
    whyItMatters:
      "Input prefill compute scales with token count; leaner prompts improve latency and lower energy per claim.",
    recommendationType: "PROMPT_OPTIMIZATION",
    priority: "MEDIUM",
    estimatedEnergySavingKwh: 8.9,
    estimatedCarbonSavingKgCo2e: 3.4,
    estimatedCostSaving: 92,
    currency: "EUR",
    status: "IMPLEMENTED",
    createdAt: "2026-12-05T15:00:00Z",
  },
  {
    id: "rec_04",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    applicationId: DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR,
    title: "Schedule non-urgent underwriting batch jobs in low-carbon grid windows",
    description:
      "Shift nightly endorsement classification batches from 18:00 CET peak to 02:00–05:00 CET when wind and hydro share on the DE-LU grid is highest.",
    whyItMatters:
      "Temporal workload shifting reduces operational Scope 2 carbon intensity without changing application code.",
    recommendationType: "CARBON_AWARE_SCHEDULING",
    priority: "MEDIUM",
    estimatedEnergySavingKwh: 0,
    estimatedCarbonSavingKgCo2e: 2.6,
    estimatedCostSaving: 40,
    currency: "EUR",
    status: "NEW",
    createdAt: "2026-12-08T16:45:00Z",
  },
  {
    id: "rec_05",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
    applicationId: DEMO_APPLICATION_IDS.DOCUMENT_PROCESSOR,
    title: "Consolidate duplicate OCR + LLM extraction passes into single batch",
    description:
      "Eliminate secondary verification call when OCR confidence exceeds 0.96, preventing redundant document parsing.",
    whyItMatters:
      "Prevents double compute consumption on high-clarity digital PDF submissions.",
    recommendationType: "WORKFLOW_DEDUPLICATION",
    priority: "LOW",
    estimatedEnergySavingKwh: 4.2,
    estimatedCarbonSavingKgCo2e: 1.6,
    estimatedCostSaving: 55,
    currency: "EUR",
    status: "NEW",
    createdAt: "2026-12-07T13:20:00Z",
  },
  {
    id: "rec_06",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS,
    applicationId: "app_fraud_pattern_review",
    title: "Use batch API processing for overnight SIU dossier audits",
    description:
      "Aggregate non-interactive special investigation narrative checks into scheduled batch windows to raise GPU utilization efficiency.",
    whyItMatters:
      "Batching amortizes model weight loading and improves throughput per watt.",
    recommendationType: "BATCH_PROCESSING",
    priority: "HIGH",
    estimatedEnergySavingKwh: 7.5,
    estimatedCarbonSavingKgCo2e: 2.7,
    estimatedCostSaving: 118,
    currency: "EUR",
    status: "NEW",
    createdAt: "2026-12-10T10:10:00Z",
  },
  {
    id: "rec_07",
    organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_CLAIMS,
    applicationId: "app_risk_triage_claims",
    title: "Evaluate local quantized model for deterministic motor damage tagging",
    description:
      "Structured 6-class severity tagging can run on existing green-powered on-premise GPUs during idle capacity windows.",
    whyItMatters:
      "Increases hardware utilization while keeping sensitive claim images on-premise.",
    recommendationType: "LOCAL_INFERENCE",
    priority: "MEDIUM",
    estimatedEnergySavingKwh: 5.1,
    estimatedCarbonSavingKgCo2e: 1.9,
    estimatedCostSaving: 84,
    currency: "EUR",
    status: "ACCEPTED",
    createdAt: "2026-12-06T14:00:00Z",
  },
  {
    id: "rec_08",
    organizationId: DEMO_ORGANIZATION_IDS.SAMPLE_CUSTOMER,
    applicationId: "app_customer_kyc_brief",
    title: "Avoid unnecessary repeated model calls during registry polling",
    description:
      "Hash incoming corporate registry JSON payloads before invoking summarization so unchanged filings are skipped.",
    whyItMatters:
      "Eliminates ~30% of no-op LLM invocations in automated onboarding pipelines.",
    recommendationType: "DEDUPLICATION",
    priority: "HIGH",
    estimatedEnergySavingKwh: 5.8,
    estimatedCarbonSavingKgCo2e: 1.9,
    estimatedCostSaving: 48,
    currency: "EUR",
    status: "NEW",
    createdAt: "2026-12-09T08:30:00Z",
  },
];
