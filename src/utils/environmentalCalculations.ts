import {
  ModelBenchmark,
  SimulationRequest,
  SimulationResult,
} from "../types";

/**
 * Energy conversion: Energy (kWh) = Energy (Wh) / 1000
 */
export function whToKwh(energyWh: number): number {
  return energyWh / 1000;
}

/**
 * Operational carbon formula:
 * CO2e (kg) = Energy (kWh) * Grid carbon intensity (gCO2e/kWh) / 1000
 */
export function calculateOperationalCarbonKg(
  energyKwh: number,
  gridCarbonIntensityGPerKwh: number
): number {
  return (energyKwh * gridCarbonIntensityGPerKwh) / 1000;
}

/**
 * Average energy per request (Wh) = Total energy (Wh) / Number of requests
 */
export function calculateAverageEnergyWhPerRequest(
  totalEnergyWh: number,
  numberOfRequests: number
): number {
  if (numberOfRequests <= 0) return 0;
  return totalEnergyWh / numberOfRequests;
}

/**
 * Carbon per request (g CO2e) = Total carbon (g CO2e) / Number of requests
 */
export function calculateCarbonGPerRequest(
  totalCarbonGCo2e: number,
  numberOfRequests: number
): number {
  if (numberOfRequests <= 0) return 0;
  return totalCarbonGCo2e / numberOfRequests;
}

/**
 * Reduction percentage:
 * Reduction (%) = (Baseline - New value) / Baseline * 100
 */
export function calculateReductionPercent(
  baselineValue: number,
  newValue: number
): number {
  if (baselineValue <= 0) return 0;
  return ((baselineValue - newValue) / baselineValue) * 100;
}

/**
 * Deterministic demo simulation engine aligned with backend methodology.
 * Clearly labeled as SIMULATED in the UI.
 */
export function runDemoSimulation(
  request: SimulationRequest,
  models: ModelBenchmark[],
  baselineGridIntensityGPerKwh = 384
): SimulationResult {
  const selectedModel =
    models.find((m) => m.modelId === request.modelId) ?? models[0];
  const baseWhPerReq = selectedModel?.energyWhPerRequest ?? 6.81;

  // Token scaling relative to a 1500-token baseline request (1100 input + 400 output)
  const baselineTokenLoad = 1500;
  const requestedTokenLoad =
    request.averageInputTokens + request.averageOutputTokens * 1.6;
  const tokenFactor = Math.max(0.2, requestedTokenLoad / (1100 + 400 * 1.6));

  const baselineEnergyWhPerRequest = baseWhPerReq * tokenFactor;
  const baselineEnergyKwh = whToKwh(
    baselineEnergyWhPerRequest * request.numberOfRequests
  );
  const baselineCarbonKgCo2e = calculateOperationalCarbonKg(
    baselineEnergyKwh,
    baselineGridIntensityGPerKwh
  );

  // Reductions from prompt optimization & caching
  const promptFactor = 1 - Math.min(80, Math.max(0, request.promptReductionPercent)) / 100;
  const cacheFactor = 1 - Math.min(90, Math.max(0, request.cachingPercent)) / 100;
  // Output tokens remain roughly constant even when prompt is trimmed
  const adjustedTokenLoad =
    request.averageInputTokens * promptFactor + request.averageOutputTokens * 1.6;
  const adjustedTokenFactor = Math.max(
    0.2,
    adjustedTokenLoad / Math.max(1, requestedTokenLoad)
  );

  const projectedEnergyKwh =
    baselineEnergyKwh * adjustedTokenFactor * cacheFactor;

  // Scheduling & renewable energy share impact on carbon intensity
  const scheduleMultiplier =
    request.scheduleStrategy === "LOW_CARBON_WINDOW"
      ? 0.82
      : request.scheduleStrategy === "OFF_PEAK_BATCH"
      ? 0.88
      : 1.0;

  // Grid baseline assumes 45% renewable share; higher renewable share lowers effective operational grid intensity
  const renewableFactor = Math.max(
    0.05,
    (100 - Math.min(100, Math.max(0, request.renewableEnergySharePercent))) / 55
  );
  const effectiveGridIntensity =
    baselineGridIntensityGPerKwh * renewableFactor * scheduleMultiplier;

  const projectedCarbonKgCo2e = calculateOperationalCarbonKg(
    projectedEnergyKwh,
    effectiveGridIntensity
  );

  const energySavedKwh = Math.max(0, baselineEnergyKwh - projectedEnergyKwh);
  const carbonSavedKgCo2e = Math.max(
    0,
    baselineCarbonKgCo2e - projectedCarbonKgCo2e
  );

  return {
    baselineEnergyKwh: Number(baselineEnergyKwh.toFixed(2)),
    projectedEnergyKwh: Number(projectedEnergyKwh.toFixed(2)),
    baselineCarbonKgCo2e: Number(baselineCarbonKgCo2e.toFixed(2)),
    projectedCarbonKgCo2e: Number(projectedCarbonKgCo2e.toFixed(2)),
    energySavedKwh: Number(energySavedKwh.toFixed(2)),
    carbonSavedKgCo2e: Number(carbonSavedKgCo2e.toFixed(2)),
    energyReductionPercent: Number(
      calculateReductionPercent(baselineEnergyKwh, projectedEnergyKwh).toFixed(1)
    ),
    carbonReductionPercent: Number(
      calculateReductionPercent(
        baselineCarbonKgCo2e,
        projectedCarbonKgCo2e
      ).toFixed(1)
    ),
    assumptions: [
      `Baseline grid carbon intensity: ${baselineGridIntensityGPerKwh} gCO₂e/kWh (illustrative regional grid mix, ~45% baseline renewables).`,
      `Model energy reference (${selectedModel?.modelName ?? request.modelId}): ${baseWhPerReq.toFixed(2)} Wh/request at ${baselineTokenLoad} reference tokens (illustrative demo benchmark).`,
      `Prompt token reduction (${request.promptReductionPercent}%) applies to input tokens while preserving output length.`,
      `Response caching (${request.cachingPercent}%) avoids redundant inference calls for matching prompts.`,
      request.scheduleStrategy && request.scheduleStrategy !== "IMMEDIATE"
        ? `Workload scheduling (${request.scheduleStrategy.replace(/_/g, " ").toLowerCase()}) applies an illustrative ${Math.round((1 - scheduleMultiplier) * 100)}% lower marginal carbon window.`
        : "Immediate workload execution without carbon-aware temporal shifting.",
      "Operational inference scope only; upstream training and embodied hardware emissions are tracked separately in Lifecycle Assessment.",
    ],
  };
}
