import type { APIRoute } from "astro";
import { z } from "zod";
import { ensureDeveloper, getRequestUser, HttpError, jsonError, jsonOk } from "../../../lib/auth";
import { upsertUser, createProject, listProjectsByUser } from "../../../lib/store";
import { assertProjectLimit } from "../../../lib/tier";

export const prerender = false;

const createProjectSchema = z.object({
  name: z.string().min(2).max(100),
});

export const GET: APIRoute = async (context) => {
  try {
    const user = getRequestUser(context);
    ensureDeveloper(user);
    upsertUser(user);

    const projects = listProjectsByUser(user.id);
    return jsonOk({ projects });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonError(error.status, error.message);
    }
    return jsonError(500, error instanceof Error ? error.message : "Unknown error.");
  }
};

export const POST: APIRoute = async (context) => {
  try {
    const user = getRequestUser(context);
    ensureDeveloper(user);
    upsertUser(user);

    const body = await context.request.json();
    const parsed = createProjectSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, "Invalid request payload.");
    }

    const existing = listProjectsByUser(user.id);
    assertProjectLimit(user.subscriptionStatus, existing.length);

    const project = createProject(user.id, parsed.data.name);
    return jsonOk({ project }, 201);
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonError(error.status, error.message);
    }
    return jsonError(400, error instanceof Error ? error.message : "Unknown error.");
  }
};
