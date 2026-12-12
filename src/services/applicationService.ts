import {
  AiApplication,
  AiApplicationMetrics,
  ApplicationCategory,
  ApplicationStatus,
  QueryParams,
} from "../types";
import { demoStore } from "../mocks/demoStore";
import { apiClient, isDemoModeEnabled } from "./apiClient";

export interface CreateApplicationPayload {
  organizationId: string;
  name: string;
  description: string;
  category: ApplicationCategory;
  provider: string;
  modelId: string;
  status: ApplicationStatus;
}

export const applicationService = {
  async list(params: QueryParams): Promise<AiApplication[]> {
    if (isDemoModeEnabled()) {
      return demoStore.applications.filter(
        (app) => !params.organizationId || app.organizationId === params.organizationId
      );
    }
    const { data } = await apiClient.get<AiApplication[]>("/applications", { params });
    return data;
  },

  async getById(applicationId: string): Promise<AiApplication> {
    if (isDemoModeEnabled()) {
      const found = demoStore.applications.find((a) => a.id === applicationId);
      if (!found) {
        throw { status: 404, code: "NOT_FOUND", message: "Application not found" };
      }
      return found;
    }
    const { data } = await apiClient.get<AiApplication>(
      `/applications/${applicationId}`
    );
    return data;
  },

  async getMetricsMap(organizationId: string): Promise<Record<string, AiApplicationMetrics>> {
    if (isDemoModeEnabled()) {
      const apps = demoStore.applications.filter(
        (a) => a.organizationId === organizationId
      );
      const map: Record<string, AiApplicationMetrics> = {};
      apps.forEach((app) => {
        map[app.id] = demoStore.applicationMetrics[app.id] ?? {
          applicationId: app.id,
          requestCount: 0,
          totalEnergyKwh: 0,
          totalCarbonKgCo2e: 0,
          totalWaterLitres: null,
          lastActivityAt: app.updatedAt,
        };
      });
      return map;
    }
    const { data } = await apiClient.get<Record<string, AiApplicationMetrics>>(
      "/impact/application-breakdown",
      { params: { organizationId } }
    );
    return data;
  },

  async create(payload: CreateApplicationPayload): Promise<AiApplication> {
    if (isDemoModeEnabled()) {
      const now = new Date().toISOString();
      const newApp: AiApplication = {
        id: `app_demo_${Math.random().toString(36).slice(2, 8)}`,
        organizationId: payload.organizationId,
        name: payload.name,
        description: payload.description,
        category: payload.category,
        provider: payload.provider,
        modelId: payload.modelId,
        status: payload.status,
        createdAt: now,
        updatedAt: now,
      };
      demoStore.applications.unshift(newApp);
      demoStore.applicationMetrics[newApp.id] = {
        applicationId: newApp.id,
        requestCount: 0,
        totalEnergyKwh: 0,
        totalCarbonKgCo2e: 0,
        totalWaterLitres: null,
        lastActivityAt: now,
      };
      return newApp;
    }
    const { data } = await apiClient.post<AiApplication>("/applications", payload);
    return data;
  },

  async update(
    applicationId: string,
    payload: Partial<CreateApplicationPayload>
  ): Promise<AiApplication> {
    if (isDemoModeEnabled()) {
      const idx = demoStore.applications.findIndex((a) => a.id === applicationId);
      if (idx === -1) {
        throw { status: 404, code: "NOT_FOUND", message: "Application not found" };
      }
      const updated: AiApplication = {
        ...demoStore.applications[idx],
        ...payload,
        updatedAt: new Date().toISOString(),
      };
      demoStore.applications[idx] = updated;
      return updated;
    }
    const { data } = await apiClient.put<AiApplication>(
      `/applications/${applicationId}`,
      payload
    );
    return data;
  },

  async remove(applicationId: string): Promise<void> {
    if (isDemoModeEnabled()) {
      demoStore.applications = demoStore.applications.filter(
        (a) => a.id !== applicationId
      );
      return;
    }
    await apiClient.delete(`/applications/${applicationId}`);
  },
};
