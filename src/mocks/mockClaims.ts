import { ClaimSummaryResponse, SampleClaimDocument } from "../types";
import { DEMO_MODEL_IDS } from "../utils/constants";

export const SYNTHETIC_SAMPLE_CLAIMS: SampleClaimDocument[] = [
  {
    id: "sample_vehicle_001",
    claimNumber: "CLM-2026-001",
    title: "Vehicle Insurance Claim — CLM-2026-001",
    claimType: "Motor Collision",
    fileName: "synthetic_vehicle_claim_CLM-2026-001.txt",
    fileSizeLabel: "2.4 KB",
    content: `SYNTHETIC DEMO CLAIM DOCUMENT (FICTIONAL DATA ONLY)
Claim Reference: CLM-2026-001
Policy Category: Comprehensive Motor Insurance (Demo Policy POL-MTR-88412)
Incident Date: 2026-11-28
Location: Munich Ring Road B2R, Bavaria (Simulated Scenario)

Incident Narrative:
Policyholder's insured electric sedan (Demo Fleet Vehicle #402) experienced a rear-end collision at low speed (approx. 28 km/h) during wet braking conditions at a signalized intersection. Third-party commercial delivery van failed to maintain braking distance. Local traffic report reference SIM-TRF-2026-918 filed on scene; no bodily injuries reported by either driver.

Assessed Damages & Estimates:
- Rear bumper fascia, ultrasonic parking sensors, and tailgate structural alignment require OEM replacement.
- Certified repair facility preliminary estimate: EUR 4,850.00 (including sensor recalibration).
- Courtesy replacement EV requested for 4 business days: EUR 360.00.
- Total Preliminary Claim Value: EUR 5,210.00.

Supporting Attachments Referenced:
1. Synthetic Repair Quote #RQ-9921 (Verified OEM labor rates)
2. Simulated Scene Diagram & Weather Log (Rain, 6°C)`,
  },
  {
    id: "sample_property_002",
    claimNumber: "CLM-2026-002",
    title: "Property Damage Claim — CLM-2026-002",
    claimType: "Commercial Property Water Damage",
    fileName: "synthetic_property_claim_CLM-2026-002.txt",
    fileSizeLabel: "2.6 KB",
    content: `SYNTHETIC DEMO CLAIM DOCUMENT (FICTIONAL DATA ONLY)
Claim Reference: CLM-2026-002
Policy Category: Commercial Property & Business Interruption (Demo Policy POL-PRP-31094)
Incident Date: 2026-11-19
Location: Frankfurt Logistics Annex B (Simulated Scenario)

Incident Narrative:
An overnight pressure-valve failure on the second-floor HVAC chilled-water riser caused localized water intrusion across 140 m² of office flooring and two server-closet partition walls. Building facility sensors triggered an automatic shutoff valve within 18 minutes, preventing escalation to the primary electrical switchgear room.

Assessed Damages & Estimates:
- Industrial dehumidification and moisture remediation: EUR 3,400.00.
- Acoustic ceiling tiles, raised floor panels, and drywall restoration: EUR 9,200.00.
- Preventive inspection of adjacent HVAC manifold (coverage review needed): EUR 1,150.00.
- Total Preliminary Claim Value: EUR 13,750.00.

Supporting Attachments Referenced:
1. Synthetic Facility Sensor Log (Shutoff triggered 02:14 UTC)
2. Licensed Contractor Scope Statement #CS-4410`,
  },
  {
    id: "sample_health_003",
    claimNumber: "CLM-2026-003",
    title: "Health Insurance Claim — CLM-2026-003",
    claimType: "Outpatient Orthopedic Rehabilitation",
    fileName: "synthetic_health_claim_CLM-2026-003.txt",
    fileSizeLabel: "2.2 KB",
    content: `SYNTHETIC DEMO CLAIM DOCUMENT (FICTIONAL DATA ONLY)
Claim Reference: CLM-2026-003
Policy Category: Supplementary Outpatient Health Plan (Demo Policy POL-HLT-55209)
Incident Date: 2026-11-12
Location: Zurich Outpatient Rehabilitation Center (Simulated Scenario)

Incident Narrative:
Fictional insured member submitted an itemized reimbursement package following an acute recreational skiing ligament sprain. Treatment pathway comprised initial orthopedic diagnostic imaging (MRI), bracing orthosis, and an 8-session supervised physiotherapy course completed without surgical intervention.

Assessed Charges & Itemization:
- Diagnostic consultation & MRI imaging: EUR 980.00.
- Orthopedic stabilizing brace: EUR 240.00.
- 8 supervised physiotherapy sessions (@ EUR 85.00): EUR 680.00.
- Total Submitted Reimbursement: EUR 1,900.00 (Policy annual outpatient deductible EUR 250.00 applicable).

Supporting Attachments Referenced:
1. Synthetic Clinic Invoice #CL-7712 (ICD-10 placeholder code only)
2. Physiotherapy Attendance Confirmation Log`,
  },
];

