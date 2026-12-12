export type UserRole =
  | "PLATFORM_ADMIN"
  | "ORG_ADMIN"
  | "SUSTAINABILITY_MANAGER"
  | "AI_DEVELOPER"
  | "CUSTOMER_VIEWER";

export type UserStatus = "ACTIVE" | "INVITED" | "DISABLED";

export interface AppUser {
  id: string;
  organizationId: string | null;
  fullName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
}
