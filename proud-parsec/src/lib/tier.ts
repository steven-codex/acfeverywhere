import { getServerEnv } from "./env";
import type { SubscriptionStatus } from "./types";

export function assertProjectLimit(subscription: SubscriptionStatus, projectCount: number) {
  const env = getServerEnv();
  if (subscription === "pro") {
    return;
  }
  if (projectCount >= env.FREE_PROJECT_LIMIT) {
    throw new Error(
      `Free tier reached max projects (${env.FREE_PROJECT_LIMIT}). Upgrade to Pro to add more projects.`,
    );
  }
}

export function assertFieldLimit(subscription: SubscriptionStatus, fieldCount: number) {
  const env = getServerEnv();
  if (subscription === "pro") {
    return;
  }
  if (fieldCount >= env.FREE_FIELD_LIMIT) {
    throw new Error(
      `Free tier reached max fields (${env.FREE_FIELD_LIMIT}). Upgrade to Pro to add more fields.`,
    );
  }
}
