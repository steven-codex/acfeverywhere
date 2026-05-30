import type { APIRoute } from "astro";
import { z } from "zod";
import { ensureDeveloper, getRequestUser, HttpError, jsonError, jsonOk } from "../../../lib/auth";
import { getProjectForUser, upsertUser } from "../../../lib/store";
import { createPublishToken } from "../../../lib/publishToken";
import { getServerEnv } from "../../../lib/env";

export const prerender = false;

const payloadSchema = z.object({
  projectId: z.uuid(),
});

export const POST: APIRoute = async (context) => {
  try {
    const user = getRequestUser(context);
    ensureDeveloper(user);
    upsertUser(user);

    const body = await context.request.json();
    const parsed = payloadSchema.safeParse(body);
    if (!parsed.success) {
      return jsonError(400, "Invalid request payload.");
    }

    const project = getProjectForUser(parsed.data.projectId, user.id);
    if (!project) {
      return jsonError(404, "Project not found.");
    }

    const env = getServerEnv();
    const expiresAtUnix =
      Math.floor(Date.now() / 1000) + env.APP_PUBLISH_TOKEN_TTL_SECONDS;
    const token = createPublishToken(project.id, expiresAtUnix);

    return jsonOk({
      projectId: project.id,
      token,
      expiresAtUnix,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonError(error.status, error.message);
    }
    return jsonError(500, error instanceof Error ? error.message : "Unknown error.");
  }
};
