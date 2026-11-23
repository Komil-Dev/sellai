import { supabaseAdmin } from "@/lib/supabase-admin";
import { workspaceId } from "@/lib/env";

export async function GET() {
  try {
    const db = supabaseAdmin();
    const { data: conversations, error } = await db.from("conversations").select("id,channel,customer_name,username,last_message_at,ai_paused").eq("workspace_id", workspaceId()).order("last_message_at", { ascending: false }).limit(50);
    if (error) throw error;
    const ids = (conversations ?? []).map((conversation) => conversation.id);
    const { data: messages, error: messageError } = ids.length
      ? await db.from("messages").select("conversation_id,direction,body,created_at").in("conversation_id", ids).order("created_at", { ascending: true })
      : { data: [], error: null };
    if (messageError) throw messageError;
    const rows = (conversations ?? []).map((conversation) => ({ ...conversation, messages: (messages ?? []).filter((message) => message.conversation_id === conversation.id).slice(-30) }));
    return Response.json({ conversations: rows });
  } catch (error) {
    console.error("Could not load conversations", error);
    return Response.json({ error: "Suhbatlarni yuklab bo‘lmadi. Supabase sozlamalarini tekshiring." }, { status: 503 });
  }
}
