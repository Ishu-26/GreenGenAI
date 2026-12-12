import React, { useCallback, useEffect, useState } from "react";
import { Download, Eye, FileSpreadsheet, Plus } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { applicationService } from "../../services/applicationService";
import { reportService } from "../../services/reportService";
import { AiApplication, EnvironmentalReport, ReportType } from "../../types";
import { formatInteger, formatIsoDateTime, formatMetric } from "../../utils/formatters";
import { DemoBanner } from "../../components/common/DemoBanner";
import { StatusBadge } from "../../components/common/StatusBadge";
import { Modal } from "../../components/common/Modal";

const REPORT_TYPE_LABELS: Record<ReportType, string> = {
  MONTHLY_ENVIRONMENTAL: "Monthly Environmental Report",
  APPLICATION_FOOTPRINT: "AI Application Footprint Report",
  LIFECYCLE_ASSESSMENT: "Lifecycle Assessment Report",
  MODEL_COMPARISON: "Model Comparison Report",
  GREEN_OPTIMIZATION: "Green Optimization Report",
  ORGANIZATION_SUMMARY: "Organization Sustainability Summary",
};

export const ReportsPage: React.FC = () => {
  const { activeOrganization, notify } = useAppContext();

  const [reports, setReports] = useState<EnvironmentalReport[]>([]);
  const [applications, setApplications] = useState<AiApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState<EnvironmentalReport | null>(null);

  const [reportName, setReportName] = useState("Q4 Sustainability Summary — Demo Report");
  const [reportType, setReportType] = useState<ReportType>("MONTHLY_ENVIRONMENTAL");
  const [applicationId, setApplicationId] = useState<string>("ALL");
  const [periodStart, setPeriodStart] = useState("2026-11-12");
  const [periodEnd, setPeriodEnd] = useState("2026-12-12");

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [reps, apps] = await Promise.all([
        reportService.list({ organizationId: activeOrganization.id }),
        applicationService.list({ organizationId: activeOrganization.id }),
      ]);
      setReports(reps);
      setApplications(apps);
    } finally {
      setLoading(false);
    }
  }, [activeOrganization.id]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await reportService.generate({
        organizationId: activeOrganization.id,
        reportName,
        reportType,
        applicationId: applicationId === "ALL" ? undefined : applicationId,
        reportingPeriodStart: periodStart,
        reportingPeriodEnd: periodEnd,
      });
      notify("success", "Report generated", created.reportName);
      setGenerateModalOpen(false);
      await loadData();
      setPreviewReport(created);
    } catch {
      notify("error", "Generation failed", "Could not generate report.");
    }
  };

  const handleDownloadPdf = async (rep: EnvironmentalReport) => {
    await reportService.downloadPdf(rep, activeOrganization.name);
    notify("success", "PDF downloaded", rep.reportName);
  };

  const handleExportCsv = (rep: EnvironmentalReport) => {
    reportService.exportCsv(rep, activeOrganization.name);
    notify("success", "CSV exported", rep.reportName);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            Environmental Impact Reports
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Generate, preview, and export auditable sustainability reports for{" "}
            <span className="font-medium text-[#052B1C] dark:text-[#D1FAE5]">
              {activeOrganization.name}
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => setGenerateModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Generate Report</span>
        </button>
      </div>

      <DemoBanner message="In Demo Mode, PDF and CSV downloads are generated directly in-browser from the active organization's demo dataset." />

      <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#073824]/70 text-slate-600 dark:text-[#A7C4B4]">
                <th className="py-3 px-4 font-semibold">Report Name</th>
                <th className="py-3 px-4 font-semibold">Type</th>
                <th className="py-3 px-4 font-semibold">Reporting Period</th>
                <th className="py-3 px-4 font-semibold">Generated By</th>
                <th className="py-3 px-4 font-semibold">Generated At</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#245B43]/60">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-slate-500">
                    Loading reports...
                  </td>
                </tr>
              ) : (
                reports.map((rep) => (
                  <tr key={rep.id} className="hover:bg-slate-50 dark:hover:bg-[#073824]/40">
                    <td className="py-3 px-4 font-semibold">{rep.reportName}</td>
                    <td className="py-3 px-4 text-slate-600 dark:text-[#D1FAE5]">
                      {REPORT_TYPE_LABELS[rep.reportType as ReportType] || rep.reportType}
                    </td>
                    <td className="py-3 px-4 tabular-nums">
                      {rep.reportingPeriodStart} – {rep.reportingPeriodEnd}
                    </td>
                    <td className="py-3 px-4">{rep.generatedBy}</td>
                    <td className="py-3 px-4 tabular-nums text-slate-500 dark:text-[#A7C4B4]">
                      {formatIsoDateTime(rep.generatedAt)}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge status={rep.status} />
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewReport(rep)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] hover:bg-slate-100 dark:hover:bg-[#073824] transition-colors whitespace-nowrap"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownloadPdf(rep)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#10B981] text-[#052B1C] font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Download PDF</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExportCsv(rep)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] hover:bg-slate-100 dark:hover:bg-[#073824] transition-colors whitespace-nowrap"
                        >
                          <FileSpreadsheet className="w-3.5 h-3.5" />
                          <span>CSV</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Generate Report Modal */}
      <Modal
        open={generateModalOpen}
        onClose={() => setGenerateModalOpen(false)}
        title="Generate Environmental Impact Report"
        subtitle={activeOrganization.name}
      >
        <form onSubmit={handleGenerate} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Report Name</label>
            <input
              required
              value={reportName}
              onChange={(e) => setReportName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Report Type</label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value as ReportType)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
              >
                {Object.entries(REPORT_TYPE_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-medium mb-1">Application Scope</label>
              <select
                value={applicationId}
                onChange={(e) => setApplicationId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
              >
                <option value="ALL">All Organization Applications</option>
                {applications.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Period Start</label>
              <input
                type="date"
                value={periodStart}
                onChange={(e) => setPeriodStart(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Period End</label>
              <input
                type="date"
                value={periodEnd}
                onChange={(e) => setPeriodEnd(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 tabular-nums"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setGenerateModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#245B43] font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] font-semibold hover:bg-[#A3E635]"
            >
              Generate Report
            </button>
          </div>
        </form>
      </Modal>

      {/* Report Preview Modal */}
      <Modal
        open={Boolean(previewReport)}
        onClose={() => setPreviewReport(null)}
        title={previewReport?.reportName || "Report Preview"}
        subtitle={
          previewReport
            ? `${activeOrganization.name} · ${previewReport.reportingPeriodStart} to ${previewReport.reportingPeriodEnd}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {previewReport && (
          <div className="space-y-4 text-xs">
            <div className="rounded-xl border border-[#245B43] bg-[#073824] text-white p-4 space-y-1">
              <div className="text-[11px] text-[#FDE047] font-semibold">
                GREENGENAI SUSTAINABILITY REPORT PREVIEW (DEMO DATA)
              </div>
              <div className="text-base font-bold">{previewReport.reportName}</div>
              <div className="text-[#A7C4B4]">
                Generated by {previewReport.generatedBy} on{" "}
                {formatIsoDateTime(previewReport.generatedAt)}
              </div>
            </div>

            {previewReport.summaryHighlights && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                  <div className="text-slate-500 dark:text-[#A7C4B4]">Total Energy</div>
                  <div className="text-lg font-bold tabular-nums mt-0.5">
                    {formatMetric(previewReport.summaryHighlights.totalEnergyKwh, 1, "kWh")}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                  <div className="text-slate-500 dark:text-[#A7C4B4]">Total Carbon</div>
                  <div className="text-lg font-bold tabular-nums text-emerald-700 dark:text-[#A3E635] mt-0.5">
                    {formatMetric(previewReport.summaryHighlights.totalCarbonKgCo2e, 1, "kg")}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                  <div className="text-slate-500 dark:text-[#A7C4B4]">Water</div>
                  <div className="text-lg font-bold tabular-nums mt-0.5">
                    {previewReport.summaryHighlights.totalWaterLitres !== null
                      ? `${formatInteger(previewReport.summaryHighlights.totalWaterLitres)} L`
                      : "Unavailable"}
                  </div>
                </div>
                <div className="rounded-xl border border-slate-200 dark:border-[#245B43] p-3">
                  <div className="text-slate-500 dark:text-[#A7C4B4]">LCA Coverage</div>
                  <div className="text-lg font-bold tabular-nums mt-0.5">
                    {previewReport.summaryHighlights.lifecycleCompletenessPercent}%
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-[#245B43]">
              <button
                type="button"
                onClick={() => handleExportCsv(previewReport)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#245B43] font-medium"
              >
                <FileSpreadsheet className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
              <button
                type="button"
                onClick={() => handleDownloadPdf(previewReport)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] font-semibold hover:bg-[#A3E635]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
