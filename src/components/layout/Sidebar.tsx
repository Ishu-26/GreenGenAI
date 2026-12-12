import React from "react";
import { NavLink } from "react-router-dom";
import {
  Activity,
  BarChart3,
  Bot,
  Building2,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  GitCompare,
  Layers,
  LayoutDashboard,
  Leaf,
  Scale,
  Settings,
  Sliders,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useAppContext } from "../../context/AppContext";
import { UserRole } from "../../types";
import { ROLE_LABELS } from "../../utils/constants";

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
}

const MAIN_NAV: NavItem[] = [
  { label: "Overview", to: "/", icon: <LayoutDashboard className="w-4 h-4 shrink-0" /> },
  { label: "AI Applications", to: "/applications", icon: <Bot className="w-4 h-4 shrink-0" /> },
  { label: "Claims AI Demo", to: "/claims-assistant", icon: <Sparkles className="w-4 h-4 shrink-0" /> },
  { label: "Usage Monitoring", to: "/usage", icon: <Activity className="w-4 h-4 shrink-0" /> },
  { label: "Environmental Impact", to: "/impact", icon: <Leaf className="w-4 h-4 shrink-0" /> },
  { label: "Lifecycle Assessment", to: "/lifecycle", icon: <Layers className="w-4 h-4 shrink-0" /> },
  { label: "Model Comparison", to: "/models", icon: <Scale className="w-4 h-4 shrink-0" /> },
  { label: "Green Recommendations", to: "/recommendations", icon: <BarChart3 className="w-4 h-4 shrink-0" /> },
  { label: "AI vs Non-AI Analysis", to: "/process-comparison", icon: <GitCompare className="w-4 h-4 shrink-0" /> },
  { label: "What-If Simulator", to: "/simulator", icon: <Sliders className="w-4 h-4 shrink-0" /> },
  { label: "Reports", to: "/reports", icon: <FileText className="w-4 h-4 shrink-0" /> },
];

