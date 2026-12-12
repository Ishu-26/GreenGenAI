import { UserRole } from "./user.types";

export interface AuthUser {
  id: string;
  organizationId: string | null;
  fullName: string;
  email: string;
  role: UserRole;
  title: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresInSeconds: number;
  user: AuthUser;
}
