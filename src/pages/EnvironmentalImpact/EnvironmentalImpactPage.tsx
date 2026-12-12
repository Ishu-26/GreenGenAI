import React, { useEffect, useState } from "react";
import { Cloud, Droplets, HelpCircle, Zap } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppContext } from "../../context/AppContext";
import { impactService } from "../../services/impactService";
import {
  CarbonImpact,
  EnergyImpact,
  EnergyTrendPoint,
  WaterImpact,
  WaterTrendPoint,
} from "../../types";
import { formatInteger, formatIsoDate, formatMetric } from "../../utils/formatters";
import { DemoBanner } from "../../components/common/DemoBanner";
import { EnergyTrendChart } from "../../components/charts/EnergyTrendChart";

type ImpactTab = "ENERGY" | "CARBON" | "WATER";

export const EnvironmentalImpactPage: React.FC = () => {
  const { activeOrganization, dateRange } = useAppContext();

  const [tab, setTab] = useState<ImpactTab>("ENERGY");
  const [energy, setEnergy] = useState<EnergyImpact | null>(null);
  const [carbon, setCarbon] = useState<CarbonImpact | null>(null);
  const [water, setWater] = useState<WaterImpact | null>(null);
  const [trends, setTrends] = useState<{
    energy: EnergyTrendPoint[];
    water: WaterTrendPoint[];
  }>({ energy: [], water: [] });
  const [loading, setLoading] = useState(true);
  const [showFormula, setShowFormula] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const params = {
      organizationId: activeOrganization.id,
      startDate: dateRange.startDate,
      endDate: dateRange.endDate,
    };

    Promise.all([
      impactService.getEnergy(params),
      impactService.getCarbon(params),
      impactService.getWater(params),
      impactService.getTrends(params),
    ])
      .then(([e, c, w, t]) => {
        if (cancelled) return;
        setEnergy(e);
        setCarbon(c);
        setWater(w);
        setTrends(t);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [activeOrganization.id, dateRange.startDate, dateRange.endDate]);

  if (loading || !energy || !carbon || !water) {
    return (
      <div className="h-72 rounded-2xl bg-slate-200/60 dark:bg-[#0B4930]/60 animate-pulse" />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            Environmental Impact Assessment
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Detailed operational analysis across electricity, carbon emissions, and cooling water footprints.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex items-center gap-1 p-1 rounded-xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824] self-start">
          {(
            [
              { id: "ENERGY", label: "Energy", icon: <Zap className="w-3.5 h-3.5" /> },
              { id: "CARBON", label: "Carbon", icon: <Cloud className="w-3.5 h-3.5" /> },
              { id: "WATER", label: "Water", icon: <Droplets className="w-3.5 h-3.5" /> },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                tab === item.id
                  ? "bg-[#10B981] text-[#052B1C] font-semibold"
                  : "text-slate-600 dark:text-[#A7C4B4] hover:text-[#052B1C] dark:hover:text-white"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </div>

      <DemoBanner />

      {/* ENERGY TAB */}
      {tab === "ENERGY" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Total Operational Energy
              </div>
              <div className="text-3xl font-bold tabular-nums mt-1 text-[#052B1C] dark:text-[#FDE047]">
                {formatMetric(energy.totalEnergyKwh, 1, "kWh")}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Average Energy per Request
              </div>
              <div className="text-3xl font-bold tabular-nums mt-1">
                {formatMetric(energy.averageEnergyWhPerRequest, 2, "Wh")}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Top Energy Consumer
              </div>
              <div className="text-base font-semibold mt-1 truncate">
                {energy.applicationBreakdown[0]?.applicationName || "—"}
              </div>
              <div className="text-xs tabular-nums text-emerald-700 dark:text-[#A3E635] mt-0.5">
                {formatMetric(energy.applicationBreakdown[0]?.energyKwh ?? null, 1, "kWh")}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
              <h2 className="text-base font-semibold">Energy by AI Application (kWh)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={energy.applicationBreakdown}
                    layout="vertical"
                    margin={{ top: 5, right: 16, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "#A7C4B4" }} />
                    <YAxis
                      type="category"
                      dataKey="applicationName"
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
                    <Bar dataKey="energyKwh" name="Energy (kWh)" fill="#A3E635" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
              <h2 className="text-base font-semibold">Energy by AI Model (kWh)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={energy.modelBreakdown} margin={{ top: 5, right: 16, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
                    <XAxis dataKey="modelName" tick={{ fontSize: 11, fill: "#648875" }} />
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
                    <Bar dataKey="energyKwh" name="Energy (kWh)" fill="#10B981" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <EnergyTrendChart data={trends.energy} />
        </div>
      )}

      {/* CARBON TAB */}
      {tab === "CARBON" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Total Operational CO₂e
              </div>
              <div className="text-3xl font-bold tabular-nums mt-1 text-emerald-700 dark:text-[#A3E635]">
                {formatMetric(carbon.totalCarbonKgCo2e, 1, "kg")}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                  Grid Carbon Intensity
                </span>
                <button
                  type="button"
                  onClick={() => setShowFormula((v) => !v)}
                  aria-label="Toggle carbon calculation methodology formula"
                  className="text-[#10B981] dark:text-[#FDE047]"
                >
                  <HelpCircle className="w-4 h-4" />
                </button>
              </div>
              <div className="text-2xl font-bold tabular-nums mt-1">
                {carbon.gridCarbonIntensityGPerKwh !== null
                  ? `${carbon.gridCarbonIntensityGPerKwh} gCO₂e/kWh`
                  : "Unavailable"}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Avoided vs Baseline Period
              </div>
              <div className="text-2xl font-bold tabular-nums mt-1 text-[#052B1C] dark:text-[#FDE047]">
                {carbon.avoidedCarbonKgCo2e !== null
                  ? `${carbon.avoidedCarbonKgCo2e} kg CO₂e`
                  : "No baseline"}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Calculation Methodology
              </div>
              <button
                type="button"
                onClick={() => setShowFormula((v) => !v)}
                className="mt-2 text-xs font-semibold text-emerald-700 dark:text-[#A3E635] underline"
              >
                {showFormula ? "Hide Formula" : "Show CO₂e Formula"}
              </button>
            </div>
          </div>

          {showFormula && (
            <div className="rounded-2xl border border-[#245B43] bg-[#073824] text-white p-4 text-xs space-y-1">
              <div className="font-semibold text-[#FDE047]">
                Operational Carbon Calculation Formula
              </div>
              <div className="font-mono text-sm">
                CO₂e (kg) = Energy (kWh) × Grid Carbon Intensity (gCO₂e/kWh) ÷ 1000
              </div>
              <p className="text-[#A7C4B4]">
                Applies to operational electricity consumption only; upstream training and embodied manufacturing impacts are evaluated separately in Lifecycle Assessment.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
              <h2 className="text-base font-semibold">Carbon Emissions by Application (kg CO₂e)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={carbon.applicationBreakdown}
                    layout="vertical"
                    margin={{ top: 5, right: 16, left: 20, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: "#A7C4B4" }} />
                    <YAxis
                      type="category"
                      dataKey="applicationName"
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
              <h2 className="text-base font-semibold">Carbon Emissions by Provider (kg CO₂e)</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={carbon.providerBreakdown} margin={{ top: 5, right: 16, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
                    <XAxis dataKey="provider" tick={{ fontSize: 11, fill: "#648875" }} />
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
                    <Bar dataKey="carbonKgCo2e" name="Carbon (kg CO₂e)" fill="#FDE047" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* WATER TAB */}
      {tab === "WATER" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Total Water Consumption
              </div>
              <div className="text-3xl font-bold tabular-nums mt-1">
                {water.totalWaterLitres !== null
                  ? `${formatInteger(water.totalWaterLitres)} litres`
                  : "Data unavailable"}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                Provider Water Disclosure Coverage
              </div>
              <div className="text-3xl font-bold tabular-nums mt-1 text-[#052B1C] dark:text-[#FDE047]">
                {water.disclosedSharePercent}%
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5">
              <div className="text-xs font-semibold">Measurement Boundary Note</div>
              <p className="text-xs text-slate-600 dark:text-[#A7C4B4] mt-1 leading-relaxed">
                Water consumption cannot be directly metered for every cloud API request. Undisclosed regions are shown as &ldquo;Not disclosed&rdquo; rather than zero.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-3">
              <h2 className="text-base font-semibold">Water Impact by Application</h2>
              <div className="divide-y divide-slate-100 dark:divide-[#245B43]/60">
                {water.applicationBreakdown.map((item) => (
                  <div
                    key={item.applicationId}
                    className="py-3 flex items-center justify-between text-xs"
                  >
                    <span className="font-medium">{item.applicationName}</span>
                    <span className="font-mono tabular-nums text-slate-700 dark:text-[#D1FAE5]">
                      {item.waterLitres !== null
                        ? `${formatInteger(item.waterLitres)} litres`
                        : "Not disclosed"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-3">
              <h2 className="text-base font-semibold">Water Trend (Litres)</h2>
              {water.totalWaterLitres === null ? (
                <div className="py-12 text-center text-xs text-slate-500 dark:text-[#A7C4B4]">
                  Data unavailable — water consumption disclosures are not configured for this organization.
                </div>
              ) : (
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={trends.water.map((w) => ({
                        label: formatIsoDate(w.timestamp, "MMM d"),
                        waterLitres: w.waterLitres,
                      }))}
                      margin={{ top: 8, right: 12, left: -12, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#245B43" strokeOpacity={0.28} />
                      <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#A7C4B4" }} />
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
                      <Bar dataKey="waterLitres" name="Water (litres)" fill="#34D399" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
