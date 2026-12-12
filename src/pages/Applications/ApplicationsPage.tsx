import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  ArrowRight,
  Edit2,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { applicationService } from "../../services/applicationService";
import { modelService } from "../../services/modelService";
import {
  AiApplication,
  AiApplicationMetrics,
  ApplicationCategory,
  ApplicationStatus,
  ModelBenchmark,
} from "../../types";
import { CATEGORY_LABELS, DEMO_APPLICATION_IDS } from "../../utils/constants";
import { formatInteger, formatIsoDateTime, formatMetric } from "../../utils/formatters";
import { DemoBanner } from "../../components/common/DemoBanner";
import { StatusBadge } from "../../components/common/StatusBadge";
import { Modal } from "../../components/common/Modal";
import { ConfirmDialog } from "../../components/common/ConfirmDialog";
import { EmptyState } from "../../components/common/EmptyState";

const applicationSchema = z.object({
  name: z.string().min(3, "Application name must be at least 3 characters"),
  description: z.string().min(10, "Provide a short description (min 10 characters)"),
  category: z.enum([
    "INSURANCE_CLAIMS",
    "CUSTOMER_SUPPORT",
    "DOCUMENT_PROCESSING",
    "RISK_ANALYSIS",
    "INTERNAL_PRODUCTIVITY",
    "OTHER",
  ]),
  provider: z.string().min(2, "Provider is required"),
  modelId: z.string().min(2, "Model selection is required"),
  status: z.enum(["ACTIVE", "INACTIVE", "MONITORING", "ERROR"]),
});

type ApplicationFormValues = z.infer<typeof applicationSchema>;

