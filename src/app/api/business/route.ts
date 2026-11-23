import { NextRequest } from "next/server";
import { z } from "zod";
import { workspaceId } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase-admin";

const businessSchema = z.object({
  name: z.string().trim().min(2, "Korxona nomini kiriting").max(120),
  industry: z.string().trim().max(120).default(""),
  business_description: z.string().trim().max(2000).default(""),
  business_information: z.string().trim().max(12000).default(""),
  ai_style: z.string().trim().max(500).default("Do‘stona, sodda va xushmuomala"),
  ai_enabled: z.boolean().default(false),
}).superRefine((data, context) => {
  if (data.ai_enabled && data.business_information.trim().length < 40) {
    context.addIssue({ code: "custom", message: "AI ni yoqish uchun biznes maʼlumotini kamida 40 ta belgi bilan to‘ldiring", path: ["business_information"] });
  }
});

export async function GET() {
  try {
    const { data, error } = await supabaseAdmin().from("workspaces").select("name,industry,business_description,business_information,ai_style,ai_enabled,currency").eq("id", workspaceId()).single();
    if (error) throw error;
    return Response.json({ business: data, aiConfigured: Boolean(process.env.OPENAI_API_KEY) });
  } catch (error) {
    console.error("Biznes maʼlumotini olishda xato", error);
    return Response.json({ error: "Biznes maʼlumotini olib bo‘lmadi. Supabase sozlamalarini tekshiring." }, { status: 503 });
  }
}

export async function PATCH(request: NextRequest) {
  const parsed = businessSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: parsed.error.issues[0]?.message ?? "Maʼlumotni tekshiring" }, { status: 400 });
  try {
    const { error } = await supabaseAdmin().from("workspaces").update(parsed.data).eq("id", workspaceId());
    if (error) throw error;
    return Response.json({ ok: true, business: parsed.data });
  } catch (error) {
    console.error("Biznes maʼlumotini saqlashda xato", error);
    return Response.json({ error: "Saqlab bo‘lmadi. Supabase jadvali va sozlamalarini tekshiring." }, { status: 503 });
  }
}
