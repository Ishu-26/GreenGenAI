import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Search,
  X,
} from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { applicationService } from "../../services/applicationService";
import { usageService } from "../../services/usageService";
import { AiApplication, AiUsageRecord, RequestStatus } from "../../types";
import { downloadCsv, formatIsoDateTime } from "../../utils/formatters";
import { DataQualityBadge } from "../../components/common/DataQualityBadge";
import { DemoBanner } from "../../components/common/DemoBanner";
import { StatusBadge } from "../../components/common/StatusBadge";

const PAGE_SIZE = 8;

export const UsageMonitoringPage: React.FC = () => {
  const { activeOrganization, notify } = useAppContext();

  const [records, setRecords] = useState<AiUsageRecord[]>([]);
  const [applications, setApplications] = useState<AiApplication[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState("");
  const [appFilter, setAppFilter] = useState("ALL");
  const [providerFilter, setProviderFilter] = useState("ALL");
  const [modelFilter, setModelFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<RequestStatus | "ALL">("ALL");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [sortDir, setSortDir] = useState<"DESC" | "ASC">("DESC");
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<AiUsageRecord | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [usageList, appList] = await Promise.all([
        usageService.list({
          organizationId: activeOrganization.id,
          applicationId: appFilter,
          provider: providerFilter,
          modelId: modelFilter,
          status: statusFilter,
          startDate: startDate || undefined,
          endDate: endDate || undefined,
          search,
        }),
        applicationService.list({ organizationId: activeOrganization.id }),
      ]);
      setRecords(usageList);
      setApplications(appList);
      setPage(1);
    } catch {
      notify("error", "Load failed", "Could not retrieve AI usage records.");
    } finally {
      setLoading(false);
    }
  }, [
    activeOrganization.id,
    appFilter,
    providerFilter,
    modelFilter,
    statusFilter,
    startDate,
    endDate,
    search,
    notify,
  ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const appNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    applications.forEach((a) => {
      map[a.id] = a.name;
    });
    return map;
  }, [applications]);

  const providers = useMemo(
    () => Array.from(new Set(records.map((r) => r.provider))),
    [records]
  );
  const models = useMemo(
    () => Array.from(new Set(records.map((r) => r.modelId))),
    [records]
  );

  const sortedRecords = useMemo(() => {
    return [...records].sort((a, b) =>
      sortDir === "DESC"
        ? b.timestamp.localeCompare(a.timestamp)
        : a.timestamp.localeCompare(b.timestamp)
    );
  }, [records, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sortedRecords.length / PAGE_SIZE));
  const pagedRecords = sortedRecords.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleExportCsv = () => {
    downloadCsv(
      `greengenai_usage_${activeOrganization.id}.csv`,
      [
        "Request ID",
        "Application",
        "Organization",
        "Provider",
        "Model",
        "Input Tokens",
        "Output Tokens",
        "Energy (Wh)",
        "Carbon (kg CO2e)",
        "Water (litres)",
        "Latency (ms)",
        "Timestamp",
        "Measurement Quality",
        "Status",
      ],
      sortedRecords.map((r) => [
        r.requestId,
        appNameMap[r.applicationId] || r.applicationId,
        activeOrganization.name,
        r.provider,
        r.modelId,
        r.inputTokens,
        r.outputTokens,
        r.energyWh,
        r.carbonKgCo2e,
        r.waterLitres ?? "Data unavailable",
        r.latencyMs,
        r.timestamp,
        r.dataQuality,
        r.status,
      ])
    );
    notify("success", "CSV exported", `${sortedRecords.length} request records downloaded.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            AI Usage Monitoring
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Inspect individual Generative AI requests, token counts, latency, and measurement provenance.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <DemoBanner />

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        <div className="relative lg:col-span-2">
          <Search className="w-4 h-4 text-slate-400 dark:text-[#A7C4B4] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Request ID..."
            className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
          />
        </div>

        <select
          aria-label="Filter by application"
          value={appFilter}
          onChange={(e) => setAppFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
        >
          <option value="ALL">All Applications</option>
          {applications.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by provider"
          value={providerFilter}
          onChange={(e) => setProviderFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
        >
          <option value="ALL">All Providers</option>
          {providers.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by model"
          value={modelFilter}
          onChange={(e) => setModelFilter(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
        >
          <option value="ALL">All Models</option>
          {models.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as RequestStatus | "ALL")}
          className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
        >
          <option value="ALL">All Statuses</option>
          <option value="SUCCESS">Success</option>
          <option value="FAILED">Failed</option>
          <option value="PENDING">Pending</option>
        </select>

        <div className="sm:col-span-2 lg:col-span-6 flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-slate-100 dark:border-[#245B43]/60 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 dark:text-[#A7C4B4]">Date window:</span>
            <input
              type="date"
              aria-label="Filter start date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-1 text-xs tabular-nums"
            />
            <span className="text-slate-400">to</span>
            <input
              type="date"
              aria-label="Filter end date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-1 text-xs tabular-nums"
            />
          </div>

          <button
            type="button"
            onClick={() => setSortDir((d) => (d === "DESC" ? "ASC" : "DESC"))}
            className="text-xs font-medium text-emerald-700 dark:text-[#A3E635] hover:underline"
          >
            Sort Timestamp: {sortDir === "DESC" ? "Newest first" : "Oldest first"}
          </button>
        </div>
      </div>

      {/* Monitoring Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#073824]/70 text-slate-600 dark:text-[#A7C4B4]">
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Request ID</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Application</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Organization</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Provider</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Model</th>
                <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Input Tokens</th>
                <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Output Tokens</th>
                <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Energy (Wh)</th>
                <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Carbon (kg CO₂e)</th>
                <th className="py-3 px-3 font-semibold text-right whitespace-nowrap">Latency (ms)</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Timestamp</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Quality</th>
                <th className="py-3 px-3 font-semibold whitespace-nowrap">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#245B43]/60">
              {loading ? (
                <tr>
                  <td colSpan={13} className="py-10 text-center text-slate-500 dark:text-[#A7C4B4]">
                    Loading usage telemetry...
                  </td>
                </tr>
              ) : pagedRecords.length === 0 ? (
                <tr>
                  <td colSpan={13} className="py-10 text-center text-slate-500 dark:text-[#A7C4B4]">
                    No usage requests match the selected filters.
                  </td>
                </tr>
              ) : (
                pagedRecords.map((rec) => (
                  <tr
                    key={rec.id}
                    onClick={() => setSelectedRecord(rec)}
                    className="cursor-pointer hover:bg-emerald-50/50 dark:hover:bg-[#073824]/60 transition-colors"
                  >
                    <td className="py-2.5 px-3 font-mono font-medium text-[#052B1C] dark:text-[#FDE047] whitespace-nowrap">
                      {rec.requestId}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">
                      {appNameMap[rec.applicationId] || rec.applicationId}
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 dark:text-[#A7C4B4] max-w-[160px] truncate">
                      {activeOrganization.name}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap">{rec.provider}</td>
                    <td className="py-2.5 px-3 font-mono whitespace-nowrap">{rec.modelId}</td>
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      {rec.inputTokens !== null ? rec.inputTokens.toLocaleString() : "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      {rec.outputTokens !== null ? rec.outputTokens.toLocaleString() : "—"}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums font-medium">
                      {rec.energyWh !== null ? rec.energyWh.toFixed(2) : "Unavailable"}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums text-emerald-700 dark:text-[#A3E635]">
                      {rec.carbonKgCo2e !== null ? rec.carbonKgCo2e.toFixed(5) : "Unavailable"}
                    </td>
                    <td className="py-2.5 px-3 text-right tabular-nums">
                      {rec.latencyMs !== null ? rec.latencyMs.toLocaleString() : "—"}
                    </td>
                    <td className="py-2.5 px-3 tabular-nums text-slate-500 dark:text-[#A7C4B4] whitespace-nowrap">
                      {formatIsoDateTime(rec.timestamp)}
                    </td>
                    <td className="py-2.5 px-3">
                      <DataQualityBadge quality={rec.dataQuality} compact />
                    </td>
                    <td className="py-2.5 px-3">
                      <StatusBadge status={rec.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-4 py-3 border-t border-slate-200 dark:border-[#245B43] flex items-center justify-between text-xs text-slate-600 dark:text-[#A7C4B4]">
          <span className="tabular-nums">
            Showing {pagedRecords.length} of {sortedRecords.length} requests (Click any row for provenance details)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="tabular-nums">
              Page {page} / {totalPages}
            </span>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="p-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Request Details Drawer */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white dark:bg-[#073824] border-l border-slate-200 dark:border-[#245B43] h-full overflow-y-auto p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-[#245B43]">
              <div>
                <div className="text-xs text-slate-500 dark:text-[#A7C4B4]">
                  Request Telemetry Drawer
                </div>
                <h2 className="text-lg font-bold font-mono mt-0.5 text-[#052B1C] dark:text-[#FDE047]">
                  {selectedRecord.requestId}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close drawer"
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-[#0B4930]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <StatusBadge status={selectedRecord.status} />
              <DataQualityBadge quality={selectedRecord.dataQuality} />
            </div>

            <dl className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                <dt className="text-slate-500 dark:text-[#A7C4B4]">Application</dt>
                <dd className="font-semibold mt-0.5">
                  {appNameMap[selectedRecord.applicationId] || selectedRecord.applicationId}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                <dt className="text-slate-500 dark:text-[#A7C4B4]">Model & Provider</dt>
                <dd className="font-mono font-semibold mt-0.5">{selectedRecord.modelId}</dd>
                <dd className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                  {selectedRecord.provider}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                <dt className="text-slate-500 dark:text-[#A7C4B4]">Input / Output Tokens</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {selectedRecord.inputTokens ?? "—"} / {selectedRecord.outputTokens ?? "—"}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                <dt className="text-slate-500 dark:text-[#A7C4B4]">Latency</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {selectedRecord.latencyMs !== null ? `${selectedRecord.latencyMs} ms` : "Unavailable"}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                <dt className="text-slate-500 dark:text-[#A7C4B4]">Energy</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {selectedRecord.energyWh !== null
                    ? `${selectedRecord.energyWh.toFixed(2)} Wh`
                    : "Data unavailable"}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                <dt className="text-slate-500 dark:text-[#A7C4B4]">Carbon CO₂e</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {selectedRecord.carbonKgCo2e !== null
                    ? `${selectedRecord.carbonKgCo2e.toFixed(5)} kg`
                    : "Data unavailable"}
                </dd>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3 col-span-2">
                <dt className="text-slate-500 dark:text-[#A7C4B4]">Water Consumption</dt>
                <dd className="font-semibold tabular-nums mt-0.5">
                  {selectedRecord.waterLitres !== null
                    ? `${selectedRecord.waterLitres.toFixed(4)} litres`
                    : "Data unavailable (Not disclosed for this workload)"}
                </dd>
              </div>
            </dl>

            <div className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] p-4 space-y-1.5 text-xs">
              <div className="font-semibold">Evidence Source & Provenance</div>
              <p className="text-slate-600 dark:text-[#D1FAE5] leading-relaxed">
                {selectedRecord.evidenceSource ||
                  "Estimated operational inference metrics derived from model telemetry."}
              </p>
              <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4] tabular-nums pt-1">
                Timestamp: {formatIsoDateTime(selectedRecord.timestamp)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
