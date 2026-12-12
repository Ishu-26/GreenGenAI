import {
  AiApplication,
  AiApplicationMetrics,
  AiUsageRecord,
  AppUser,
  EnvironmentalDataSource,
  EnvironmentalReport,
  GreenRecommendation,
  LifecycleRecord,
  Organization,
  OrganizationSettings,
  ProcessComparison,
  RecentActivityItem,
} from "../types";
import { MOCK_APPLICATION_METRICS, MOCK_APPLICATIONS } from "./mockApplications";
import {
  MOCK_CARBON_IMPACT,
  MOCK_CARBON_TRENDS,
  MOCK_ENERGY_IMPACT,
  MOCK_ENERGY_TRENDS,
  MOCK_GREEN_EFFICIENCY,
  MOCK_IMPACT_SUMMARIES,
  MOCK_LIFECYCLE_BREAKDOWN,
  MOCK_RECENT_ACTIVITIES,
  MOCK_WATER_IMPACT,
  MOCK_WATER_TRENDS,
} from "./mockImpact";
import { MOCK_LIFECYCLE_RECORDS } from "./mockLifecycle";
import { MOCK_MODELS } from "./mockModels";
import {
  MOCK_DATA_SOURCES,
  MOCK_ORG_SETTINGS,
  MOCK_ORGANIZATIONS,
  MOCK_USERS,
} from "./mockOrganizations";
import { MOCK_RECOMMENDATIONS } from "./mockRecommendations";
import { MOCK_PROCESS_COMPARISONS, MOCK_REPORTS } from "./mockReports";
import { MOCK_USAGE_RECORDS } from "./mockUsage";

/**
 * Stateful in-memory Demo Store so mutations (adding apps, running the Claims AI demo,
 * updating recommendations, generating reports, switching orgs) persist seamlessly across routes.
 */
class DemoStore {
  organizations: Organization[] = structuredClone(MOCK_ORGANIZATIONS);
  users: AppUser[] = structuredClone(MOCK_USERS);
  dataSources: EnvironmentalDataSource[] = structuredClone(MOCK_DATA_SOURCES);
  settingsByOrg: Record<string, OrganizationSettings> = structuredClone(MOCK_ORG_SETTINGS);
  applications: AiApplication[] = structuredClone(MOCK_APPLICATIONS);
  applicationMetrics: Record<string, AiApplicationMetrics> = structuredClone(MOCK_APPLICATION_METRICS);
  usageRecords: AiUsageRecord[] = structuredClone(MOCK_USAGE_RECORDS);
  lifecycleRecords: LifecycleRecord[] = structuredClone(MOCK_LIFECYCLE_RECORDS);
  recommendations: GreenRecommendation[] = structuredClone(MOCK_RECOMMENDATIONS);
  reports: EnvironmentalReport[] = structuredClone(MOCK_REPORTS);
  processComparisons: ProcessComparison[] = structuredClone(MOCK_PROCESS_COMPARISONS);
  recentActivities: RecentActivityItem[] = structuredClone(MOCK_RECENT_ACTIVITIES);
  models = structuredClone(MOCK_MODELS);

  impactSummaries = structuredClone(MOCK_IMPACT_SUMMARIES);
  greenEfficiency = structuredClone(MOCK_GREEN_EFFICIENCY);
  energyTrends = structuredClone(MOCK_ENERGY_TRENDS);
  carbonTrends = structuredClone(MOCK_CARBON_TRENDS);
  waterTrends = structuredClone(MOCK_WATER_TRENDS);
  lifecycleBreakdown = structuredClone(MOCK_LIFECYCLE_BREAKDOWN);
  energyImpact = structuredClone(MOCK_ENERGY_IMPACT);
  carbonImpact = structuredClone(MOCK_CARBON_IMPACT);
  waterImpact = structuredClone(MOCK_WATER_IMPACT);
}

export const demoStore = new DemoStore();
