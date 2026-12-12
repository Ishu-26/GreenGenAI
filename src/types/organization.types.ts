export type OrganizationStatus = "ACTIVE" | "INACTIVE";

export interface Organization {
  id: string;
  name: string;
  industry: string;
  country: string;
  createdAt: string;
  status: OrganizationStatus;
}
