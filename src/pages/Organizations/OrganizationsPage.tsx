import React, { useState } from "react";
import { Building2, Check, Edit2, Plus } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { organizationService } from "../../services/organizationService";
import { Organization, OrganizationStatus } from "../../types";
import { formatIsoDate } from "../../utils/formatters";
import { DemoBanner } from "../../components/common/DemoBanner";
import { StatusBadge } from "../../components/common/StatusBadge";
import { Modal } from "../../components/common/Modal";

export const OrganizationsPage: React.FC = () => {
  const {
    organizations,
    activeOrganization,
    setActiveOrganizationId,
    refreshOrganizations,
    notify,
  } = useAppContext();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [name, setName] = useState("");
  const [industry, setIndustry] = useState("");
  const [country, setCountry] = useState("Germany");
  const [status, setStatus] = useState<OrganizationStatus>("ACTIVE");

  const openAdd = () => {
    setEditingOrg(null);
    setName("");
    setIndustry("Insurance & Risk Services");
    setCountry("Germany");
    setStatus("ACTIVE");
    setModalOpen(true);
  };

  const openEdit = (org: Organization) => {
    setEditingOrg(org);
    setName(org.name);
    setIndustry(org.industry);
    setCountry(org.country);
    setStatus(org.status);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingOrg) {
        await organizationService.updateOrganization(editingOrg.id, {
          name,
          industry,
          country,
          status,
        });
        notify("success", "Organization updated", name);
      } else {
        const created = await organizationService.createOrganization({
          name,
          industry,
          country,
          status,
        });
        notify("success", "Organization created", created.name);
      }
      setModalOpen(false);
      await refreshOrganizations();
    } catch {
      notify("error", "Save failed", "Could not save organization.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            Organization Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Multi-tenant enterprise workspace isolation. Records are strictly scoped by <code className="font-mono text-xs">organizationId</code>.
          </p>
        </div>

        <button
          type="button"
          onClick={openAdd}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add Organization</span>
        </button>
      </div>

      <DemoBanner />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {organizations.map((org) => {
          const isCurrent = org.id === activeOrganization.id;
          return (
            <div
              key={org.id}
              className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                isCurrent
                  ? "border-[#10B981] bg-emerald-50/50 dark:bg-[#073824]"
                  : "border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930]"
              }`}
            >
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-9 h-9 rounded-xl bg-[#10B981]/15 border border-[#245B43] flex items-center justify-center text-[#10B981] dark:text-[#FDE047] shrink-0">
                    <Building2 className="w-4 h-4" />
                  </div>
                  <StatusBadge status={org.status} />
                </div>

                <h2 className="text-base font-semibold">{org.name}</h2>
                <div className="text-xs text-slate-600 dark:text-[#A7C4B4]">
                  {org.industry} · {org.country}
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-[#A7C4B4]">
                  ID: {org.id} · Created {formatIsoDate(org.createdAt)}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-[#245B43]/70">
                <button
                  type="button"
                  onClick={() => openEdit(org)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#245B43] text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#052B1C]"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>

                {isCurrent ? (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-[#FDE047]">
                    <Check className="w-3.5 h-3.5" />
                    <span>Active Context</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setActiveOrganizationId(org.id)}
                    className="px-3.5 py-1.5 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635]"
                  >
                    Switch Workspace
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingOrg ? "Edit Organization" : "Add Organization"}
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Organization Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Allianz Benelux — Demo Organization"
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium mb-1">Industry</label>
              <input
                required
                value={industry}
                onChange={(e) => setIndustry(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
              />
            </div>
            <div>
              <label className="block font-medium mb-1">Country</label>
              <input
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
              />
            </div>
          </div>
          <div>
            <label className="block font-medium mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as OrganizationStatus)}
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
            </select>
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
              {editingOrg ? "Save Changes" : "Create Organization"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
