export type SubscriptionStatus = "free" | "pro";
export type UserRole = "developer" | "client";

export type AppUser = {
  id: string;
  email: string;
  role: UserRole;
  subscriptionStatus: SubscriptionStatus;
  createdAt: string;
};

export type Project = {
  id: string;
  userId: string;
  name: string;
  apiKey: string;
  createdAt: string;
};

export type Field = {
  id: string;
  projectId: string;
  key: string;
  value: string;
  createdAt: string;
};