export const ApplicationsPage: React.FC = () => {
  const { activeOrganization, notify } = useAppContext();

  const [applications, setApplications] = useState<AiApplication[]>([]);
  const [metricsMap, setMetricsMap] = useState<Record<string, AiApplicationMetrics>>({});
  const [models, setModels] = useState<ModelBenchmark[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingApp, setEditingApp] = useState<AiApplication | null>(null);
  const [deletingApp, setDeletingApp] = useState<AiApplication | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "INSURANCE_CLAIMS",
      provider: "Google Cloud Vertex AI",
      modelId: "gemini-flash-demo",
      status: "ACTIVE",
    },
  });

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const [apps, metrics, modelList] = await Promise.all([
        applicationService.list({ organizationId: activeOrganization.id }),
        applicationService.getMetricsMap(activeOrganization.id),
        modelService.listModels(),
      ]);
      setApplications(apps);
      setMetricsMap(metrics);
      setModels(modelList);
    } catch {
      notify("error", "Error loading applications", "Please try again.");
    } finally {
      setLoading(false);
    }
  }, [activeOrganization.id, notify]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const openAddModal = () => {
    setEditingApp(null);
    reset({
      name: "",
      description: "",
      category: "INSURANCE_CLAIMS",
      provider: "Google Cloud Vertex AI",
      modelId: models[0]?.modelId || "gemini-flash-demo",
      status: "ACTIVE",
    });
    setModalOpen(true);
  };

  const openEditModal = (app: AiApplication) => {
    setEditingApp(app);
    reset({
      name: app.name,
      description: app.description,
      category: app.category,
      provider: app.provider,
      modelId: app.modelId,
      status: app.status,
    });
    setModalOpen(true);
  };

  const onSubmit = async (values: ApplicationFormValues) => {
    try {
      if (editingApp) {
        await applicationService.update(editingApp.id, values);
        notify("success", "Application updated", values.name);
      } else {
        await applicationService.create({
          organizationId: activeOrganization.id,
          ...values,
        });
        notify("success", "Application registered", values.name);
      }
      setModalOpen(false);
      await loadApplications();
    } catch {
      notify("error", "Save failed", "Could not persist application changes.");
    }
  };

  const handleDelete = async () => {
    if (!deletingApp) return;
    try {
      await applicationService.remove(deletingApp.id);
      notify("success", "Application removed", deletingApp.name);
      await loadApplications();
    } catch {
      notify("error", "Delete failed", "Could not remove application.");
    }
  };

  const filtered = applications.filter((app) => {
    if (categoryFilter !== "ALL" && app.category !== categoryFilter) return false;
    if (statusFilter !== "ALL" && app.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        app.name.toLowerCase().includes(q) ||
        app.description.toLowerCase().includes(q) ||
        app.modelId.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            AI Applications
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Register, monitor, and assess Generative AI systems operating under{" "}
            <span className="font-medium text-[#052B1C] dark:text-[#D1FAE5]">
              {activeOrganization.name}
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Add Application</span>
        </button>
      </div>

      <DemoBanner />

      {/* Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-[#A7C4B4] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search applications by name, description, or model..."
            className="w-full rounded-xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824] pl-9 pr-3 py-2 text-xs text-[#052B1C] dark:text-white placeholder:text-slate-400 dark:placeholder:text-[#A7C4B4]/70 focus:outline-none focus:ring-2 focus:ring-[#10B981]"
          />
        </div>

        <select
          aria-label="Filter by category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824] px-3 py-2 text-xs text-[#052B1C] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#10B981]"
        >
          <option value="ALL">All Categories</option>
          {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#073824] px-3 py-2 text-xs text-[#052B1C] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#10B981]"
        >
          <option value="ALL">All Statuses</option>
          <option value="ACTIVE">Active</option>
          <option value="MONITORING">Monitoring</option>
          <option value="INACTIVE">Inactive</option>
          <option value="ERROR">Error</option>
        </select>
      </div>

      {/* Applications Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-64 rounded-2xl bg-slate-200/60 dark:bg-[#0B4930]/60 animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No matching AI applications"
          description="Adjust your search filters or register a new Generative AI application for environmental monitoring."
          actionLabel="Add Application"
          onAction={openAddModal}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((app) => {
            const metrics = metricsMap[app.id];
            const modelObj = models.find((m) => m.modelId === app.modelId);

            return (
              <div
                key={app.id}
                className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] p-5 flex flex-col justify-between gap-4 transition-colors hover:border-[#10B981]/70"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-[11px] font-medium text-slate-500 dark:text-[#A7C4B4]">
                        {CATEGORY_LABELS[app.category] || app.category} · {app.provider}
                      </div>
                      <h2 className="text-base font-semibold text-[#052B1C] dark:text-white mt-0.5 truncate">
                        {app.name}
                      </h2>
                    </div>
                    <StatusBadge status={app.status} />
                  </div>

                  <p className="text-xs text-slate-600 dark:text-[#D1FAE5]/90 leading-relaxed line-clamp-2">
                    {app.description}
                  </p>

                  <div className="text-xs text-slate-600 dark:text-[#A7C4B4]">
                    Model:{" "}
                    <span className="font-mono font-medium text-[#052B1C] dark:text-[#FDE047]">
                      {modelObj?.modelName || app.modelId}
                    </span>
                  </div>
                </div>

                {/* Metrics Strip */}
                <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-[#245B43]/70 text-xs">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                      Requests
                    </div>
                    <div className="font-semibold tabular-nums text-[#052B1C] dark:text-white">
                      {formatInteger(metrics?.requestCount ?? 0)}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                      Energy
                    </div>
                    <div className="font-semibold tabular-nums text-[#052B1C] dark:text-white">
                      {formatMetric(metrics?.totalEnergyKwh ?? 0, 1, "kWh")}
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4]">
                      Carbon
                    </div>
                    <div className="font-semibold tabular-nums text-emerald-700 dark:text-[#A3E635]">
                      {formatMetric(metrics?.totalCarbonKgCo2e ?? 0, 1, "kg")}
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-[#245B43]/70">
                  <span className="text-[11px] text-slate-500 dark:text-[#A7C4B4] tabular-nums truncate">
                    {formatIsoDateTime(metrics?.lastActivityAt || app.updatedAt)}
                  </span>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {app.id === DEMO_APPLICATION_IDS.CLAIMS_ASSISTANT && (
                      <Link
                        to="/claims-assistant"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FDE047] text-[#052B1C] text-[11px] font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>Launch</span>
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => openEditModal(app)}
                      aria-label={`Edit ${app.name}`}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] text-slate-600 dark:text-[#D1FAE5] hover:bg-slate-100 dark:hover:bg-[#073824] transition-colors"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingApp(app)}
                      aria-label={`Delete ${app.name}`}
                      className="p-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] text-slate-600 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>

                    <Link
                      to={`/applications/${app.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] text-[11px] font-medium text-[#052B1C] dark:text-white hover:bg-slate-100 dark:hover:bg-[#073824] transition-colors whitespace-nowrap"
                    >
                      <span>Details</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingApp ? "Edit AI Application" : "Register AI Application"}
        subtitle={`Organization: ${activeOrganization.name}`}
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium mb-1">Application Name</label>
            <input
              {...register("name")}
              placeholder="e.g., Commercial Underwriting Assistant"
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
            />
            {errors.name && (
              <p className="text-[11px] text-red-500 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-medium mb-1">Description</label>
            <textarea
              {...register("description")}
              rows={3}
              placeholder="Describe the Generative AI workflow and functional scope..."
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
            />
            {errors.description && (
              <p className="text-[11px] text-red-500 mt-1">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">Category</label>
              <select
                {...register("category")}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
              >
                {(Object.keys(CATEGORY_LABELS) as ApplicationCategory[]).map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_LABELS[c]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Status</label>
              <select
                {...register("status")}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
              >
                {(["ACTIVE", "MONITORING", "INACTIVE", "ERROR"] as ApplicationStatus[]).map(
                  (s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  )
                )}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium mb-1">AI Provider</label>
              <input
                {...register("provider")}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1">Primary Model</label>
              <select
                {...register("modelId")}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#10B981]"
              >
                {models.map((m) => (
                  <option key={m.modelId} value={m.modelId}>
                    {m.modelName}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-[#245B43]">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-[#245B43] text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#073824] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors disabled:opacity-60"
            >
              {editingApp ? "Save Changes" : "Register Application"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deletingApp)}
        onClose={() => setDeletingApp(null)}
        onConfirm={handleDelete}
        title="Remove AI Application"
        description={`Remove "${deletingApp?.name}" from active monitoring in Demo Mode? Existing historical usage logs remain available for audit traceability.`}
        confirmLabel="Remove Application"
      />
    </div>
  );
};
