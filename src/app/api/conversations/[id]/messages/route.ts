import { NextRequest } from "next/server";
import { z } from "zod";
import { workspaceId } from "@/lib/env";
import { sendOutbound } from "@/lib/messaging";
import { supabaseAdmin } from "@/lib/supabase-admin";

const messageSchema = z.object({ body: z.string().trim().min(1).max(2000) });

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsed = messageSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Xabar 1–2000 belgi oralig‘ida bo‘lishi kerak." }, { status: 400 });
  try {
    const db = supabaseAdmin();
    const { data: conversation, error } = await db.from("conversations").select("id,channel,external_conversation_id,external_user_id").eq("id", id).eq("workspace_id", workspaceId()).single();
    if (error || !conversation) return Response.json({ error: "Suhbat topilmadi." }, { status: 404 });
    const recipient = conversation.channel === "telegram" ? conversation.external_conversation_id : conversation.external_user_id;
    await sendOutbound(conversation.channel, recipient, parsed.data.body);
    const { error: saveError } = await db.from("messages").insert({ workspace_id: workspaceId(), conversation_id: id, direction: "outbound", body: parsed.data.body });
    if (saveError) throw saveError;
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not send message", error);
    return Response.json({ error: "Xabar yuborilmadi. Kanal sozlamalarini tekshiring." }, { status: 502 });
  }
}
