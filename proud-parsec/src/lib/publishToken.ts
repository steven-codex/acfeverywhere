import { createHmac, timingSafeEqual } from "node:crypto";
import { getServerEnv } from "./env";

type PublishTokenPayload = {
  projectId: string;
  exp: number;
};

function base64UrlEncode(input: string) {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input: string) {
  return Buffer.from(input, "base64url").toString("utf8");
}

function signValue(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function createPublishToken(projectId: string, expiresAtUnix: number) {
  const env = getServerEnv();
  const payload: PublishTokenPayload = {
    projectId,
    exp: expiresAtUnix,
  };
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = signValue(encodedPayload, env.APP_ENCRYPTION_KEY);
  return `${encodedPayload}.${signature}`;
}

export function parsePublishToken(token: string): PublishTokenPayload | null {
  const env = getServerEnv();
  const [encodedPayload, signature] = token.split(".");
  if (!encodedPayload || !signature) {
    return null;
  }

  const expected = signValue(encodedPayload, env.APP_ENCRYPTION_KEY);
  const providedBuffer = Buffer.from(signature, "base64url");
  const expectedBuffer = Buffer.from(expected, "base64url");
  if (providedBuffer.length !== expectedBuffer.length) {
    return null;
  }
  if (!timingSafeEqual(providedBuffer, expectedBuffer)) {
    return null;
  }

  const parsed = JSON.parse(base64UrlDecode(encodedPayload)) as PublishTokenPayload;
  if (!parsed.projectId || !parsed.exp) {
    return null;
  }
  if (Date.now() >= parsed.exp * 1000) {
    return null;
  }
  return parsed;
}
