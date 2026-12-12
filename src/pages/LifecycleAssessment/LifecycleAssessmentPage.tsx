import React, { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ArrowRight, Info } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { applicationService } from "../../services/applicationService";
import { lifecycleService } from "../../services/lifecycleService";
import {
  AiApplication,
  DataQuality,
  LifecycleCompletenessSummary,
  LifecycleRecord,
  LifecycleStage,
} from "../../types";
import {
  DATA_QUALITY_LABELS,
  LIFECYCLE_STAGE_LABELS,
  LIFECYCLE_STAGE_ORDER,
} from "../../utils/constants";
import { formatIsoDateTime, formatMetric } from "../../utils/formatters";
import { DataQualityBadge } from "../../components/common/DataQualityBadge";
import { DemoBanner } from "../../components/common/DemoBanner";
import { Modal } from "../../components/common/Modal";

const QUALITY_COLORS: Record<DataQuality, string> = {
  MEASURED: "#A3E635",
  PROVIDER_REPORTED: "#10B981",
  ESTIMATED: "#FDE047",
  UNKNOWN: "#64748B",
};

export const LifecycleAssessmentPage: React.FC = () => {
  const { activeOrganization, notify } = useAppContext();

  const [applications, setApplications] = useState<AiApplication[]>([]);
  const [selectedAppId, setSelectedAppId] = useState<string>("ALL");
  const [records, setRecords] = useState<LifecycleRecord[]>([]);
  const [completeness, setCompleteness] = useState<LifecycleCompletenessSummary | null>(null);
  const [loading, setLoading] = useState(true);

  const [activeStageModal, setActiveStageModal] = useState<{
    stage: LifecycleStage;
    record: LifecycleRecord | null;
  } | null>(null);

  const [editQuality, setEditQuality] = useState<DataQuality>("ESTIMATED");
  const [editEnergy, setEditEnergy] = useState<string>("");
  const [editCarbon, setEditCarbon] = useState<string>("");
  const [editWater, setEditWater] = useState<string>("");
  const [editSource, setEditSource] = useState<string>("");
  const [editNotes, setEditNotes] = useState<string>("");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [apps, recs, comp] = await Promise.all([
        applicationService.list({ organizationId: activeOrganization.id }),
        lifecycleService.list({
          organizationId: activeOrganization.id,
          applicationId: selectedAppId,
        }),
        lifecycleService.getCompleteness({
          organizationId: activeOrganization.id,
          applicationId: selectedAppId,
        }),
      ]);
      setApplications(apps);
      setRecords(recs);
      setCompleteness(comp);
    } catch {
      notify("error", "Error", "Failed to load lifecycle assessment records.");
    } finally {
      setLoading(false);
    }
  }, [activeOrganization.id, selectedAppId, notify]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const openStageModal = (stage: LifecycleStage, record: LifecycleRecord | null) => {
    setActiveStageModal({ stage, record });
    setEditQuality(record?.dataQuality ?? "UNKNOWN");
    setEditEnergy(record?.energyKwh !== null && record?.energyKwh !== undefined ? String(record.energyKwh) : "");
    setEditCarbon(record?.carbonKgCo2e !== null && record?.carbonKgCo2e !== undefined ? String(record.carbonKgCo2e) : "");
    setEditWater(record?.waterLitres !== null && record?.waterLitres !== undefined ? String(record.waterLitres) : "");
    setEditSource(record?.evidenceSource ?? "");
    setEditNotes(record?.notes ?? "");
  };

  const handleSaveStage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStageModal) return;

    const parseNullable = (v: string) =>
      v.trim() === "" || Number.isNaN(Number(v)) ? null : Number(v);

    try {
      if (activeStageModal.record) {
        await lifecycleService.update(activeStageModal.record.id, {
          dataQuality: editQuality,
          energyKwh: editQuality === "UNKNOWN" ? null : parseNullable(editEnergy),
          carbonKgCo2e: editQuality === "UNKNOWN" ? null : parseNullable(editCarbon),
          waterLitres: editQuality === "UNKNOWN" ? null : parseNullable(editWater),
          evidenceSource: editSource.trim() || null,
          notes: editNotes.trim() || null,
        });
      } else {
        await lifecycleService.create({
          organizationId: activeOrganization.id,
          applicationId: selectedAppId === "ALL" ? applications[0]?.id || "app_claims_assistant" : selectedAppId,
          stage: activeStageModal.stage,
          dataQuality: editQuality,
          energyKwh: editQuality === "UNKNOWN" ? null : parseNullable(editEnergy),
          carbonKgCo2e: editQuality === "UNKNOWN" ? null : parseNullable(editCarbon),
          waterLitres: editQuality === "UNKNOWN" ? null : parseNullable(editWater),
          evidenceSource: editSource.trim() || null,
          methodologyVersion: "GreenGenAI-LCA-v2.1",
          notes: editNotes.trim() || null,
        });
      }
      notify("success", "Lifecycle stage updated", LIFECYCLE_STAGE_LABELS[activeStageModal.stage]);
      setActiveStageModal(null);
      await loadData();
    } catch {
      notify("error", "Save failed", "Could not update lifecycle record.");
    }
  };

  const stageCards = LIFECYCLE_STAGE_ORDER.map((stage) => {
    const rec = records.find((r) => r.stage === stage) ?? null;
    return { stage, rec };
  });

  const coverageChartData = stageCards.map(({ stage, rec }) => ({
    stage: LIFECYCLE_STAGE_LABELS[stage],
    carbonKgCo2e: rec?.carbonKgCo2e ?? 0,
    hasData: rec !== null && rec.dataQuality !== "UNKNOWN",
  }));

  const qualityCounts: Record<DataQuality, number> = {
    MEASURED: 0,
    PROVIDER_REPORTED: 0,
    ESTIMATED: 0,
    UNKNOWN: 0,
  };
  stageCards.forEach(({ rec }) => {
    const q = rec?.dataQuality ?? "UNKNOWN";
    qualityCounts[q] += 1;
  });
  const qualityChartData = (Object.keys(qualityCounts) as DataQuality[])
    .filter((q) => qualityCounts[q] > 0)
    .map((q) => ({
      name: DATA_QUALITY_LABELS[q],
      value: qualityCounts[q],
      quality: q,
    }));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            AI Lifecycle Environmental Assessment
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Evaluate impact across all 7 AI lifecycle stages with transparent data quality and evidence tracking.
          </p>
        </div>

        <select
          aria-label="Filter lifecycle by AI application"
          value={selectedAppId}
          onChange={(e) => setSelectedAppId(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824] px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#10B981]"
        >
          <option value="ALL">Organization Aggregate</option>
          {applications.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      <DemoBanner message="Unknown lifecycle stages (such as undisclosed foundation model pre-training or end-of-life hardware credits) are explicitly marked Unknown and never shown as zero." />

      {/* Completeness vs Measurement Accuracy Summary */}
      {completeness && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
            <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
              Lifecycle Data Completeness
            </div>
            <div className="text-3xl font-bold tabular-nums text-[#052B1C] dark:text-[#FDE047] mt-1">
              {completeness.completenessPercent}%
            </div>
            <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-1">
              {completeness.populatedStages} of {completeness.totalStages} stages populated
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
            <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
              Measured / Provider-Reported Stages
            </div>
            <div className="text-3xl font-bold tabular-nums text-emerald-700 dark:text-[#A3E635] mt-1">
              {completeness.measuredOrProviderReportedCount} / {completeness.totalStages}
            </div>
            <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-1">
              High-confidence telemetry & disclosures
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
            <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
              Estimated vs Unknown Stages
            </div>
            <div className="text-2xl font-bold tabular-nums mt-1">
              {completeness.estimatedCount} Estimated · {completeness.unknownCount} Unknown
            </div>
            <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-1">
              Completeness is tracked separately from accuracy
            </div>
          </div>
        </div>
      )}

      {/* Horizontal 7-Stage Lifecycle Flow */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold">
            7-Stage AI Lifecycle Flow (Click any stage to inspect evidence or edit)
          </h2>
        </div>

        {loading ? (
          <div className="h-44 rounded-xl bg-slate-200/60 dark:bg-[#073824]/60 animate-pulse" />
        ) : (
          <div className="flex flex-col lg:flex-row items-stretch gap-3 overflow-x-auto pb-2">
            {stageCards.map(({ stage, rec }, idx) => {
              const quality = rec?.dataQuality ?? "UNKNOWN";
              return (
                <React.Fragment key={stage}>
                  <button
                    type="button"
                    onClick={() => openStageModal(stage, rec)}
                    className="flex-1 min-w-[185px] text-left rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3.5 hover:border-[#10B981] transition-colors flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="text-[11px] font-mono text-slate-500 dark:text-[#A7C4B4]">
                        0{idx + 1}. Stage
                      </div>
                      <div className="text-sm font-semibold leading-snug">
                        {LIFECYCLE_STAGE_LABELS[stage]}
                      </div>
                      <DataQualityBadge quality={quality} compact />
                    </div>

                    <div className="space-y-1 pt-2 border-t border-slate-200 dark:border-[#245B43]/70 text-[11px] tabular-nums">
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-[#A7C4B4]">Energy</span>
                        <span className="font-medium">
                          {rec?.energyKwh !== null && rec?.energyKwh !== undefined
                            ? `${rec.energyKwh} kWh`
                            : "Unavailable"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-[#A7C4B4]">Carbon</span>
                        <span className="font-medium text-emerald-700 dark:text-[#A3E635]">
                          {rec?.carbonKgCo2e !== null && rec?.carbonKgCo2e !== undefined
                            ? `${rec.carbonKgCo2e} kg`
                            : "Unavailable"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-slate-500 dark:text-[#A7C4B4]">Water</span>
                        <span className="font-medium">
                          {rec?.waterLitres !== null && rec?.waterLitres !== undefined
                            ? `${rec.waterLitres} L`
                            : "Unavailable"}
                        </span>
                      </div>
                    </div>
                  </button>
                  {idx < stageCards.length - 1 && (
                    <div className="hidden lg:flex items-center justify-center text-slate-400 dark:text-[#245B43] shrink-0">
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        )}
      </div>

      {/* Coverage & Evidence Quality Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
          <h2 className="text-base font-semibold">Disclosed Stage Carbon Footprint (kg CO₂e)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={coverageChartData.filter((d) => d.hasData)}
                layout="vertical"
                margin={{ top: 5, right: 16, left: 24, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
                <XAxis type="number" tick={{ fontSize: 11, fill: "#A7C4B4" }} />
                <YAxis
                  type="category"
                  dataKey="stage"
                  width={150}
                  tick={{ fontSize: 11, fill: "#648875" }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#073824",
                    borderColor: "#245B43",
                    borderRadius: "10px",
                    color: "#FFFFFF",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="carbonKgCo2e" name="Carbon (kg CO₂e)" fill="#10B981" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
          <h2 className="text-base font-semibold">Evidence Quality Across All 7 Stages</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div className="h-56">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={qualityChartData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {qualityChartData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={QUALITY_COLORS[entry.quality]}
                        stroke="#073824"
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#073824",
                      borderColor: "#245B43",
                      borderRadius: "10px",
                      color: "#FFFFFF",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2.5 text-xs">
              {qualityChartData.map((q) => (
                <div key={q.name} className="flex items-center justify-between">
                  <DataQualityBadge quality={q.quality} compact />
                  <span className="font-semibold tabular-nums">{q.value} stages</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Stage Evidence & Edit Modal */}
      <Modal
        open={Boolean(activeStageModal)}
        onClose={() => setActiveStageModal(null)}
        title={
          activeStageModal
            ? LIFECYCLE_STAGE_LABELS[activeStageModal.stage]
            : "Lifecycle Stage"
        }
        subtitle={
          activeStageModal?.record
            ? `Last updated: ${formatIsoDateTime(activeStageModal.record.lastUpdatedAt)} · ${activeStageModal.record.methodologyVersion}`
            : "Methodology: GreenGenAI-LCA-v2.1"
        }
      >
        {activeStageModal && (
          <form onSubmit={handleSaveStage} className="space-y-4">
            <div className="flex items-start gap-2 rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3 text-xs text-slate-600 dark:text-[#D1FAE5]">
              <Info className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
              <span>
                Never invent foundation model training emissions from inference token counts. Select{" "}
                <strong>Unknown</strong> if upstream provider data is undisclosed.
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Data Quality</label>
              <select
                value={editQuality}
                onChange={(e) => setEditQuality(e.target.value as DataQuality)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs"
              >
                <option value="MEASURED">Measured</option>
                <option value="PROVIDER_REPORTED">Provider reported</option>
                <option value="ESTIMATED">Estimated</option>
                <option value="UNKNOWN">Unknown</option>
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Energy (kWh)</label>
                <input
                  type="number"
                  step="0.1"
                  disabled={editQuality === "UNKNOWN"}
                  value={editQuality === "UNKNOWN" ? "" : editEnergy}
                  onChange={(e) => setEditEnergy(e.target.value)}
                  placeholder="Unavailable"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-2.5 py-2 text-xs tabular-nums disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Carbon (kg CO₂e)</label>
                <input
                  type="number"
                  step="0.1"
                  disabled={editQuality === "UNKNOWN"}
                  value={editQuality === "UNKNOWN" ? "" : editCarbon}
                  onChange={(e) => setEditCarbon(e.target.value)}
                  placeholder="Unavailable"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-2.5 py-2 text-xs tabular-nums disabled:opacity-50"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Water (litres)</label>
                <input
                  type="number"
                  step="1"
                  disabled={editQuality === "UNKNOWN"}
                  value={editQuality === "UNKNOWN" ? "" : editWater}
                  onChange={(e) => setEditWater(e.target.value)}
                  placeholder="Unavailable"
                  className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-2.5 py-2 text-xs tabular-nums disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Evidence Source</label>
              <input
                type="text"
                value={editSource}
                onChange={(e) => setEditSource(e.target.value)}
                placeholder="e.g., CodeCarbon telemetry or supplier disclosure report"
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Assumptions & Notes</label>
              <textarea
                rows={3}
                value={editNotes}
                onChange={(e) => setEditNotes(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setActiveStageModal(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#245B43] text-xs font-medium"
              >
                Close
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635]"
              >
                Save Stage Record
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
