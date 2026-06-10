import { ENV } from "@/config/env";

export const QUERY_KEYS = {
  JURISDICTIONS: "jurisdictions",
  JURISDICTION_BY_ID: "jurisdiction",
  JURISDICTION_LANGUAGES: "jurisdictionLanguages",
  USER_LANGUAGES: "userLanguages",
  LICENCE_CATEGORIES: "licenceCategories",
  CATEGORIES: "categories",
  REVISION_SESSION: "revisionSession",
  SESSION_QUESTIONS: "sessionQuestions",
  QUESTION_EXPLANATION: "questionExplanation",
  QUESTION_TIPS: "questionTips",
  MOCK_TEST_CONFIG: "mockTestConfig",
  MOCK_TEST_HISTORY: "mockTestHistory",
  MOCK_TEST_RESULTS: "mockTestResults",
  FLAGGED_QUESTIONS: "flaggedQuestions",
  TRAFFIC_SIGN_CATEGORIES: "trafficSignCategories",
  TRAFFIC_SIGNS: "trafficSigns",
} as const;

export const REVENUECAT_ENTITLEMENT_WITH_TRANSLATION = ENV.REVENUECAT_ENTITLEMENT_WITH_TRANSLATION;
export const REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION = ENV.REVENUECAT_ENTITLEMENT_WITHOUT_TRANSLATION;

export function parseCsvEnv(value?: string): string[] {
  return value
    ?.split(",")
    .map((item) => item.trim())
    .filter(Boolean) ?? [];
}

export const REVENUECAT_OFFERING_ID = ENV.REVENUECAT_OFFERING_ID;
export const REVENUECAT_PACKAGES_WITH_TRANSLATION = parseCsvEnv(ENV.REVENUECAT_PACKAGES_WITH_TRANSLATION);
export const REVENUECAT_PACKAGES_WITHOUT_TRANSLATION = parseCsvEnv(ENV.REVENUECAT_PACKAGES_WITHOUT_TRANSLATION);

// eslint-disable-next-line @typescript-eslint/no-var-requires
const appJson = require("../../app.json");
export const APP_VERSION: string = appJson?.expo?.version ?? "1.0.0";
