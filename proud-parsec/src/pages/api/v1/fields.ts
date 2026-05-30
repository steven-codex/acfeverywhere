import type { APIRoute } from "astro";
import { z } from "zod";
import { ensureDeveloper, getRequestUser, HttpError, jsonError, jsonOk } from "../../../lib/auth";
import {
  createField,
  getProjectForUser,
  listFieldsByProject,
  upsertUser,
} from "../../../lib/store";
import { assertFieldLimit } from "../../../lib/tier";

export const prerender = false;

const createFieldSchema = z.object({
  projectId: z.uuid(),
  key: z.string().min(1).max(100),
  value: z.string().max(2000),
});

export const GET: APIRoute = async (context) => {
  try {
    const user = getRequestUser(context);
    ensureDeveloper(user);
    upsertUser(user);

    const projectId = context.url.searchParams.get("projectId");
    if (!projectId) {
      return jsonError(400, "Missing projectId query parameter.");
    }
    if (!z.uuid().safeParse(projectId).success) {
      return jsonError(400, "projectId must be a valid UUID.");
    }

    const project = getProjectForUser(projectId, user.id);
    if (!project) {
      return jsonError(404, "Project not found.");
    }

    const fields = listFieldsByProject(projectId);
    return jsonOk({ fields });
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
    const parsed = createFieldSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, "Invalid request payload.");
    }

    const project = getProjectForUser(parsed.data.projectId, user.id);
    if (!project) {
      return jsonError(404, "Project not found.");
    }

    const existing = listFieldsByProject(parsed.data.projectId);
    assertFieldLimit(user.subscriptionStatus, existing.length);

    const field = createField(parsed.data.projectId, parsed.data.key, parsed.data.value);
    return jsonOk({ field }, 201);
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonError(error.status, error.message);
    }
    return jsonError(400, error instanceof Error ? error.message : "Unknown error.");
  }
};
