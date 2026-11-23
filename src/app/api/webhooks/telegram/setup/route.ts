import { NextRequest } from "next/server";
import { requiredEnv } from "@/lib/env";
import { secureEqual } from "@/lib/messaging";

export async function POST(request: NextRequest) {
  const authorization = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!secureEqual(authorization, process.env.SETUP_SECRET)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const token = requiredEnv("TELEGRAM_BOT_TOKEN");
    const baseUrl = requiredEnv("APP_BASE_URL").replace(/\/$/, "");
    const response = await fetch(`https://api.telegram.org/bot${token}/setWebhook`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: `${baseUrl}/api/webhooks/telegram`, secret_token: requiredEnv("TELEGRAM_WEBHOOK_SECRET"), allowed_updates: ["message"] }),
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json();
    if (!response.ok || !result.ok) return Response.json({ error: "Telegram did not accept the webhook", details: result.description ?? "Provider error" }, { status: 502 });
    return Response.json({ ok: true, description: "Telegram webhook registered" });
  } catch (error) {
    console.error("Telegram webhook setup failed", error);
    return Response.json({ error: "Webhook setup failed; check server configuration" }, { status: 500 });
  }
}
