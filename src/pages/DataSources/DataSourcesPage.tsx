import React, { useCallback, useEffect, useState } from "react";
import { Database, ExternalLink, Settings2 } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { organizationService } from "../../services/organizationService";
import { EnvironmentalDataSource } from "../../types";
import { formatIsoDateTime } from "../../utils/formatters";
import { DemoBanner } from "../../components/common/DemoBanner";
import { StatusBadge } from "../../components/common/StatusBadge";
import { Modal } from "../../components/common/Modal";

export const DataSourcesPage: React.FC = () => {
  const { demoMode, notify } = useAppContext();

  const [sources, setSources] = useState<EnvironmentalDataSource[]>([]);
  const [configuring, setConfiguring] = useState<EnvironmentalDataSource | null>(null);
  const [regionInput, setRegionInput] = useState("DE-LU (Germany / Luxembourg)");
  const [statusInput, setStatusInput] =
    useState<EnvironmentalDataSource["status"]>("CONNECTED");

  const loadSources = useCallback(async () => {
    const list = await organizationService.listDataSources();
    setSources(list);
  }, []);

  useEffect(() => {
    loadSources();
  }, [loadSources]);

  const openConfigure = (src: EnvironmentalDataSource) => {
    setConfiguring(src);
    setStatusInput(src.status);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!configuring) return;
    await organizationService.configureDataSource(configuring.id, {
      status: statusInput,
      region: regionInput,
    });
    notify(
      "success",
      "Data source updated",
      `${configuring.name} status set to ${statusInput}${demoMode ? " (Simulated)" : ""}.`
    );
    setConfiguring(null);
    await loadSources();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
          Environmental Data Sources
        </h1>
        <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
          Telemetry providers, grid carbon intensity APIs, and manual lifecycle disclosure feeds.
        </p>
      </div>

      <DemoBanner message="In Demo Mode, provider connection states and synchronization timestamps are simulated. API keys and credentials are never stored or exposed in the browser." />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {sources.map((src) => (
          <div
            key={src.id}
            className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 flex flex-col justify-between gap-4"
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-[#10B981]/15 border border-[#245B43] flex items-center justify-center text-[#10B981] dark:text-[#FDE047] shrink-0">
                    <Database className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                      {src.category} · {src.sourceType.replace(/_/g, " ")}
                    </div>
                    <h2 className="text-base font-semibold">{src.name}</h2>
                  </div>
                </div>
                <StatusBadge status={src.status} />
              </div>

              <p className="text-xs text-slate-600 dark:text-[#D1FAE5] leading-relaxed">
                {src.description}
              </p>

              <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4] tabular-nums">
                Last sync:{" "}
                {src.lastSyncAt
                  ? `${formatIsoDateTime(src.lastSyncAt)}${
                      demoMode && src.simulatedInDemo ? " (Simulated)" : ""
                    }`
                  : "Not synchronized"}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-[#245B43]/70">
              <a
                href={src.documentationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-[#A3E635] hover:underline"
              >
                <span>Documentation</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <button
                type="button"
                onClick={() => openConfigure(src)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#073824]"
              >
                <Settings2 className="w-3.5 h-3.5" />
                <span>Configure</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(configuring)}
        onClose={() => setConfiguring(null)}
        title={`Configure ${configuring?.name || "Data Source"}`}
        subtitle="Credentials are managed server-side in Spring Boot; never enter secret API keys in the browser."
      >
        {configuring && (
          <form onSubmit={handleSave} className="space-y-4 text-xs">
            <div>
              <label className="block font-medium mb-1">Connection Status</label>
              <select
                value={statusInput}
                onChange={(e) =>
                  setStatusInput(e.target.value as EnvironmentalDataSource["status"])
                }
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
              >
                <option value="CONNECTED">CONNECTED</option>
                <option value="AVAILABLE">AVAILABLE</option>
                <option value="NOT_CONFIGURED">NOT_CONFIGURED</option>
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">Target Grid Zone / Cluster</label>
              <input
                value={regionInput}
                onChange={(e) => setRegionInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfiguring(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#245B43] font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] font-semibold hover:bg-[#A3E635]"
              >
                Save Configuration
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
