import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FileText,
  Loader2,
  ShieldAlert,
  Sparkles,
  Upload,
} from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { SYNTHETIC_SAMPLE_CLAIMS } from "../../mocks/mockClaims";
import { claimsService } from "../../services/claimsService";
import { ClaimSummaryResponse } from "../../types";
import { DEMO_APPLICATION_IDS, DEMO_MODEL_IDS } from "../../utils/constants";
import { formatCurrency, formatIsoDateTime } from "../../utils/formatters";
import { DataQualityBadge } from "../../components/common/DataQualityBadge";
import { DemoBanner } from "../../components/common/DemoBanner";

const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ClaimsAssistantPage: React.FC = () => {
  const { activeOrganization, demoMode, notify } = useAppContext();

  const [selectedSampleId, setSelectedSampleId] = useState<string>(
    SYNTHETIC_SAMPLE_CLAIMS[0].id
  );
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [documentText, setDocumentText] = useState<string>(
    SYNTHETIC_SAMPLE_CLAIMS[0].content
  );
  const [selectedModelId, setSelectedModelId] = useState<string>(
    DEMO_MODEL_IDS.GEMINI_FLASH
  );
  const [dragActive, setDragActive] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ClaimSummaryResponse | null>(null);

  const handleSelectSample = (sampleId: string) => {
    const found = SYNTHETIC_SAMPLE_CLAIMS.find((s) => s.id === sampleId);
    if (!found) return;
    setSelectedSampleId(sampleId);
    setUploadedFile(null);
    setDocumentText(found.content);
    setError(null);
  };

  const handleFile = async (file: File) => {
    setError(null);
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext !== "txt" && ext !== "pdf") {
      setError("Unsupported file format. Please upload a PDF or TXT document.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("File exceeds maximum allowed size of 5 MB.");
      return;
    }

    setUploadedFile(file);
    setSelectedSampleId("");

    if (ext === "txt") {
      const content = await file.text();
      setDocumentText(content);
    } else {
      setDocumentText(
        `[PDF Document Selected: ${file.name} · ${(file.size / 1024).toFixed(
          1
        )} KB]\nIn production, the Java Spring Boot backend parses PDF text securely on the server before Gemini analysis. In Demo Mode, simulated extraction metadata is generated.`
      );
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleAnalyze = async () => {
    setError(null);
    if (!uploadedFile && documentText.trim().length < 20) {
      setError("Please select a synthetic sample claim or upload a valid PDF/TXT file.");
      return;
    }

    setSubmitting(true);
    try {
      const response = await claimsService.summarizeClaim({
        organizationId: activeOrganization.id,
        applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
        sampleDocumentId: selectedSampleId || undefined,
        documentText: selectedSampleId ? undefined : documentText,
        requestedModelId: selectedModelId,
        file: uploadedFile,
      });
      setResult(response);
      notify(
        "success",
        "Claim analyzed & logged",
        `Request ${response.requestId} recorded in AI Usage Monitoring.`
      );
    } catch (err: unknown) {
      const msg =
        typeof err === "object" && err !== null && "message" in err
          ? String((err as { message: string }).message)
          : "Unable to complete claim analysis. Ensure the Java backend is running or enable Demo Mode.";
      setError(msg);
      notify("error", "Analysis failed", msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            AI Insurance Claims Assistant
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Generate structured summaries of insurance claim documents while monitoring their environmental impact.
          </p>
        </div>

        <Link
          to="/usage"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] text-xs font-medium hover:border-[#10B981] transition-colors whitespace-nowrap shrink-0"
        >
          <span>View Usage Monitoring</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <DemoBanner
        message={
          demoMode
            ? "Running in Demo Mode with fictional synthetic claims. No real customer data or public browser Gemini keys are used; environmental figures are simulated estimates."
            : undefined
        }
      />

      {/* Two-Column Desktop Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN: Input & Upload */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-5">
          <div>
            <h2 className="text-base font-semibold">1. Select Sample or Upload Claim</h2>
            <p className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-0.5">
              All built-in sample documents are synthetic and fictional.
            </p>
          </div>

          {/* Sample Document Selector */}
          <div className="space-y-2">
            <label className="block text-xs font-medium">
              Synthetic Sample Claim Documents
            </label>
            <div className="grid grid-cols-1 gap-2">
              {SYNTHETIC_SAMPLE_CLAIMS.map((sample) => {
                const active = selectedSampleId === sample.id && !uploadedFile;
                return (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample.id)}
                    className={`flex items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                      active
                        ? "border-[#10B981] bg-emerald-50/70 dark:bg-[#073824] text-[#052B1C] dark:text-[#FDE047]"
                        : "border-slate-200 dark:border-[#245B43] bg-slate-50/60 dark:bg-[#052B1C]/60 hover:border-[#10B981]/50"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 shrink-0 text-[#10B981]" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{sample.title}</div>
                        <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                          {sample.claimType} · {sample.fileSizeLabel}
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Drag & Drop Upload */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={handleDrop}
            className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
              dragActive
                ? "border-[#FDE047] bg-[#10B981]/10"
                : "border-slate-300 dark:border-[#245B43] bg-slate-50/50 dark:bg-[#052B1C]/50"
            }`}
          >
            <Upload className="w-6 h-6 mx-auto text-[#10B981] dark:text-[#A3E635] mb-2" />
            <p className="text-xs font-medium">
              Drag and drop a synthetic claim document here, or{" "}
              <label className="text-emerald-700 dark:text-[#FDE047] underline cursor-pointer">
                browse file
                <input
                  type="file"
                  accept=".pdf,.txt"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
              </label>
            </p>
            <p className="text-[11px] text-slate-500 dark:text-[#A7C4B4] mt-1">
              Supported formats: PDF, TXT · Maximum file size: 5 MB
            </p>
            {uploadedFile && (
              <div className="mt-2.5 text-xs font-semibold text-emerald-700 dark:text-[#A3E635]">
                Attached: {uploadedFile.name} ({(uploadedFile.size / 1024).toFixed(1)} KB)
              </div>
            )}
          </div>

          {/* Document Preview */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-medium">Document Preview</label>
              <span className="text-[11px] text-slate-500 dark:text-[#A7C4B4] tabular-nums">
                {documentText.length} chars
              </span>
            </div>
            <textarea
              value={documentText}
              onChange={(e) => {
                setSelectedSampleId("");
                setDocumentText(e.target.value);
              }}
              rows={7}
              className="w-full rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3 font-mono text-[11px] leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#10B981]"
            />
          </div>

          {/* Model Candidate Selector */}
          <div>
            <label htmlFor="claim-model-select" className="block text-xs font-medium mb-1.5">
              Target Model Candidate
            </label>
            <select
              id="claim-model-select"
              value={selectedModelId}
              onChange={(e) => setSelectedModelId(e.target.value)}
              className="w-full rounded-xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
            >
              <option value={DEMO_MODEL_IDS.GEMINI_FLASH}>
                Gemini Flash (Demo) — Fast, lower-energy candidate
              </option>
              <option value={DEMO_MODEL_IDS.GEMINI_PRO}>
                Gemini Pro (Demo) — Higher-capability candidate
              </option>
              <option value={DEMO_MODEL_IDS.LOCAL_MODEL}>
                Open-Source Local Model (Demo) — Self-hosted candidate
              </option>
            </select>
          </div>

          {error && (
            <div className="flex items-start gap-2 rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 p-3 text-xs text-red-700 dark:text-red-200">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleAnalyze}
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#10B981] text-[#052B1C] text-xs font-bold hover:bg-[#A3E635] transition-colors disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Analyzing Claim & Metering Impact...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Analyze Claim</span>
              </>
            )}
          </button>
        </div>

        {/* RIGHT COLUMN: Summary & Telemetry Output */}
        <div className="lg:col-span-7 space-y-5">
          {!result ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-[#245B43] bg-white/60 dark:bg-[#0B4930]/40 p-10 text-center space-y-3">
              <Sparkles className="w-8 h-8 mx-auto text-[#10B981] dark:text-[#FDE047]" />
              <h2 className="text-base font-semibold">
                Ready to Analyze Claim Document
              </h2>
              <p className="text-xs text-slate-600 dark:text-[#A7C4B4] max-w-md mx-auto leading-relaxed">
                Select one of the synthetic sample claims on the left or upload a TXT/PDF document and click{" "}
                <strong>Analyze Claim</strong>. The structured summary, risk indicators, token usage, and estimated environmental footprint will appear here and register in Usage Monitoring.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200 dark:border-[#245B43]">
                <div>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-[#A7C4B4]">
                    <span className="font-mono">{result.claimNumber}</span>
                    <span>·</span>
                    <span>{result.claimType}</span>
                    <span>·</span>
                    <span>Incident: {result.incidentDate}</span>
                  </div>
                  <h2 className="text-lg font-bold mt-1">AI-Generated Claim Summary</h2>
                </div>
                <DataQualityBadge quality={result.dataQuality} />
              </div>

              <p className="text-sm leading-relaxed text-slate-700 dark:text-[#D1FAE5]">
                {result.summary}
              </p>

              {/* Extracted Claim Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3">
                  <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                    Claim Reference
                  </div>
                  <div className="text-sm font-semibold font-mono mt-0.5">
                    {result.claimNumber}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3">
                  <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                    Estimated Claim Amount
                  </div>
                  <div className="text-sm font-semibold tabular-nums mt-0.5">
                    {result.estimatedClaimAmount !== null
                      ? formatCurrency(result.estimatedClaimAmount, "EUR")
                      : "Pending review"}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3">
                  <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                    Generated At
                  </div>
                  <div className="text-xs font-medium tabular-nums mt-1">
                    {formatIsoDateTime(result.generatedAt)}
                  </div>
                </div>
              </div>

              {/* Key Findings & Risk Indicators */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold flex items-center gap-1.5 text-emerald-700 dark:text-[#A3E635]">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Key Extracted Findings</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-[#D1FAE5]">
                    {result.keyFindings.map((finding, idx) => (
                      <li key={idx} className="leading-relaxed">
                        • {finding}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold flex items-center gap-1.5 text-amber-700 dark:text-[#FDE047]">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Risk Indicators & Next Steps</span>
                  </h3>
                  <ul className="space-y-1.5 text-xs text-slate-700 dark:text-[#D1FAE5]">
                    {result.riskIndicators.map((risk, idx) => (
                      <li key={idx} className="leading-relaxed">
                        • {risk}
                      </li>
                    ))}
                    {result.recommendedNextSteps.map((step, idx) => (
                      <li key={`next-${idx}`} className="leading-relaxed text-slate-500 dark:text-[#A7C4B4]">
                        → {step}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Processing & Environmental Telemetry */}
              <div className="pt-4 border-t border-slate-200 dark:border-[#245B43] space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold">
                    Processing & Environmental Footprint ({demoMode ? "Simulated Demo Estimate" : "Backend Telemetry"})
                  </span>
                  <span className="font-mono text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                    {result.requestId}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                  <div className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">Model Used</div>
                    <div className="font-mono font-semibold truncate mt-0.5">{result.modelId}</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">Tokens (In/Out)</div>
                    <div className="font-semibold tabular-nums mt-0.5">
                      {result.inputTokens ?? "—"} / {result.outputTokens ?? "—"}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">Latency</div>
                    <div className="font-semibold tabular-nums mt-0.5">{result.latencyMs} ms</div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">Est. Energy</div>
                    <div className="font-semibold tabular-nums text-emerald-700 dark:text-[#FDE047] mt-0.5">
                      {result.energyWh !== null ? `${result.energyWh.toFixed(2)} Wh` : "Unavailable"}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-2.5">
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">Est. CO₂e</div>
                    <div className="font-semibold tabular-nums text-emerald-700 dark:text-[#A3E635] mt-0.5">
                      {result.carbonKgCo2e !== null
                        ? `${(result.carbonKgCo2e * 1000).toFixed(2)} g`
                        : "Unavailable"}
                    </div>
                  </div>
                </div>
              </div>

              {/* Mandatory Human Review Disclaimer */}
              <div className="rounded-xl border border-amber-300/70 dark:border-[#6B5A1B] bg-amber-50/70 dark:bg-[#2F2A0D]/50 px-4 py-3 text-xs text-amber-900 dark:text-[#FDE047]">
                AI-generated summaries are intended for demonstration and must be reviewed by a qualified human before any insurance decision.
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
