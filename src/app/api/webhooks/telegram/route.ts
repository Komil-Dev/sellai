import { NextRequest } from "next/server";
import { processInbound, secureEqual } from "@/lib/messaging";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secureEqual(request.headers.get("x-telegram-bot-api-secret-token") ?? undefined, secret)) {
    return Response.json({ error: "Unauthorized webhook" }, { status: 401 });
  }
  try {
    const update = await request.json();
    const message = update.message ?? update.edited_message;
    if (!message?.text || !message?.chat?.id || !message?.from?.id) return Response.json({ ok: true, ignored: true });
    await processInbound({
      channel: "telegram", conversationId: String(message.chat.id), senderId: String(message.from.id),
      messageId: String(message.message_id), text: String(message.text).slice(0, 4000),
      name: [message.from.first_name, message.from.last_name].filter(Boolean).join(" ") || "Telegram mijoz",
      username: message.from.username ? `@${message.from.username}` : undefined,
    });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Telegram webhook failed", error);
    return Response.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
