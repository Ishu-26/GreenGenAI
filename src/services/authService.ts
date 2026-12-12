import { AuthTokenResponse, AuthUser, LoginRequest } from "../types";
import { DEMO_ORGANIZATION_IDS } from "../utils/constants";
import { apiClient, isDemoModeEnabled, setStoredAccessToken } from "./apiClient";

const DEMO_USER: AuthUser = {
  id: "usr_02",
  organizationId: DEMO_ORGANIZATION_IDS.ALLIANZ_GROUP,
  fullName: "Marcus Lindqvist",
  email: "marcus.lindqvist@demo-enterprise.example",
  role: "SUSTAINABILITY_MANAGER",
  title: "Head of Sustainable AI Governance",
};

export const authService = {
  async login(payload: LoginRequest): Promise<AuthTokenResponse> {
    if (isDemoModeEnabled()) {
      const response: AuthTokenResponse = {
        accessToken: "demo-jwt-token-placeholder",
        refreshToken: "demo-refresh-token-placeholder",
        expiresInSeconds: 3600,
        user: { ...DEMO_USER, email: payload.email },
      };
      setStoredAccessToken(response.accessToken);
      return response;
    }
    const { data } = await apiClient.post<AuthTokenResponse>("/auth/login", payload);
    setStoredAccessToken(data.accessToken);
    return data;
  },

  async logout(): Promise<void> {
    if (!isDemoModeEnabled()) {
      await apiClient.post("/auth/logout");
    }
    setStoredAccessToken(null);
  },

  async refresh(refreshToken: string): Promise<AuthTokenResponse> {
    if (isDemoModeEnabled()) {
      return {
        accessToken: "demo-jwt-token-placeholder",
        refreshToken,
        expiresInSeconds: 3600,
        user: DEMO_USER,
      };
    }
    const { data } = await apiClient.post<AuthTokenResponse>("/auth/refresh", {
      refreshToken,
    });
    setStoredAccessToken(data.accessToken);
    return data;
  },

  async me(): Promise<AuthUser> {
    if (isDemoModeEnabled()) {
      return DEMO_USER;
    }
    const { data } = await apiClient.get<AuthUser>("/auth/me");
    return data;
  },
};
