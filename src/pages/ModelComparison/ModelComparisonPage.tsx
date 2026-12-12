import React, { useEffect, useState } from "react";
import { Award, CheckCircle2, Clock, Coins, Leaf, Zap } from "lucide-react";
import { modelService } from "../../services/modelService";
import { ModelComparisonAnalysis, ModelComparisonCriteria } from "../../types";
import { formatCurrency } from "../../utils/formatters";
import { DataQualityBadge } from "../../components/common/DataQualityBadge";
import { DemoBanner } from "../../components/common/DemoBanner";

export const ModelComparisonPage: React.FC = () => {
  const [criteria, setCriteria] = useState<ModelComparisonCriteria>({
    taskType: "CLAIM_SUMMARIZATION",
    minQualityPercent: 90,
    maxLatencyMs: 1600,
    maxCostPerRequest: 0.01,
    privacyRequirement: "STANDARD_EU_CLOUD",
    preferredProvider: "ANY",
  });

  const [analysis, setAnalysis] = useState<ModelComparisonAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  const runComparison = async (nextCriteria = criteria) => {
    setLoading(true);
    try {
      const res = await modelService.compareModels(nextCriteria);
      setAnalysis(res);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runComparison(criteria);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runComparison(criteria);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
          Green AI Model Comparison
        </h1>
        <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
          Evaluate AI model candidates across operational energy, carbon, latency, cost, and task quality constraints.
        </p>
      </div>

      <DemoBanner message="Benchmark values below are illustrative prototype demo figures comparing model tiers, not laboratory hardware certifications." />

      {/* Selection Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
          <div>
            <label className="block text-xs font-medium mb-1">Task Type</label>
            <select
              value={criteria.taskType}
              onChange={(e) =>
                setCriteria({
                  ...criteria,
                  taskType: e.target.value as ModelComparisonCriteria["taskType"],
                })
              }
              className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2 text-xs"
            >
              <option value="CLAIM_SUMMARIZATION">Claim Summarization</option>
              <option value="CUSTOMER_CHAT">Customer Support</option>
              <option value="DOCUMENT_EXTRACTION">Document Extraction</option>
              <option value="RISK_SCORING">Risk Scoring</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">
              Min Quality ({criteria.minQualityPercent}%)
            </label>
            <input
              type="range"
              min={70}
              max={98}
              value={criteria.minQualityPercent}
              onChange={(e) =>
                setCriteria({
                  ...criteria,
                  minQualityPercent: Number(e.target.value),
                })
              }
              className="w-full accent-[#10B981] mt-2"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Max Latency (ms)</label>
            <input
              type="number"
              min={200}
              max={5000}
              step={50}
              value={criteria.maxLatencyMs}
              onChange={(e) =>
                setCriteria({ ...criteria, maxLatencyMs: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2 text-xs tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Max Cost (EUR/req)</label>
            <input
              type="number"
              min={0.001}
              max={0.1}
              step={0.001}
              value={criteria.maxCostPerRequest}
              onChange={(e) =>
                setCriteria({
                  ...criteria,
                  maxCostPerRequest: Number(e.target.value),
                })
              }
              className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2 text-xs tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Privacy Requirement</label>
            <select
              value={criteria.privacyRequirement}
              onChange={(e) =>
                setCriteria({
                  ...criteria,
                  privacyRequirement: e.target
                    .value as ModelComparisonCriteria["privacyRequirement"],
                })
              }
              className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2 text-xs"
            >
              <option value="STANDARD_EU_CLOUD">Standard EU Cloud</option>
              <option value="STRICT_ON_PREMISE">Strict On-Premise Only</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Preferred Provider</label>
            <select
              value={criteria.preferredProvider}
              onChange={(e) =>
                setCriteria({ ...criteria, preferredProvider: e.target.value })
              }
              className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2 text-xs"
            >
              <option value="ANY">Any Provider</option>
              <option value="Google Cloud Vertex AI">Google Cloud Vertex AI</option>
              <option value="On-Premise Kubernetes GPU">On-Premise Kubernetes GPU</option>
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap"
          >
            Compare Models
          </button>
        </div>
      </form>

      {/* Winner Summary Cards + Recommendation Explanation */}
      {analysis && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="rounded-2xl border border-[#10B981] bg-[#073824] text-white p-4">
              <div className="flex items-center gap-1.5 text-xs text-[#FDE047] font-semibold">
                <Award className="w-4 h-4" />
                <span>Recommended</span>
              </div>
              <div className="text-sm font-bold mt-1.5">
                {analysis.recommendedCandidate?.modelName || "No match"}
              </div>
              <div className="text-xs text-[#A7C4B4] mt-0.5">
                Satisfies all constraints
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#A7C4B4]">
                <Zap className="w-3.5 h-3.5 text-[#FDE047]" />
                <span>Lowest Energy</span>
              </div>
              <div className="text-sm font-semibold mt-1.5">
                {analysis.lowestEnergyCandidate?.modelName || "—"}
              </div>
              <div className="text-xs font-mono tabular-nums text-emerald-700 dark:text-[#A3E635] mt-0.5">
                {analysis.lowestEnergyCandidate?.energyWhPerRequest} Wh/req
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#A7C4B4]">
                <Leaf className="w-3.5 h-3.5 text-[#10B981]" />
                <span>Lowest Carbon</span>
              </div>
              <div className="text-sm font-semibold mt-1.5">
                {analysis.lowestCarbonCandidate?.modelName || "—"}
              </div>
              <div className="text-xs font-mono tabular-nums text-emerald-700 dark:text-[#A3E635] mt-0.5">
                {analysis.lowestCarbonCandidate?.carbonGCo2ePerRequest} g CO₂e/req
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#A7C4B4]">
                <Clock className="w-3.5 h-3.5 text-[#A3E635]" />
                <span>Fastest</span>
              </div>
              <div className="text-sm font-semibold mt-1.5">
                {analysis.fastestCandidate?.modelName || "—"}
              </div>
              <div className="text-xs font-mono tabular-nums mt-0.5">
                {analysis.fastestCandidate?.latencyMs} ms
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#A7C4B4]">
                <Coins className="w-3.5 h-3.5 text-[#FDE047]" />
                <span>Lowest Cost</span>
              </div>
              <div className="text-sm font-semibold mt-1.5">
                {analysis.lowestCostCandidate?.modelName || "—"}
              </div>
              <div className="text-xs font-mono tabular-nums mt-0.5">
                {formatCurrency(
                  analysis.lowestCostCandidate?.costPerRequest,
                  analysis.lowestCostCandidate?.currency
                )}
              </div>
            </div>
          </div>

          {/* Explanation Panel */}
          <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#10B981] dark:text-[#A3E635] shrink-0 mt-0.5" />
            <div>
              <h2 className="text-sm font-semibold">Recommendation Rationale</h2>
              <p className="text-xs text-slate-600 dark:text-[#D1FAE5] mt-1 leading-relaxed">
                {analysis.explanation}
              </p>
            </div>
          </div>

          {/* Comparison Table */}
          <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#073824]/70 text-slate-600 dark:text-[#A7C4B4]">
                    <th className="py-3 px-4 font-semibold">Model</th>
                    <th className="py-3 px-4 font-semibold">Provider</th>
                    <th className="py-3 px-4 font-semibold text-right">Energy / Req (Wh)</th>
                    <th className="py-3 px-4 font-semibold text-right">Carbon / Req (g CO₂e)</th>
                    <th className="py-3 px-4 font-semibold text-right">Avg Latency (ms)</th>
                    <th className="py-3 px-4 font-semibold text-right">Cost / Req</th>
                    <th className="py-3 px-4 font-semibold text-right">Quality Score</th>
                    <th className="py-3 px-4 font-semibold">Data Quality</th>
                    <th className="py-3 px-4 font-semibold">Recommendation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-[#245B43]/60">
                  {analysis.candidates.map((m) => {
                    const isRec = analysis.recommendedCandidate?.modelId === m.modelId;
                    const qualifies = analysis.qualifyingModelIds.includes(m.modelId);
                    return (
                      <tr
                        key={m.modelId}
                        className={
                          isRec
                            ? "bg-emerald-50/70 dark:bg-[#073824]/70"
                            : "hover:bg-slate-50 dark:hover:bg-[#073824]/40"
                        }
                      >
                        <td className="py-3 px-4 font-semibold">
                          <div>{m.modelName}</div>
                          <div className="text-[11px] font-normal text-slate-500 dark:text-[#A7C4B4]">
                            {m.summaryNotes}
                          </div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">{m.provider}</td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {m.energyWhPerRequest ?? "Unavailable"}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {m.carbonGCo2ePerRequest ?? "Unavailable"}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {m.latencyMs ?? "Unavailable"}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {formatCurrency(m.costPerRequest, m.currency)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums">
                          {m.qualityScorePercent !== null ? `${m.qualityScorePercent}%` : "—"}
                        </td>
                        <td className="py-3 px-4">
                          <DataQualityBadge quality={m.dataQuality} compact />
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap font-semibold">
                          {isRec ? (
                            <span className="text-emerald-700 dark:text-[#FDE047]">
                              Recommended Match
                            </span>
                          ) : qualifies ? (
                            <span className="text-slate-600 dark:text-[#D1FAE5]">
                              Meets Constraints
                            </span>
                          ) : (
                            <span className="text-amber-700 dark:text-amber-300">
                              Fails Constraints
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
