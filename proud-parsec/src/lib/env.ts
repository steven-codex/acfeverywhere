import { z } from "zod";

const serverEnvSchema = z.object({
  PUBLIC_APP_URL: z.url(),
  SUPABASE_URL: z.url(),
  SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SUPABASE_STORAGE_BUCKET: z.string().min(1),
  STRIPE_SECRET_KEY: z.string().optional(),
  STRIPE_WEBHOOK_SECRET: z.string().optional(),
  MIDTRANS_SERVER_KEY: z.string().optional(),
  MIDTRANS_CLIENT_KEY: z.string().optional(),
  APP_WEBHOOK_SIGNING_SECRET: z.string().min(1),
  APP_ENCRYPTION_KEY: z.string().min(1),
  APP_PUBLISH_TOKEN_TTL_SECONDS: z.coerce.number().int().positive().default(2592000),
  FREE_PROJECT_LIMIT: z.coerce.number().int().positive().default(1),
  FREE_FIELD_LIMIT: z.coerce.number().int().positive().default(10),
});

let cachedEnv: z.infer<typeof serverEnvSchema> | null = null;

export function getServerEnv() {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parseResult = serverEnvSchema.safeParse({
    PUBLIC_APP_URL: import.meta.env.PUBLIC_APP_URL,
    SUPABASE_URL: import.meta.env.SUPABASE_URL,
    SUPABASE_ANON_KEY: import.meta.env.SUPABASE_ANON_KEY,
    SUPABASE_SERVICE_ROLE_KEY: import.meta.env.SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_STORAGE_BUCKET: import.meta.env.SUPABASE_STORAGE_BUCKET,
    STRIPE_SECRET_KEY: import.meta.env.STRIPE_SECRET_KEY,
    STRIPE_WEBHOOK_SECRET: import.meta.env.STRIPE_WEBHOOK_SECRET,
    MIDTRANS_SERVER_KEY: import.meta.env.MIDTRANS_SERVER_KEY,
    MIDTRANS_CLIENT_KEY: import.meta.env.MIDTRANS_CLIENT_KEY,
    APP_WEBHOOK_SIGNING_SECRET: import.meta.env.APP_WEBHOOK_SIGNING_SECRET,
    APP_ENCRYPTION_KEY: import.meta.env.APP_ENCRYPTION_KEY,
    APP_PUBLISH_TOKEN_TTL_SECONDS: import.meta.env.APP_PUBLISH_TOKEN_TTL_SECONDS,
    FREE_PROJECT_LIMIT: import.meta.env.FREE_PROJECT_LIMIT,
    FREE_FIELD_LIMIT: import.meta.env.FREE_FIELD_LIMIT,
  });

  if (!parseResult.success) {
    const flattened = z.flattenError(parseResult.error);
    throw new Error(
      `Invalid environment configuration: ${JSON.stringify(flattened.fieldErrors)}`,
    );
  }

  cachedEnv = parseResult.data;
  return cachedEnv;
}
