import type { APIRoute } from "astro";
import { z } from "zod";
import { load } from "cheerio";
import { ensureDeveloper, getRequestUser, HttpError, jsonError, jsonOk } from "../../../lib/auth";
import { createProject, createField, listFieldsByProject, listProjectsByUser, upsertUser } from "../../../lib/store";
import { assertFieldLimit, assertProjectLimit } from "../../../lib/tier";
import { getServerEnv } from "../../../lib/env";
import { createPublishToken } from "../../../lib/publishToken";

export const prerender = false;

const importSchema = z.object({
  html: z.string().min(10),
  projectName: z.string().min(2).max(100).default("Imported Web"),
});

function slugify(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 36);
}

function makeFieldKey(kind: string, textOrUrl: string, index: number) {
  const base = slugify(textOrUrl.trim());
  const safeBase = base.length ? base : "field";
  return `${kind}_${safeBase}_${index}`;
}

type CreatedField = {
  key: string;
  type: "text" | "image" | "link";
};

export const POST: APIRoute = async (context) => {
  try {
    const user = getRequestUser(context);
    ensureDeveloper(user);
    upsertUser(user);

    const body = importSchema.safeParse(await context.request.json());
    if (!body.success) {
      return jsonError(400, "Invalid import payload.");
    }

    const env = getServerEnv();
    const { html, projectName } = body.data;

    const $ = load(html);

    const existingProjects = listProjectsByUser(user.id);
    assertProjectLimit(user.subscriptionStatus, existingProjects.length);

    const project = createProject(user.id, projectName);

    const created: CreatedField[] = [];

    // 1) Text fields (h1/h2/h3/p/button)
    const textSelectors = ["h1", "h2", "h3", "p", "button"];
    const byKindIndex: Record<string, number> = { text: 0, image: 0, link: 0 };
    let currentFieldCount = listFieldsByProject(project.id).length;
    let hasReachedFieldLimit = false;

    const canCreateField = () => {
      try {
        assertFieldLimit(user.subscriptionStatus, currentFieldCount);
        return true;
      } catch {
        hasReachedFieldLimit = true;
        return false;
      }
    };

    for (const selector of textSelectors) {
      $(selector).each((_, el) => {
        const node = $(el);
        const existingKey = node.attr("data-acf");
        if (existingKey) return;

        const text = node.text().trim();
        if (!text) return;

        // Enforce tier limits on every field creation
        if (!canCreateField()) return false;

        const kind = selector === "button" ? "button" : selector;
        const key = makeFieldKey(kind, text, byKindIndex.text++);
        createField(project.id, key, text);
        node.attr("data-acf", key);
        created.push({ key, type: "text" });
        currentFieldCount++;
      });
    }

    // 2) Link fields (a[href])
    $("a[href]").each((_, el) => {
      const node = $(el);
      const existingKey = node.attr("data-acf-link");
      if (existingKey) return;

      const href = node.attr("href")?.trim() ?? "";
      if (!href) return;

      if (!canCreateField()) return false;

      const visibleText = node.text().trim();
      const key = makeFieldKey("link", visibleText || href, byKindIndex.link++);
      createField(project.id, key, href);
      node.attr("data-acf-link", key);
      created.push({ key, type: "link" });
      currentFieldCount++;
    });

    // 3) Image fields (img[src])
    $("img[src]").each((_, el) => {
      const node = $(el);
      const existingKey = node.attr("data-acf-image");
      if (existingKey) return;

      const src = node.attr("src")?.trim() ?? "";
      if (!src) return;

      if (!canCreateField()) return false;

      const alt = node.attr("alt")?.trim() ?? "";
      const key = makeFieldKey("image", alt || src, byKindIndex.image++);
      createField(project.id, key, src);
      node.attr("data-acf-image", key);
      created.push({ key, type: "image" });
      currentFieldCount++;
    });

    // Inject publish token script for SDK
    // Remove existing sdk scripts we created earlier (best-effort).
    $("script")
      .filter((_, el) => {
        const src = $(el).attr("src") ?? "";
        return src.includes("/sdk.js") || $(el).is("[data-project-token],[data-project-id]");
      })
      .remove();

    const expiresAtUnix =
      Math.floor(Date.now() / 1000) + env.APP_PUBLISH_TOKEN_TTL_SECONDS;
    const token = createPublishToken(project.id, expiresAtUnix);
    const sdkScript = `<script src="${env.PUBLIC_APP_URL.replace(/\/$/, "")}/sdk.js" data-project-token="${token}"></script>`;

    if ($("body").length > 0) {
      $("body").append(sdkScript);
    } else {
      $.root().append(sdkScript);
    }

    return jsonOk({
      projectId: project.id,
      projectName: project.name,
      token,
      expiresAtUnix,
      createdFields: created,
      modifiedHtml: $.root().html() ?? "",
      reachedFieldLimit: hasReachedFieldLimit,
    });
  } catch (error) {
    if (error instanceof HttpError) {
      return jsonError(error.status, error.message);
    }
    return jsonError(400, error instanceof Error ? error.message : "Unknown error.");
  }
};

