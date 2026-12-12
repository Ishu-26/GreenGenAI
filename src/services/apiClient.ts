import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

export const ENV_DEMO_MODE =
  (import.meta.env.VITE_DEMO_MODE ?? "true") !== "false";

const TOKEN_STORAGE_KEY = "greengenai_access_token";
const DEMO_MODE_OVERRIDE_KEY = "greengenai_demo_mode_override";

export function isDemoModeEnabled(): boolean {
  const override = localStorage.getItem(DEMO_MODE_OVERRIDE_KEY);
  if (override === "true") return true;
  if (override === "false") return false;
  return ENV_DEMO_MODE;
}

export function setDemoModeOverride(enabled: boolean): void {
  localStorage.setItem(DEMO_MODE_OVERRIDE_KEY, String(enabled));
}

export function getStoredAccessToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function setStoredAccessToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

export interface NormalizedApiError {
  status: number;
  message: string;
  code: string;
}

export function normalizeApiError(error: unknown): NormalizedApiError {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<{ message?: string; code?: string }>;
    const status = axiosErr.response?.status ?? 0;

    if (status === 401) {
      return {
        status,
        code: "UNAUTHORIZED",
        message: "Authentication required or session expired. Please sign in again.",
      };
    }
    if (status === 403) {
      return {
        status,
        code: "FORBIDDEN",
        message: "You do not have permission to perform this action in the selected organization.",
      };
    }
    if (status === 404) {
      return {
        status,
        code: "NOT_FOUND",
        message: "The requested resource could not be found.",
      };
    }
    if (status >= 500) {
      return {
        status,
        code: "SERVER_ERROR",
        message: "The GreenGenAI backend service encountered an internal error. Please try again shortly.",
      };
    }
    if (axiosErr.code === "ECONNABORTED") {
      return {
        status: 408,
        code: "TIMEOUT",
        message: "Request timed out while contacting the backend API.",
      };
    }
    return {
      status,
      code: axiosErr.response?.data?.code || "NETWORK_ERROR",
      message:
        axiosErr.response?.data?.message ||
        "Unable to reach the GreenGenAI backend API. Check your connection or enable Demo Mode.",
    };
  }

  return {
    status: 0,
    code: "UNKNOWN_ERROR",
    message: "An unexpected client error occurred.",
  };
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = getStoredAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const normalized = normalizeApiError(error);
    if (normalized.status === 401) {
      setStoredAccessToken(null);
    }
    return Promise.reject(normalized);
  }
);