export function generateDemoClaimSummary(params: {
  applicationId: string;
  sampleDocumentId?: string;
  documentText?: string;
  requestedModelId?: string;
}): ClaimSummaryResponse {
  const modelId = params.requestedModelId || DEMO_MODEL_IDS.GEMINI_FLASH;
  const nowIso = new Date().toISOString();
  const requestId = `req_demo_${Math.random().toString(36).slice(2, 9)}`;

  const modelEnergyWh =
    modelId === DEMO_MODEL_IDS.GEMINI_PRO
      ? 11.4
      : modelId === DEMO_MODEL_IDS.LOCAL_MODEL
      ? 7.1
      : 3.85;
  const latencyMs =
    modelId === DEMO_MODEL_IDS.GEMINI_PRO
      ? 1420
      : modelId === DEMO_MODEL_IDS.LOCAL_MODEL
      ? 910
      : 560;

  // 384 gCO2e/kWh illustrative grid intensity -> kg = (Wh / 1000) * 384 / 1000
  const carbonKgCo2e = Number(((modelEnergyWh / 1000) * 0.384).toFixed(5));

  if (params.sampleDocumentId === "sample_property_002") {
    return {
      requestId,
      applicationId: params.applicationId,
      modelId,
      summary:
        "Commercial property water intrusion at Frankfurt Logistics Annex B caused by a second-floor HVAC chilled-water valve failure. Automated shutoff limited exposure to 140 m² of office flooring and partition walls, avoiding primary electrical switchgear.",
      claimNumber: "CLM-2026-002",
      claimType: "Commercial Property Water Damage",
      incidentDate: "2026-11-19",
      estimatedClaimAmount: 13750,
      keyFindings: [
        "Automated building shutoff triggered within 18 minutes, mitigating catastrophic electrical loss.",
        "Remediation and structural restoration itemized at EUR 12,600.00 across dehumidification and interior finishes.",
        "Additional EUR 1,150.00 preventive manifold inspection requires policy maintenance-exclusion verification.",
      ],
      riskIndicators: [
        "Verify whether preventive HVAC manifold inspection is excluded under wear-and-tear clauses.",
        "Confirm moisture readings prior to closing raised-floor restoration.",
      ],
      recommendedNextSteps: [
        "Approve Phase 1 dehumidification and structural drying (EUR 3,400.00).",
        "Request maintenance log for the second-floor HVAC riser prior to final settlement.",
      ],
      inputTokens: 1480,
      outputTokens: 390,
      latencyMs,
      energyWh: modelEnergyWh,
      carbonKgCo2e,
      dataQuality: "ESTIMATED",
      generatedAt: nowIso,
    };
  }

  if (params.sampleDocumentId === "sample_health_003") {
    return {
      requestId,
      applicationId: params.applicationId,
      modelId,
      summary:
        "Supplementary outpatient health reimbursement claim for a non-surgical ligament sprain covering MRI diagnostics, orthopedic bracing, and 8 supervised physiotherapy sessions totaling EUR 1,900.00 before deductible.",
      claimNumber: "CLM-2026-003",
      claimType: "Outpatient Orthopedic Rehabilitation",
      incidentDate: "2026-11-12",
      estimatedClaimAmount: 1900,
      keyFindings: [
        "Complete non-surgical care pathway documented across imaging, orthosis, and 8 attended rehab sessions.",
        "All submitted invoices align with standard outpatient fee schedules (EUR 1,900.00 gross).",
        "Annual outpatient deductible of EUR 250.00 applies, leaving EUR 1,650.00 eligible for reimbursement.",
      ],
      riskIndicators: [
        "Confirm whether primary statutory insurer reimbursement statement is attached.",
      ],
      recommendedNextSteps: [
        "Apply EUR 250.00 annual deductible and queue EUR 1,650.00 for specialist payout approval.",
      ],
      inputTokens: 1210,
      outputTokens: 325,
      latencyMs,
      energyWh: Number((modelEnergyWh * 0.88).toFixed(2)),
      carbonKgCo2e: Number(((modelEnergyWh * 0.88 / 1000) * 0.384).toFixed(5)),
      dataQuality: "ESTIMATED",
      generatedAt: nowIso,
    };
  }

  // Default or sample_vehicle_001 or uploaded custom text
  const textLen = params.documentText?.trim().length ?? 0;
  const isCustom = !params.sampleDocumentId && textLen > 0;
  const estInputTokens = isCustom ? Math.max(240, Math.round(textLen / 4)) : 1360;

  if (isCustom) {
    const snippet = params.documentText!.trim().slice(0, 180).replace(/\s+/g, " ");
    return {
      requestId,
      applicationId: params.applicationId,
      modelId,
      summary: `Simulated structured extraction for uploaded document (${textLen} characters). Preview excerpt: "${snippet}${textLen > 180 ? "..." : ""}" — Processed in Demo Mode using synthetic parser logic.`,
      claimNumber: "CLM-2026-CUSTOM",
      claimType: "Uploaded Claim Document (Demo)",
      incidentDate: "2026-12-01",
      estimatedClaimAmount: null,
      keyFindings: [
        `Document ingested cleanly (${textLen} characters, ~${estInputTokens} estimated input tokens).`,
        "Structured entities extracted using simulated Demo Mode pipeline.",
        "No external API call or secret key was used in the browser.",
      ],
      riskIndicators: [
        "Custom uploaded document requires human claims handler verification.",
      ],
      recommendedNextSteps: [
        "Review extracted text against policy coverage schedule.",
        "Connect Java Spring Boot backend for live Gemini processing.",
      ],
      inputTokens: estInputTokens,
      outputTokens: 290,
      latencyMs,
      energyWh: Number((modelEnergyWh * (estInputTokens / 1360)).toFixed(2)),
      carbonKgCo2e: Number(
        (((modelEnergyWh * (estInputTokens / 1360)) / 1000) * 0.384).toFixed(5)
      ),
      dataQuality: "ESTIMATED",
      generatedAt: nowIso,
    };
  }

  return {
    requestId,
    applicationId: params.applicationId,
    modelId,
    summary:
      "Low-speed rear-end motor collision on Munich Ring Road B2R involving insured electric sedan (Fleet #402) and a third-party delivery van. No injuries reported; OEM rear bumper, ultrasonic sensors, and 4-day EV courtesy rental total EUR 5,210.00.",
    claimNumber: "CLM-2026-001",
    claimType: "Motor Collision",
    incidentDate: "2026-11-28",
    estimatedClaimAmount: 5210,
    keyFindings: [
      "Clear third-party rear-end liability supported by traffic report reference SIM-TRF-2026-918.",
      "Repair estimate of EUR 4,850.00 includes mandatory ADAS/ultrasonic sensor recalibration.",
      "4-day courtesy EV rental (EUR 360.00) falls within comprehensive policy limits.",
    ],
    riskIndicators: [
      "Initiate subrogation recovery notice against third-party commercial insurer.",
      "Confirm OEM sensor calibration invoice upon repair completion.",
    ],
    recommendedNextSteps: [
      "Authorize OEM repair facility quote #RQ-9921 (EUR 4,850.00).",
      "Open third-party subrogation recovery workflow.",
    ],
    inputTokens: 1360,
    outputTokens: 365,
    latencyMs,
    energyWh: modelEnergyWh,
    carbonKgCo2e,
    dataQuality: "ESTIMATED",
    generatedAt: nowIso,
  };
}
