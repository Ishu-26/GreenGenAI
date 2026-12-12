import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AuthUser, Organization, UserRole } from "../types";
import { isDemoModeEnabled, setDemoModeOverride } from "../services/apiClient";
import { authService } from "../services/authService";
import { organizationService } from "../services/organizationService";
import { DEMO_ORGANIZATION_IDS } from "../utils/constants";

export interface ToastItem {
  id: string;
  type: "success" | "error" | "info";
  title: string;
  message?: string;
}

export type ReportingPeriod = "7D" | "30D" | "90D" | "CUSTOM";

interface AppContextValue {
  organizations: Organization[];
  activeOrganization: Organization;
  setActiveOrganizationId: (orgId: string) => void;
  refreshOrganizations: () => Promise<void>;
  currentUser: AuthUser;
  setPreviewRole: (role: UserRole) => void;
  demoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
  theme: "dark" | "light";
  toggleTheme: () => void;
  reportingPeriod: ReportingPeriod;
  setReportingPeriod: (period: ReportingPeriod) => void;
  dateRange: { startDate: string; endDate: string };
  setDateRange: (range: { startDate: string; endDate: string }) => void;
  toasts: ToastItem[];
  notify: (type: ToastItem["type"], title: string, message?: string) => void;
  dismissToast: (id: string) => void;
}

const FALLBACK_ORG: Organization = {
  id: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
  name: "Allianz Group — Demo Organization",
  industry: "Global Insurance & Asset Management",
  country: "Germany",
  createdAt: "2026-01-12T09:00:00Z",
  status: "ACTIVE",
};

const FALLBACK_USER: AuthUser = {
  id: "usr_02",
  organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
  fullName: "Marcus Lindqvist",
  email: "marcus.lindqvist@demo-enterprise.example",
  role: "SUSTAINABILITY_MANAGER",
  title: "Head of Sustainable AI Governance",
};

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [organizations, setOrganizations] = useState<Organization[]>([FALLBACK_ORG]);
  const [activeOrgId, setActiveOrgId] = useState<string>(DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP);
  const [currentUser, setCurrentUser] = useState<AuthUser>(FALLBACK_USER);
  const [demoMode, setDemoModeState] = useState<boolean>(isDemoModeEnabled());
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    const saved = localStorage.getItem("greengenai_theme");
    return saved === "dark" ? "dark" : "light";
  });
  const [reportingPeriod, setReportingPeriodState] = useState<ReportingPeriod>("30D");
  const [dateRange, setDateRange] = useState({
    startDate: "2026-11-12",
    endDate: "2026-12-12",
  });
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("greengenai_theme", theme);
  }, [theme]);

  const notify = useCallback(
    (type: ToastItem["type"], title: string, message?: string) => {
      const id = `toast_${Math.random().toString(36).slice(2, 9)}`;
      setToasts((prev) => [...prev, { id, type, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const refreshOrganizations = useCallback(async () => {
    try {
      const list = await organizationService.listOrganizations();
      if (list.length > 0) {
        setOrganizations(list);
        if (!list.some((o) => o.id === activeOrgId)) {
          setActiveOrgId(list[0].id);
        }
      }
    } catch {
      // Keep fallback orgs when offline/API unavailable
    }
  }, [activeOrgId]);

  useEffect(() => {
    refreshOrganizations();
    authService
      .me()
      .then((u) => setCurrentUser(u))
      .catch(() => {
        // Keep demo fallback user
      });
  }, [refreshOrganizations, demoMode]);

  const setActiveOrganizationId = useCallback(
    (orgId: string) => {
      setActiveOrgId(orgId);
      const target = organizations.find((o) => o.id === orgId);
      if (target) {
        notify("info", "Organization switched", target.name);
      }
    },
    [organizations, notify]
  );

  const setDemoMode = useCallback(
    (enabled: boolean) => {
      setDemoModeOverride(enabled);
      setDemoModeState(enabled);
      notify(
        "info",
        enabled ? "Demo Mode enabled" : "Backend API mode enabled",
        enabled
          ? "Using centralized illustrative demo dataset."
          : "Requests will target configured Spring Boot API endpoint."
      );
    },
    [notify]
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  const setReportingPeriod = useCallback((period: ReportingPeriod) => {
    setReportingPeriodState(period);
    if (period === "7D") {
      setDateRange({ startDate: "2026-12-05", endDate: "2026-12-12" });
    } else if (period === "30D") {
      setDateRange({ startDate: "2026-11-12", endDate: "2026-12-12" });
    } else if (period === "90D") {
      setDateRange({ startDate: "2026-09-13", endDate: "2026-12-12" });
    }
  }, []);

  const setPreviewRole = useCallback(
    (role: UserRole) => {
      setCurrentUser((prev) => ({ ...prev, role }));
      notify("info", "Preview role updated", `Viewing interface as ${role.replace(/_/g, " ")}`);
    },
    [notify]
  );

  const activeOrganization =
    organizations.find((o) => o.id === activeOrgId) ?? organizations[0] ?? FALLBACK_ORG;

  return (
    <AppContext.Provider
      value={{
        organizations,
        activeOrganization,
        setActiveOrganizationId,
        refreshOrganizations,
        currentUser,
        setPreviewRole,
        demoMode,
        setDemoMode,
        theme,
        toggleTheme,
        reportingPeriod,
        setReportingPeriod,
        dateRange,
        setDateRange,
        toasts,
        notify,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside AppProvider");
  }
  return ctx;
}
