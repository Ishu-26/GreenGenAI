import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { API_BASE_URL } from "../../services/apiClient";
import { organizationService } from "../../services/organizationService";
import { OrganizationSettings } from "../../types";
import { DemoBanner } from "../../components/common/DemoBanner";

export const SettingsPage: React.FC = () => {
  const { activeOrganization, demoMode, setDemoMode, notify } = useAppContext();

  const [settings, setSettings] = useState<OrganizationSettings>(() =>
    organizationService.getSettings(activeOrganization.id)
  );

  useEffect(() => {
    setSettings(organizationService.getSettings(activeOrganization.id));
  }, [activeOrganization.id]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      settings.defaultGridCarbonIntensityGPerKwh < 10 ||
      settings.defaultGridCarbonIntensityGPerKwh > 1500
    ) {
      notify(
        "error",
        "Validation error",
        "Grid carbon intensity must be between 10 and 1500 gCO₂e/kWh."
      );
      return;
    }
    organizationService.saveSettings(settings);
    notify(
      "success",
      "Settings saved",
      `Preferences updated for ${activeOrganization.name}.`
    );
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            Platform & Organization Settings
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Configure environmental calculation defaults, reporting units, API endpoint, and Demo Mode.
          </p>
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <Save className="w-4 h-4" />
          <span>Save Settings</span>
        </button>
      </div>

      <DemoBanner message="Organization-configured intensity defaults and assumptions are distinct from independently verified utility meters." />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
        {/* 1. Organization Profile */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-3">
          <h2 className="text-base font-semibold">1. Organization Profile</h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="text-slate-500 dark:text-[#A7C4B4]">Organization</span>
              <div className="font-semibold mt-0.5">{activeOrganization.name}</div>
            </div>
            <div>
              <span className="text-slate-500 dark:text-[#A7C4B4]">Industry & Country</span>
              <div className="font-semibold mt-0.5">
                {activeOrganization.industry} · {activeOrganization.country}
              </div>
            </div>
          </div>
        </section>

        {/* 2. Environmental Preferences */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-3">
          <h2 className="text-base font-semibold">2. Environmental Preferences</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-medium mb-1">Preferred Energy Unit</label>
              <select
                value={settings.preferredEnergyUnit}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    preferredEnergyUnit: e.target.value as "kWh" | "Wh",
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2"
              >
                <option value="kWh">kWh</option>
                <option value="Wh">Wh</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Default Currency</label>
              <select
                value={settings.defaultCurrency}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    defaultCurrency: e.target.value as "EUR" | "USD" | "GBP",
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2"
              >
                <option value="EUR">EUR (€)</option>
                <option value="USD">USD ($)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Default Reporting Period</label>
              <select
                value={settings.defaultReportingPeriod}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    defaultReportingPeriod: e.target
                      .value as OrganizationSettings["defaultReportingPeriod"],
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-2"
              >
                <option value="7D">Last 7 Days</option>
                <option value="30D">Last 30 Days</option>
                <option value="90D">Last 90 Days</option>
                <option value="YTD">Year to Date</option>
              </select>
            </div>
          </div>
        </section>

        {/* 3. Carbon Calculation Settings */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-3">
          <h2 className="text-base font-semibold">3. Carbon Calculation Settings</h2>
          <p className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
            These values represent organization-provided fallback assumptions when live grid telemetry is unavailable.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">
                Default Grid Carbon Intensity (gCO₂e/kWh)
              </label>
              <input
                type="number"
                min={10}
                max={1500}
                value={settings.defaultGridCarbonIntensityGPerKwh}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    defaultGridCarbonIntensityGPerKwh: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Methodology Version</label>
              <input
                value={settings.methodologyVersion}
                onChange={(e) =>
                  setSettings({ ...settings, methodologyVersion: e.target.value })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-3 py-2"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.waterImpactAvailable}
              onChange={(e) =>
                setSettings({ ...settings, waterImpactAvailable: e.target.checked })
              }
              className="accent-[#10B981]"
            />
            <span>Enable regional cloud water disclosure estimates where available</span>
          </label>
        </section>

        {/* 4. Notification Preferences */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-3">
          <h2 className="text-base font-semibold">4. Notification Preferences</h2>
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.emailAlertsEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, emailAlertsEnabled: e.target.checked })
                }
                className="accent-[#10B981]"
              />
              <span>Alert sustainability managers when daily operational CO₂e exceeds threshold</span>
            </label>
            <div className="max-w-xs">
              <label className="block font-medium mb-1">Daily Alert Threshold (kg CO₂e)</label>
              <input
                type="number"
                step="0.5"
                value={settings.highCarbonThresholdKgPerDay}
                onChange={(e) =>
                  setSettings({
                    ...settings,
                    highCarbonThresholdKgPerDay: Number(e.target.value),
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.weeklyDigestEnabled}
                onChange={(e) =>
                  setSettings({ ...settings, weeklyDigestEnabled: e.target.checked })
                }
                className="accent-[#10B981]"
              />
              <span>Send weekly executive optimization digest</span>
            </label>
          </div>
        </section>

        {/* 5. API Configuration */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-3">
          <h2 className="text-base font-semibold">5. Spring Boot API Configuration</h2>
          <div>
            <label className="block font-medium mb-1">Configured REST API Base URL</label>
            <input
              readOnly
              value={API_BASE_URL}
              className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-100 dark:bg-[#052B1C] px-3 py-2 font-mono text-slate-600 dark:text-[#D1FAE5]"
            />
            <p className="text-[11px] text-slate-500 dark:text-[#A7C4B4] mt-1">
              Set <code className="font-mono">VITE_API_BASE_URL</code> in <code className="font-mono">.env</code> to connect to your Java Spring Boot backend.
            </p>
          </div>
        </section>

        {/* 6. Security & 7. Demo Mode */}
        <section className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 space-y-4">
          <div>
            <h2 className="text-base font-semibold">6. Security & 7. Demo Mode</h2>
            <p className="text-[11px] text-slate-500 dark:text-[#A7C4B4] mt-0.5">
              Bearer JWT authentication and Gemini API credentials remain strictly server-side in Spring Boot.
            </p>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-3.5">
            <div>
              <div className="font-semibold">Demo Mode (VITE_DEMO_MODE)</div>
              <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                Use centralized illustrative mock services without requiring a running Spring Boot server.
              </div>
            </div>
            <button
              type="button"
              onClick={() => setDemoMode(!demoMode)}
              className={`px-3.5 py-1.5 rounded-lg font-semibold transition-colors whitespace-nowrap shrink-0 ${
                demoMode
                  ? "bg-[#FDE047] text-[#052B1C]"
                  : "bg-[#10B981] text-[#052B1C]"
              }`}
            >
              {demoMode ? "Demo Mode: ON" : "Demo Mode: OFF"}
            </button>
          </div>
        </section>
      </div>
    </form>
  );
};
