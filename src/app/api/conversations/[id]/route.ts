import { NextRequest } from "next/server";
import { z } from "zod";
import { workspaceId } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase-admin";

const updateSchema = z.object({ aiPaused: z.boolean() });

export async function PATCH(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  const parsed = updateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Suhbat holati noto‘g‘ri." }, { status: 400 });
  try {
    const { error } = await supabaseAdmin().from("conversations").update({ ai_paused: parsed.data.aiPaused }).eq("id", id).eq("workspace_id", workspaceId());
    if (error) throw error;
    return Response.json({ ok: true, aiPaused: parsed.data.aiPaused });
  } catch (error) {
    console.error("Could not update conversation", error);
    return Response.json({ error: "Suhbat holatini saqlab bo‘lmadi." }, { status: 503 });
  }
}
