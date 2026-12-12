import React, { useEffect, useState } from "react";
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
import { RotateCcw } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { applicationService } from "../../services/applicationService";
import { modelService } from "../../services/modelService";
import { simulationService } from "../../services/simulationService";
import {
  AiApplication,
  ModelBenchmark,
  SimulationRequest,
  SimulationResult,
  WorkloadScheduleStrategy,
} from "../../types";
import { DEMO_APPLICATION_IDS, DEMO_MODEL_IDS } from "../../utils/constants";
import { DemoBanner } from "../../components/common/DemoBanner";

const DEFAULT_SIMULATION: SimulationRequest = {
  applicationId: DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT,
  modelId: DEMO_MODEL_IDS.GEMINI_PRO,
  numberOfRequests: 20000,
  averageInputTokens: 1400,
  averageOutputTokens: 420,
  promptReductionPercent: 25,
  cachingPercent: 20,
  renewableEnergySharePercent: 80,
  scheduleStrategy: "LOW_CARBON_WINDOW",
};

export const SimulatorPage: React.FC = () => {
  const { activeOrganization } = useAppContext();

  const [applications, setApplications] = useState<AiApplication[]>([]);
  const [models, setModels] = useState<ModelBenchmark[]>([]);
  const [request, setRequest] = useState<SimulationRequest>(DEFAULT_SIMULATION);
  const [result, setResult] = useState<SimulationResult | null>(null);

  useEffect(() => {
    Promise.all([
      applicationService.list({ organizationId: activeOrganization.id }),
      modelService.listModels(),
    ]).then(([apps, modelList]) => {
      setApplications(apps);
      setModels(modelList);
      if (apps.length > 0) {
        setRequest((prev) => ({ ...prev, applicationId: apps[0].id }));
      }
    });
  }, [activeOrganization.id]);

  useEffect(() => {
    let cancelled = false;
    simulationService.runSimulation(request).then((res) => {
      if (!cancelled) setResult(res);
    });
    return () => {
      cancelled = true;
    };
  }, [request]);

  const chartData = result
    ? [
        {
          name: "Energy (kWh)",
          Baseline: result.baselineEnergyKwh,
          Simulated: result.projectedEnergyKwh,
        },
        {
          name: "Carbon (kg CO₂e)",
          Baseline: result.baselineCarbonKgCo2e,
          Simulated: result.projectedCarbonKgCo2e,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            Environmental Impact Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Model what-if optimization scenarios across request volume, token length, caching, and renewable grid mix.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRequest(DEFAULT_SIMULATION)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] text-xs font-medium hover:border-[#10B981] self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Parameters</span>
        </button>
      </div>

      <DemoBanner message="SIMULATED OUTPUTS — All projections below are modeled calculations for scenario planning, not actual measured savings. In production, the Java Spring Boot backend executes authoritative simulations." />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Controls Panel */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4 text-xs">
          <h2 className="text-base font-semibold">Scenario Parameters</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Target Application</label>
              <select
                value={request.applicationId}
                onChange={(e) =>
                  setRequest({ ...request, applicationId: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2"
              >
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">Model Candidate</label>
              <select
                value={request.modelId}
                onChange={(e) => setRequest({ ...request, modelId: e.target.value })}
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2"
              >
                {models.map((m) => (
                  <option key={m.modelId} value={m.modelId}>
                    {m.modelName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="font-medium">Monthly AI Requests</label>
              <span className="font-mono font-semibold tabular-nums">
                {request.numberOfRequests.toLocaleString()}
              </span>
            </div>
            <input
              type="range"
              min={1000}
              max={100000}
              step={1000}
              value={request.numberOfRequests}
              onChange={(e) =>
                setRequest({ ...request, numberOfRequests: Number(e.target.value) })
              }
              className="w-full accent-[#10B981]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Avg Input Tokens</label>
              <input
                type="number"
                min={100}
                max={16000}
                step={50}
                value={request.averageInputTokens}
                onChange={(e) =>
                  setRequest({
                    ...request,
                    averageInputTokens: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2 tabular-nums"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Avg Output Tokens</label>
              <input
                type="number"
                min={50}
                max={4000}
                step={25}
                value={request.averageOutputTokens}
                onChange={(e) =>
                  setRequest({
                    ...request,
                    averageOutputTokens: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2 tabular-nums"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="font-medium">Prompt Token Reduction</label>
              <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-[#A3E635]">
                {request.promptReductionPercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={60}
              value={request.promptReductionPercent}
              onChange={(e) =>
                setRequest({
                  ...request,
                  promptReductionPercent: Number(e.target.value),
                })
              }
              className="w-full accent-[#10B981]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="font-medium">Response Caching Hit Rate</label>
              <span className="font-mono font-semibold tabular-nums text-emerald-700 dark:text-[#A3E635]">
                {request.cachingPercent}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={75}
              value={request.cachingPercent}
              onChange={(e) =>
                setRequest({ ...request, cachingPercent: Number(e.target.value) })
              }
              className="w-full accent-[#10B981]"
            />
          </div>

          <div>
            <div className="flex justify-between mb-1">
              <label className="font-medium">Renewable Energy Share</label>
              <span className="font-mono font-semibold tabular-nums text-[#052B1C] dark:text-[#FDE047]">
                {request.renewableEnergySharePercent}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              value={request.renewableEnergySharePercent}
              onChange={(e) =>
                setRequest({
                  ...request,
                  renewableEnergySharePercent: Number(e.target.value),
                })
              }
              className="w-full accent-[#FDE047]"
            />
          </div>

          <div>
            <label className="block font-medium mb-1">Workload Scheduling Strategy</label>
            <select
              value={request.scheduleStrategy}
              onChange={(e) =>
                setRequest({
                  ...request,
                  scheduleStrategy: e.target.value as WorkloadScheduleStrategy,
                })
              }
              className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2"
            >
              <option value="IMMEDIATE">Immediate Execution (Baseline)</option>
              <option value="LOW_CARBON_WINDOW">Carbon-Aware Low-Intensity Window</option>
              <option value="OFF_PEAK_BATCH">Off-Peak Overnight Batching</option>
            </select>
          </div>
        </div>

        {/* Output Panel */}
        <div className="lg:col-span-7 space-y-5">
          {result && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
                  <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                    Energy (Baseline → Simulated)
                  </div>
                  <div className="text-xl font-bold tabular-nums mt-1">
                    {result.baselineEnergyKwh} →{" "}
                    <span className="text-emerald-700 dark:text-[#A3E635]">
                      {result.projectedEnergyKwh} kWh
                    </span>
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-[#A3E635] mt-1 tabular-nums">
                    -{result.energySavedKwh} kWh ({result.energyReductionPercent}% reduction)
                  </div>
                </div>

                <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4">
                  <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                    Carbon (Baseline → Simulated)
                  </div>
                  <div className="text-xl font-bold tabular-nums mt-1">
                    {result.baselineCarbonKgCo2e} →{" "}
                    <span className="text-emerald-700 dark:text-[#FDE047]">
                      {result.projectedCarbonKgCo2e} kg
                    </span>
                  </div>
                  <div className="text-xs text-emerald-700 dark:text-[#FDE047] mt-1 tabular-nums">
                    -{result.carbonSavedKgCo2e} kg CO₂e ({result.carbonReductionPercent}% reduction)
                  </div>
                </div>

                <div className="rounded-2xl border border-[#245B43] bg-[#073824] text-white p-4">
                  <div className="text-xs text-[#A7C4B4]">Status Label</div>
                  <div className="text-lg font-bold text-[#FDE047] mt-1">
                    SIMULATED PROJECTION
                  </div>
                  <div className="text-[11px] text-[#D1FAE5] mt-1">
                    Updates live with sliders
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
                <h2 className="text-base font-semibold">
                  Before & After Simulated Impact Comparison
                </h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 20, left: -8, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
                      <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#648875" }} />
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
                      <Bar dataKey="Baseline" fill="#A7C4B4" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Simulated" fill="#10B981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-2">
                <h3 className="text-xs font-semibold">Model & Calculation Assumptions</h3>
                <ul className="space-y-1 text-xs text-slate-600 dark:text-[#A7C4B4]">
                  {result.assumptions.map((a, idx) => (
                    <li key={idx}>• {a}</li>
                  ))}
                </ul>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
