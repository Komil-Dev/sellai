import { NextRequest } from "next/server";
import { processInbound, verifyInstagramSignature } from "@/lib/messaging";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const verifyToken = process.env.META_VERIFY_TOKEN;
  if (params.get("hub.mode") === "subscribe" && verifyToken && params.get("hub.verify_token") === verifyToken) {
    return new Response(params.get("hub.challenge") ?? "", { status: 200, headers: { "Content-Type": "text/plain" } });
  }
  return new Response("Forbidden", { status: 403 });
}

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  if (!verifyInstagramSignature(rawBody, request.headers.get("x-hub-signature-256"))) {
    return Response.json({ error: "Invalid webhook signature" }, { status: 401 });
  }
  try {
    const payload = JSON.parse(rawBody) as { object?: string; entry?: Array<{ messaging?: Array<{ sender?: { id?: string }; message?: { mid?: string; text?: string; is_echo?: boolean }; timestamp?: number }> }> };
    if (payload.object !== "instagram") return Response.json({ ok: true, ignored: true });
    for (const entry of payload.entry ?? []) {
      for (const event of entry.messaging ?? []) {
        const sender = event.sender?.id;
        const text = event.message?.text;
        const messageId = event.message?.mid;
        if (!sender || !text || !messageId || event.message?.is_echo) continue;
        await processInbound({ channel: "instagram", conversationId: sender, senderId: sender, messageId, text: text.slice(0, 4000), name: "Instagram mijoz" });
      }
    }
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Instagram webhook failed", error);
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
