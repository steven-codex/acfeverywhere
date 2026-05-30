import { createHmac, timingSafeEqual } from "node:crypto";
import type { APIRoute } from "astro";
import { z } from "zod";
import { getServerEnv } from "../../../lib/env";
import {
  hasProcessedBillingEvent,
  markBillingEventProcessed,
  updateSubscription,
} from "../../../lib/store";
import { jsonError, jsonOk } from "../../../lib/auth";

export const prerender = false;

const billingPayloadSchema = z.object({
  eventId: z.string().min(1),
  userId: z.string().min(1),
  status: z.enum(["free", "pro"]),
});

function signPayload(payload: string, secret: string) {
  return createHmac("sha256", secret).update(payload).digest("hex");
}

function signatureMatches(rawBody: string, signature: string, secret: string) {
  const expected = signPayload(rawBody, secret);
  const sigBuffer = Buffer.from(signature, "hex");
  const expectedBuffer = Buffer.from(expected, "hex");
  if (sigBuffer.length !== expectedBuffer.length) {
    return false;
  }
  return timingSafeEqual(sigBuffer, expectedBuffer);
}

export const POST: APIRoute = async ({ request }) => {
  try {
    const env = getServerEnv();
    const rawBody = await request.text();
    const signature = request.headers.get("x-billing-signature");
    if (!signature) {
      return jsonError(401, "Missing webhook signature.");
    }
    if (!signatureMatches(rawBody, signature, env.APP_WEBHOOK_SIGNING_SECRET)) {
      return jsonError(401, "Invalid webhook signature.");
    }

    const parsedPayload = billingPayloadSchema.safeParse(JSON.parse(rawBody));
    if (!parsedPayload.success) {
      return jsonError(400, "Invalid billing payload.");
    }

    const payload = parsedPayload.data;
    if (hasProcessedBillingEvent(payload.eventId)) {
      return jsonOk({
        processed: true,
        idempotent: true,
        userId: payload.userId,
        status: payload.status,
      });
    }

    updateSubscription(payload.userId, payload.status);
    markBillingEventProcessed(payload.eventId, payload.userId);

    return jsonOk({
      processed: true,
      idempotent: false,
      userId: payload.userId,
      status: payload.status,
    });
  } catch (error) {
    return jsonError(500, error instanceof Error ? error.message : "Unknown error.");
  }
};
