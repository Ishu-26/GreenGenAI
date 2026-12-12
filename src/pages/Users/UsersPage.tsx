import React, { useCallback, useEffect, useState } from "react";
import { Shield, UserPlus } from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { organizationService } from "../../services/organizationService";
import { AppUser, UserRole, UserStatus } from "../../types";
import { ROLE_LABELS } from "../../utils/constants";
import { formatIsoDate } from "../../utils/formatters";
import { DemoBanner } from "../../components/common/DemoBanner";
import { StatusBadge } from "../../components/common/StatusBadge";
import { Modal } from "../../components/common/Modal";

const ROLE_DESCRIPTIONS: Record<UserRole, string> = {
  PLATFORM_ADMIN: "Manages all organizations and platform-level configuration.",
  ORG_ADMIN: "Manages their organization, team members, and registered applications.",
  SUSTAINABILITY_MANAGER:
    "Views impact, manages lifecycle records, reviews recommendations, and generates reports.",
  AI_DEVELOPER: "Manages AI applications, views usage telemetry, and compares models.",
  CUSTOMER_VIEWER: "Read-only access to permitted organization environmental summaries.",
};

export const UsersPage: React.FC = () => {
  const { activeOrganization, currentUser, notify } = useAppContext();

  const [users, setUsers] = useState<AppUser[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<UserRole>("SUSTAINABILITY_MANAGER");

  const loadUsers = useCallback(async () => {
    const list = await organizationService.listUsers(activeOrganization.id);
    setUsers(list);
  }, [activeOrganization.id]);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await organizationService.inviteUser(activeOrganization.id, {
        fullName,
        email,
        role,
      });
      notify("success", "User invited", `${fullName} (${ROLE_LABELS[role]})`);
      setModalOpen(false);
      setFullName("");
      setEmail("");
      await loadUsers();
    } catch {
      notify("error", "Invite failed", "Could not invite user.");
    }
  };

  const handleToggleStatus = async (user: AppUser) => {
    const nextStatus: UserStatus = user.status === "DISABLED" ? "ACTIVE" : "DISABLED";
    await organizationService.updateUser(user.id, { status: nextStatus });
    notify("info", "User status updated", `${user.fullName} is now ${nextStatus}`);
    await loadUsers();
  };

  const handleRoleChange = async (user: AppUser, nextRole: UserRole) => {
    await organizationService.updateUser(user.id, { role: nextRole });
    notify("info", "Role updated", `${user.fullName} → ${ROLE_LABELS[nextRole]}`);
    await loadUsers();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#052B1C] dark:text-white">
            Team & User Management
          </h1>
          <p className="text-sm text-slate-600 dark:text-[#A7C4B4] mt-1">
            Role-based access structure for{" "}
            <span className="font-medium text-[#052B1C] dark:text-[#D1FAE5]">
              {activeOrganization.name}
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#10B981] text-[#052B1C] text-xs font-semibold hover:bg-[#A3E635] transition-colors whitespace-nowrap shrink-0 self-start"
        >
          <UserPlus className="w-4 h-4" />
          <span>Invite User</span>
        </button>
      </div>

      <DemoBanner message="Frontend role views are illustrative UI demonstrations only. Authoritative RBAC enforcement and JWT validation must be performed by the Java Spring Boot backend." />

      {/* Role Matrix Reference */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
        {(Object.keys(ROLE_DESCRIPTIONS) as UserRole[]).map((r) => {
          const isCurrent = currentUser.role === r;
          return (
            <div
              key={r}
              className={`rounded-xl border p-3.5 text-xs ${
                isCurrent
                  ? "border-[#10B981] bg-emerald-50/70 dark:bg-[#073824]"
                  : "border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930]"
              }`}
            >
              <div className="flex items-center gap-1.5 font-semibold">
                <Shield className="w-3.5 h-3.5 text-[#10B981] dark:text-[#FDE047]" />
                <span>{ROLE_LABELS[r]}</span>
              </div>
              <p className="text-[11px] text-slate-500 dark:text-[#A7C4B4] mt-1 leading-relaxed">
                {ROLE_DESCRIPTIONS[r]}
              </p>
            </div>
          );
        })}
      </div>

      {/* Users Table */}
      <div className="rounded-2xl border border-slate-200 dark:border-[#245B43] bg-white dark:bg-[#0B4930] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#073824]/70 text-slate-600 dark:text-[#A7C4B4]">
                <th className="py-3 px-4 font-semibold">Full Name</th>
                <th className="py-3 px-4 font-semibold">Email</th>
                <th className="py-3 px-4 font-semibold">Role</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Added</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#245B43]/60">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50 dark:hover:bg-[#073824]/40">
                  <td className="py-3 px-4 font-semibold">{u.fullName}</td>
                  <td className="py-3 px-4 font-mono text-slate-600 dark:text-[#D1FAE5]">
                    {u.email}
                  </td>
                  <td className="py-3 px-4">
                    <select
                      aria-label={`Role for ${u.fullName}`}
                      value={u.role}
                      onChange={(e) => handleRoleChange(u, e.target.value as UserRole)}
                      className="rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2 py-1 text-xs"
                    >
                      {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                        <option key={r} value={r}>
                          {ROLE_LABELS[r]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="py-3 px-4">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="py-3 px-4 tabular-nums text-slate-500 dark:text-[#A7C4B4]">
                    {formatIsoDate(u.createdAt)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggleStatus(u)}
                      className="px-2.5 py-1 rounded-lg border border-slate-200 dark:border-[#245B43] text-xs font-medium hover:bg-slate-100 dark:hover:bg-[#073824]"
                    >
                      {u.status === "DISABLED" ? "Enable" : "Disable"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Invite Team Member"
        subtitle={activeOrganization.name}
      >
        <form onSubmit={handleInvite} className="space-y-4 text-xs">
          <div>
            <label className="block font-medium mb-1">Full Name</label>
            <input
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g., Clara Hoffmann"
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Corporate Email</label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="clara.hoffmann@demo-enterprise.example"
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            />
          </div>
          <div>
            <label className="block font-medium mb-1">Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-white dark:bg-[#052B1C] px-3 py-2"
            >
              {(Object.keys(ROLE_LABELS) as UserRole[]).map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r]}
                </option>
              ))}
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
              Send Demo Invite
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
