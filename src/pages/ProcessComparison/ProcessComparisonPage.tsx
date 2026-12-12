import React, { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Clock, Info, Plus, Scale, Zap } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { simulationService } from "../../services/simulationService";
import { ProcessComparison } from "../../types";
import { calculateOperationalCarbonKg } from "../../utils/environmentalCalculations";
import { DemoBanner } from "../../components/common/DemoBanner";
import { Modal } from "../../components/common/Modal";

export const ProcessComparisonPage: React.FC = () => {
  const { activeOrganization, notify } = useAppContext();

  const [comparisons, setComparisons] = useState<ProcessComparison[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [modalOpen, setModalOpen] = useState(false);

  // Form state
  const [processName, setProcessName] = useState("Policy Endorsement Review (1,000 Cases)");
  const [tradTime, setTradTime] = useState(24);
  const [aiTime, setAiTime] = useState(5);
  const [tradEnergy, setTradEnergy] = useState(50);
  const [aiEnergy, setAiEnergy] = useState(44);
  const [casesProcessed, setCasesProcessed] = useState(1000);
  const [gridIntensity, setGridIntensity] = useState(384);
  const [humanNote, setHumanNote] = useState(
    "Traditional: manual DMS review. AI-assisted: single-pass Flash summary + 4.8 min human specialist verification."
  );
  const [boundaryNotes, setBoundaryNotes] = useState(
    "Includes workstation electricity (0.125 kW) during active human review and cloud inference compute; excludes facility HVAC."
  );

  const loadComparisons = useCallback(async () => {
    const list = await simulationService.listProcessComparisons({
      organizationId: activeOrganization.id,
    });
    setComparisons(list);
    if (list.length > 0 && !list.some((c) => c.id === selectedId)) {
      setSelectedId(list[0].id);
    }
  }, [activeOrganization.id, selectedId]);

  useEffect(() => {
    loadComparisons();
  }, [loadComparisons]);

  const active = comparisons.find((c) => c.id === selectedId) ?? comparisons[0] ?? null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const tradCarbon = Number(calculateOperationalCarbonKg(tradEnergy, gridIntensity).toFixed(2));
    const aiCarbon = Number(calculateOperationalCarbonKg(aiEnergy, gridIntensity).toFixed(2));

    const created = await simulationService.createProcessComparison({
      organizationId: activeOrganization.id,
      processName,
      traditionalProcessingTimeMinutes: tradTime,
      aiProcessingTimeMinutes: aiTime,
      traditionalEnergyKwh: tradEnergy,
      aiEnergyKwh: aiEnergy,
      traditionalCarbonKgCo2e: tradCarbon,
      aiCarbonKgCo2e: aiCarbon,
      humanInvolvementNote: humanNote,
      gridCarbonIntensityGPerKwh: gridIntensity,
      casesProcessed,
      systemBoundaryNotes: boundaryNotes,
    });
    notify("success", "Process assessment saved", created.processName);
    setModalOpen(false);
    await loadComparisons();
    setSelectedId(created.id);
  };

  const timeSavedPerCase =
    active &&
    active.traditionalProcessingTimeMinutes !== null &&
    active.aiProcessingTimeMinutes !== null
      ? active.traditionalProcessingTimeMinutes - active.aiProcessingTimeMinutes
      : null;

  const energyDiff =
    active && active.traditionalEnergyKwh !== null && active.aiEnergyKwh !== null
      ? active.aiEnergyKwh - active.traditionalEnergyKwh
      : null;

  const carbonDiff =
    active && active.traditionalCarbonKgCo2e !== null && active.aiCarbonKgCo2e !== null
      ? active.aiCarbonKgCo2e - active.traditionalCarbonKgCo2e
      : null;

  const productivityMultiplier =
    active &&
    active.traditionalProcessingTimeMinutes &&
    active.aiProcessingTimeMinutes
      ? active.traditionalProcessingTimeMinutes / active.aiProcessingTimeMinutes
      : null;

  const chartData = active
    ? [
        {
          metric: "Time / Case (min)",
          Traditional: active.traditionalProcessingTimeMinutes ?? 0,
          "AI-Assisted": active.aiProcessingTimeMinutes ?? 0,
        },
        {
          metric: "Total Energy (kWh)",
          Traditional: active.traditionalEnergyKwh ?? 0,
          "AI-Assisted": active.aiEnergyKwh ?? 0,
        },
        {
          metric: "Total Carbon (kg CO₂e)",
          Traditional: active.traditionalCarbonKgCo2e ?? 0,
          "AI-Assisted": active.aiCarbonKgCo2e ?? 0,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            AI vs Traditional Process Assessment
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Compare AI-assisted workflows against equivalent non-AI processes using documented system boundaries.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>New Process Comparison</span>
        </button>
      </div>

      <DemoBanner message="Shorter processing time does not automatically make an AI workflow lower-emission. Equivalent functional outcomes, human workstation time, and IT infrastructure boundaries must be evaluated together." />

      {comparisons.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {comparisons.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors ${
                active?.id === c.id
                  ? "border-[#10B981] bg-[#10B981]/15 text-[#052B1C] dark:text-[#FDE047]"
                  : "border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] text-slate-600 dark:text-[#D1FAE5]"
              }`}
            >
              {c.processName}
            </button>
          ))}
        </div>
      )}

      {active && (
        <>
          {/* 4 Comparison KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#A7C4B4]">
                <Clock className="w-4 h-4 text-[#10B981]" />
                <span>Time Saved / Case</span>
              </div>
              <div className="text-2xl font-bold tabular-nums mt-1">
                {timeSavedPerCase !== null ? `${timeSavedPerCase.toFixed(1)} min` : "Unavailable"}
              </div>
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-1 tabular-nums">
                {active.traditionalProcessingTimeMinutes} min → {active.aiProcessingTimeMinutes} min
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#A7C4B4]">
                <Zap className="w-4 h-4 text-[#FDE047]" />
                <span>Energy Difference</span>
              </div>
              <div
                className={`text-2xl font-bold tabular-nums mt-1 ${
                  (energyDiff ?? 0) <= 0
                    ? "text-emerald-700 dark:text-[#A3E635]"
                    : "text-amber-700 dark:text-[#F59E0B]"
                }`}
              >
                {energyDiff !== null
                  ? `${energyDiff > 0 ? "+" : ""}${energyDiff.toFixed(1)} kWh`
                  : "Unavailable"}
              </div>
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-1 tabular-nums">
                For {active.casesProcessed.toLocaleString()} cases
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#A7C4B4]">
                <Scale className="w-4 h-4 text-[#10B981]" />
                <span>Carbon Difference</span>
              </div>
              <div
                className={`text-2xl font-bold tabular-nums mt-1 ${
                  (carbonDiff ?? 0) <= 0
                    ? "text-emerald-700 dark:text-[#A3E635]"
                    : "text-amber-700 dark:text-[#F59E0B]"
                }`}
              >
                {carbonDiff !== null
                  ? `${carbonDiff > 0 ? "+" : ""}${carbonDiff.toFixed(1)} kg CO₂e`
                  : "Unavailable"}
              </div>
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-1 tabular-nums">
                Grid: {active.gridCarbonIntensityGPerKwh} gCO₂e/kWh
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Cycle-Time Productivity
              </div>
              <div className="text-2xl font-bold tabular-nums text-[#052B1C] dark:text-[#FDE047] mt-1">
                {productivityMultiplier ? `${productivityMultiplier.toFixed(1)}x faster` : "—"}
              </div>
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4] mt-1">
                Includes human review step
              </div>
            </div>
          </div>

          {/* Chart & System Boundary Notes */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
              <h2 className="text-base font-semibold">
                Side-by-Side Comparison ({active.processName})
              </h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 20, left: -8, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
                    <XAxis dataKey="metric" tick={{ fontSize: 11, fill: "#648875" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#A7C4B4" }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#073824",
                        borderColor: "#245B43",
                        borderRadius: "10px",
                        color: "#FFFFFF",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "11px" }} />
                    <Bar dataKey="Traditional" fill="#A7C4B4" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="AI-Assisted" fill="#A3E635" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
              <div className="flex items-center gap-2">
                <Info className="w-4 h-4 text-[#10B981] dark:text-[#FDE047]" />
                <h2 className="text-base font-semibold">System Boundary & Human Factor</h2>
              </div>

              <div className="space-y-3 text-xs">
                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3.5">
                  <div className="font-semibold mb-1">Human Involvement</div>
                  <p className="text-slate-600 dark:text-[#D1FAE5] leading-relaxed">
                    {active.humanInvolvementNote}
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3.5">
                  <div className="font-semibold mb-1">Documented System Boundaries</div>
                  <p className="text-slate-600 dark:text-[#D1FAE5] leading-relaxed">
                    {active.systemBoundaryNotes}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* New Comparison Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="New AI vs Traditional Process Assessment"
      >
        <form onSubmit={handleCreate} className="space-y-3.5 text-xs">
          <div>
            <label className="block font-medium mb-1">Process Name</label>
            <input
              required
              value={processName}
              onChange={(e) => setProcessName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Traditional Time (min/case)</label>
              <input
                type="number"
                step="0.5"
                value={tradTime}
                onChange={(e) => setTradTime(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">AI-Assisted Time (min/case)</label>
              <input
                type="number"
                step="0.5"
                value={aiTime}
                onChange={(e) => setAiTime(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Traditional IT Energy (kWh)</label>
              <input
                type="number"
                step="0.1"
                value={tradEnergy}
                onChange={(e) => setTradEnergy(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">AI Workflow Energy (kWh)</label>
              <input
                type="number"
                step="0.1"
                value={aiEnergy}
                onChange={(e) => setAiEnergy(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Cases Processed</label>
              <input
                type="number"
                value={casesProcessed}
                onChange={(e) => setCasesProcessed(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Carbon Intensity (gCO₂e/kWh)</label>
              <input
                type="number"
                value={gridIntensity}
                onChange={(e) => setGridIntensity(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium mb-1">Human Involvement</label>
            <textarea
              rows={2}
              value={humanNote}
              onChange={(e) => setHumanNote(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">System Boundary Notes</label>
            <textarea
              rows={2}
              value={boundaryNotes}
              onChange={(e) => setBoundaryNotes(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#245B43] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] font-semibold hover:bg-[#A3E635]"
            >
              Save Assessment
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
