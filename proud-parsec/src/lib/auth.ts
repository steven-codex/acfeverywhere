import type { APIContext } from "astro";
import type { AppUser, UserRole } from "./types";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function readHeader(context: APIContext, key: string) {
  const value = context.request.headers.get(key);
  if (!value) {
    throw new HttpError(401, `Missing required auth header: ${key}`);
  }
  return value;
}

function parseRole(role: string): UserRole {
  if (role !== "developer" && role !== "client") {
    throw new HttpError(401, "Invalid user role header.");
  }
  return role;
}

export function getRequestUser(context: APIContext): AppUser {
  const id = readHeader(context, "x-user-id");
  const email = readHeader(context, "x-user-email");
  const role = parseRole(readHeader(context, "x-user-role"));
  const subscriptionRaw = context.request.headers.get("x-subscription-status");
  const subscriptionStatus = subscriptionRaw === "pro" ? "pro" : "free";

  return {
    id,
    email,
    role,
    subscriptionStatus,
    createdAt: new Date().toISOString(),
  };
}

export function ensureDeveloper(user: AppUser) {
  if (user.role !== "developer") {
    throw new HttpError(403, "Only developer accounts can perform this action.");
  }
}

export function jsonError(status: number, message: string) {
  return new Response(
    JSON.stringify({
      ok: false,
      error: message,
    }),
    {
      status,
      headers: { "Content-Type": "application/json" },
    },
  );
}

export function jsonOk<T>(data: T, status = 200) {
  return new Response(
    JSON.stringify({
      ok: true,
      data,
    }),
    {
      status,
      headers: { "Content-Type": "application/json" },
    },
  );
}
