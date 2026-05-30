import { randomUUID } from "node:crypto";
import type { AppUser, Field, Project, SubscriptionStatus } from "./types";

type BillingEventRecord = {
  id: string;
  userId: string;
  createdAt: string;
};

type InMemoryDB = {
  users: AppUser[];
  projects: Project[];
  fields: Field[];
  billingEvents: BillingEventRecord[];
};

const globalKey = "__acf_everywhere_memdb__";
const globalContainer = globalThis as unknown as Record<string, InMemoryDB | undefined>;

function getDB(): InMemoryDB {
  if (!globalContainer[globalKey]) {
    globalContainer[globalKey] = {
      users: [],
      projects: [],
      fields: [],
      billingEvents: [],
    };
  }
  return globalContainer[globalKey] as InMemoryDB;
}

export function upsertUser(user: AppUser): AppUser {
  const db = getDB();
  const existing = db.users.find((item) => item.id === user.id);
  if (existing) {
    existing.email = user.email;
    existing.role = user.role;
    existing.subscriptionStatus = user.subscriptionStatus;
    return existing;
  }
  db.users.push(user);
  return user;
}

export function updateSubscription(userId: string, subscriptionStatus: SubscriptionStatus) {
  const db = getDB();
  const existing = db.users.find((item) => item.id === userId);
  if (existing) {
    existing.subscriptionStatus = subscriptionStatus;
    return existing;
  }

  const created: AppUser = {
    id: userId,
    email: `${userId}@local.test`,
    role: "developer",
    subscriptionStatus,
    createdAt: new Date().toISOString(),
  };
  db.users.push(created);
  return created;
}

export function hasProcessedBillingEvent(eventId: string) {
  const db = getDB();
  return db.billingEvents.some((item) => item.id === eventId);
}

export function markBillingEventProcessed(eventId: string, userId: string) {
  const db = getDB();
  db.billingEvents.push({
    id: eventId,
    userId,
    createdAt: new Date().toISOString(),
  });
}

export function listProjectsByUser(userId: string) {
  const db = getDB();
  return db.projects.filter((item) => item.userId === userId);
}

export function createProject(userId: string, name: string) {
  const db = getDB();
  const project: Project = {
    id: randomUUID(),
    userId,
    name,
    apiKey: randomUUID(),
    createdAt: new Date().toISOString(),
  };
  db.projects.push(project);
  return project;
}

export function getProjectForUser(projectId: string, userId: string) {
  const db = getDB();
  return db.projects.find((item) => item.id === projectId && item.userId === userId) ?? null;
}

export function getProjectById(projectId: string) {
  const db = getDB();
  return db.projects.find((item) => item.id === projectId) ?? null;
}

export function getUserById(userId: string) {
  const db = getDB();
  return db.users.find((item) => item.id === userId) ?? null;
}

export function listFieldsByProject(projectId: string) {
  const db = getDB();
  return db.fields.filter((item) => item.projectId === projectId);
}

export function createField(projectId: string, key: string, value: string) {
  const db = getDB();
  const field: Field = {
    id: randomUUID(),
    projectId,
    key,
    value,
    createdAt: new Date().toISOString(),
  };
  db.fields.push(field);
  return field;
}
