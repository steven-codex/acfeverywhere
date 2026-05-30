import type { APIRoute } from "astro";
import { z } from "zod";
import { getUserById, getProjectById, listFieldsByProject } from "../../../lib/store";
import { getServerEnv } from "../../../lib/env";
import { jsonError } from "../../../lib/auth";
import { parsePublishToken } from "../../../lib/publishToken";

export const prerender = false;

const querySchema = z.object({
  projectId: z.uuid().optional(),
  token: z.string().min(1).optional(),
});

export const GET: APIRoute = async ({ url }) => {
  const parsed = querySchema.safeParse({
    projectId: url.searchParams.get("projectId"),
    token: url.searchParams.get("token"),
  });
  if (!parsed.success) {
    return jsonError(400, "Request must include valid projectId or publish token.");
  }

  let effectiveProjectId = parsed.data.projectId ?? null;
  if (!effectiveProjectId && parsed.data.token) {
    const payload = parsePublishToken(parsed.data.token);
    if (!payload) {
      return jsonError(401, "Invalid or expired publish token.");
    }
    effectiveProjectId = payload.projectId;
  }
  if (!effectiveProjectId) {
    return jsonError(400, "Missing projectId or token.");
  }

  const project = getProjectById(effectiveProjectId);
  if (!project) {
    return jsonError(404, "Project not found.");
  }

  const owner = getUserById(project.userId);
  if (!owner) {
    return jsonError(404, "Project owner not found.");
  }

  const env = getServerEnv();
  const fields = listFieldsByProject(project.id);
  const maxFields =
    owner.subscriptionStatus === "pro" ? Number.POSITIVE_INFINITY : env.FREE_FIELD_LIMIT;

  const allowedFields = fields.slice(0, Number.isFinite(maxFields) ? maxFields : fields.length);
  const payload = Object.fromEntries(allowedFields.map((field) => [field.key, field.value]));

  return new Response(
    JSON.stringify({
      ok: true,
      data: {
        projectId: project.id,
        subscription: owner.subscriptionStatus,
        fields: payload,
      },
    }),
    {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=30, s-maxage=60",
      },
    },
  );
};
