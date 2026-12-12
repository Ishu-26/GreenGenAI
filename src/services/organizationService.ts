import {
  AppUser,
  EnvironmentalDataSource,
  Organization,
  OrganizationSettings,
  UserRole,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export const organizationService = {
  async listOrganizations(): Promise<Organization[]> {
    if (isDemoModeEnabled()) {
      return demoStore.organizations;
    }
    const { data } = await apiClient.get<Organization[]>("/organizations");
    return data;
  },

  async getOrganization(organizationId: string): Promise<Organization> {
    if (isDemoModeEnabled()) {
      const found = demoStore.organizations.find((o) => o.id === organizationId);
      if (!found) {
        throw { status: 404, code: "NOT_FOUND", message: "Organization not found" };
      }
      return found;
    }
    const { data } = await apiClient.get<Organization>(
      `/organizations/${organizationId}`
    );
    return data;
  },

  async createOrganization(
    payload: Omit<Organization, "id" | "createdAt">
  ): Promise<Organization> {
    if (isDemoModeEnabled()) {
      const created: Organization = {
        ...payload,
        id: `org_demo_${Math.random().toString(36).slice(2, 8)}`,
        createdAt: new Date().toISOString(),
      };
      demoStore.organizations.push(created);
      demoStore.settingsByOrg[created.id] = {
        ...demoStore.settingsByOrg["org_allianz_demo"],
        organizationId: created.id,
      };
      demoStore.impactSummaries[created.id] = {
        totalEnergyKwh: 0,
        totalCarbonKgCo2e: 0,
        totalWaterLitres: null,
        totalAiRequests: 0,
        averageEnergyWhPerRequest: 0,
        lifecycleCompletenessPercent: 0,
        previousPeriodCarbonKgCo2e: 0,
        carbonChangePercent: 0,
      };
      demoStore.greenEfficiency[created.id] = {
        efficiencyScore: 0,
        renewableEnergySharePercent: 50,
        carbonAvoidedKgCo2e: 0,
        workloadStatus: "MODERATE",
      };
      return created;
    }
    const { data } = await apiClient.post<Organization>("/organizations", payload);
    return data;
  },

  async updateOrganization(
    organizationId: string,
    payload: Partial<Organization>
  ): Promise<Organization> {
    if (isDemoModeEnabled()) {
      const idx = demoStore.organizations.findIndex((o) => o.id === organizationId);
      if (idx === -1) {
        throw { status: 404, code: "NOT_FOUND", message: "Organization not found" };
      }
      demoStore.organizations[idx] = {
        ...demoStore.organizations[idx],
        ...payload,
      };
      return demoStore.organizations[idx];
    }
    const { data } = await apiClient.put<Organization>(
      `/organizations/${organizationId}`,
      payload
    );
    return data;
  },

  async listUsers(organizationId: string): Promise<AppUser[]> {
    if (isDemoModeEnabled()) {
      return demoStore.users.filter(
        (u) => u.organizationId === organizationId || u.role === "PLATFORM_ADMIN"
      );
    }
    const { data } = await apiClient.get<AppUser[]>(
      `/organizations/${organizationId}/users`
    );
    return data;
  },

  async inviteUser(
    organizationId: string,
    payload: { fullName: string; email: string; role: UserRole }
  ): Promise<AppUser> {
    if (isDemoModeEnabled()) {
      const created: AppUser = {
        id: `usr_${Math.random().toString(36).slice(2, 8)}`,
        organizationId,
        fullName: payload.fullName,
        email: payload.email,
        role: payload.role,
        status: "INVITED",
        createdAt: new Date().toISOString(),
      };
      demoStore.users.unshift(created);
      return created;
    }
    const { data } = await apiClient.post<AppUser>(
      `/organizations/${organizationId}/users`,
      payload
    );
    return data;
  },

  async updateUser(userId: string, payload: Partial<AppUser>): Promise<AppUser> {
    if (isDemoModeEnabled()) {
      const idx = demoStore.users.findIndex((u) => u.id === userId);
      if (idx === -1) {
        throw { status: 404, code: "NOT_FOUND", message: "User not found" };
      }
      demoStore.users[idx] = { ...demoStore.users[idx], ...payload };
      return demoStore.users[idx];
    }
    const { data } = await apiClient.put<AppUser>(`/users/${userId}`, payload);
    return data;
  },

  async listDataSources(): Promise<EnvironmentalDataSource[]> {
    if (isDemoModeEnabled()) {
      return demoStore.dataSources;
    }
    const { data } = await apiClient.get<EnvironmentalDataSource[]>("/data-sources");
    return data;
  },

  async configureDataSource(
    sourceId: string,
    config: { status: EnvironmentalDataSource["status"]; region?: string }
  ): Promise<EnvironmentalDataSource> {
    if (isDemoModeEnabled()) {
      const idx = demoStore.dataSources.findIndex((s) => s.id === sourceId);
      if (idx === -1) {
        throw { status: 404, code: "NOT_FOUND", message: "Data source not found" };
      }
      demoStore.dataSources[idx] = {
        ...demoStore.dataSources[idx],
        status: config.status,
        lastSyncAt:
          config.status === "CONNECTED" ? new Date().toISOString() : demoStore.dataSources[idx].lastSyncAt,
      };
      return demoStore.dataSources[idx];
    }
    const { data } = await apiClient.post<EnvironmentalDataSource>(
      `/data-sources/${sourceId}/configure`,
      config
    );
    return data;
  },

  getSettings(organizationId: string): OrganizationSettings {
    return (
      demoStore.settingsByOrg[organizationId] ??
      demoStore.settingsByOrg["org_allianz_demo"]
    );
  },

  saveSettings(settings: OrganizationSettings): OrganizationSettings {
    demoStore.settingsByOrg[settings.organizationId] = settings;
    return settings;
  },
};