const ADMIN_NAV: NavItem[] = [
  { label: "Organizations", to: "/organizations", icon: <Building2 className="w-4 h-4 shrink-0" /> },
  { label: "Team & Users", to: "/users", icon: <Users className="w-4 h-4 shrink-0" /> },
  { label: "Data Sources", to: "/data-sources", icon: <Database className="w-4 h-4 shrink-0" /> },
  { label: "Settings", to: "/settings", icon: <Settings className="w-4 h-4 shrink-0" /> },
];

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    organizations,
    activeOrganization,
    setActiveOrganizationId,
    currentUser,
    setPreviewRole,
  } = useAppContext();

  const renderNavItem = (item: NavItem) => (
    <NavLink
      key={item.to}
      to={item.to}
      end={item.to === "/"}
      onClick={onCloseMobile}
      title={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        `flex items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap ${
          isActive
            ? "bg-[#10B981]/18 text-[#052B1C] dark:text-[#FDE047] border border-[#10B981]/40 dark:border-[#245B43]"
            : "text-slate-600 dark:text-[#A7C4B4] hover:text-[#052B1C] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#0B4930]/80 border border-transparent"
        } ${collapsed ? "justify-center px-2" : ""}`
      }
    >
      {item.icon}
      {!collapsed && <span className="truncate">{item.label}</span>}
    </NavLink>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white/85 dark:bg-[#0B4930]/95 backdrop-blur-sm border-r border-emerald-200/80 dark:border-[#245B43] text-[#052B1C] dark:text-white">
      {/* Brand Header */}
      <div className="flex items-center justify-between gap-2 px-4 h-16 border-b border-slate-200 dark:border-[#245B43] shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src="/logo.svg"
            alt="GreenGenAI"
            className="w-8 h-8 rounded-lg shrink-0"
          />
          {!collapsed && (
            <div className="min-w-0">
              <div className="text-sm font-bold tracking-tight truncate">
                GreenGenAI
              </div>
              <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4] truncate">
                Environmental Intelligence
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="hidden lg:inline-flex p-1.5 rounded-lg text-slate-500 dark:text-[#A7C4B4] hover:bg-slate-100 dark:hover:bg-[#0B4930] transition-colors shrink-0"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <ChevronLeft className="w-4 h-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden p-1.5 rounded-lg text-slate-500 dark:text-[#A7C4B4] hover:bg-slate-100 dark:hover:bg-[#0B4930]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Organization Selector */}
      {!collapsed && (
        <div className="px-3.5 py-3 border-b border-slate-200 dark:border-[#245B43] shrink-0">
          <label
            htmlFor="org-selector"
            className="block text-[11px] font-medium text-slate-500 dark:text-[#A7C4B4] mb-1.5"
          >
            Active Organization
          </label>
          <select
            id="org-selector"
            value={activeOrganization.id}
            onChange={(e) => setActiveOrganizationId(e.target.value)}
            className="w-full rounded-lg border border-slate-300 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2.5 py-1.5 text-xs font-medium text-[#052B1C] dark:text-white focus:outline-none focus:ring-2 focus:ring-[#10B981]"
          >
            {organizations.map((org) => (
              <option key={org.id} value={org.id}>
                {org.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-5">
        <div>
          {!collapsed && (
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400 dark:text-[#A7C4B4]/75">
              Main Navigation
            </div>
          )}
          <div className="space-y-1">{MAIN_NAV.map(renderNavItem)}</div>
        </div>

        <div>
          {!collapsed && (
            <div className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400 dark:text-[#A7C4B4]/75">
              Administration
            </div>
          )}
          <div className="space-y-1">{ADMIN_NAV.map(renderNavItem)}</div>
        </div>
      </nav>

      {/* Bottom User Profile */}
      <div className="p-3 border-t border-slate-200 dark:border-[#245B43] shrink-0">
        {collapsed ? (
          <div
            title={`${currentUser.fullName} · ${ROLE_LABELS[currentUser.role] || currentUser.role}`}
            className="w-9 h-9 mx-auto rounded-full bg-[#10B981]/20 border border-[#245B43] flex items-center justify-center text-xs font-bold text-[#052B1C] dark:text-[#FDE047]"
          >
            {currentUser.fullName
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#10B981]/20 border border-[#245B43] flex items-center justify-center text-xs font-bold text-[#052B1C] dark:text-[#FDE047] shrink-0">
                {currentUser.fullName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate">
                  {currentUser.fullName}
                </div>
                <div className="text-[11px] text-slate-500 dark:text-[#A7C4B4] truncate">
                  {ROLE_LABELS[currentUser.role] || currentUser.role}
                </div>
              </div>
            </div>
            <select
              aria-label="Preview UI Role"
              value={currentUser.role}
              onChange={(e) => setPreviewRole(e.target.value as UserRole)}
              className="w-full rounded-lg border border-slate-200 dark:border-[#245B43] bg-slate-50 dark:bg-[#052B1C] px-2 py-1 text-[11px] text-slate-600 dark:text-[#A7C4B4] focus:outline-none focus:ring-1 focus:ring-[#10B981]"
            >
              <option value="PLATFORM_ADMIN">Role Preview: Platform Admin</option>
              <option value="ORG_ADMIN">Role Preview: Org Admin</option>
              <option value="SUSTAINABILITY_MANAGER">Role Preview: Sustainability Mgr</option>
              <option value="AI_DEVELOPER">Role Preview: AI Developer</option>
              <option value="CUSTOMER_VIEWER">Role Preview: Customer Viewer</option>
            </select>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block fixed inset-y-0 left-0 z-30 transition-all duration-200 ${
          collapsed ? "w-[74px]" : "w-[264px]"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="fixed inset-0 bg-black/55"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-[272px] max-w-[85vw] h-full z-50">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
