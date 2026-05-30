import type { APIRoute } from "astro";
import { getServerEnv } from "../../lib/env";

export const GET: APIRoute = async () => {
  try {
    const env = getServerEnv();

    return new Response(
      JSON.stringify({
        ok: true,
        service: "acf-everywhere",
        appUrl: env.PUBLIC_APP_URL,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
  } catch (error) {
    return new Response(
      JSON.stringify({
        ok: false,
        message:
          "Server environment is not configured. Copy .env.example to .env.local first.",
        error: error instanceof Error ? error.message : "unknown",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
  }
};
