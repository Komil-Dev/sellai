import { NextRequest } from "next/server";
import { z } from "zod";
import { workspaceId } from "@/lib/env";
import { answerFromBusiness } from "@/lib/messaging";
import { supabaseAdmin } from "@/lib/supabase-admin";

const schema = z.object({ message: z.string().trim().min(1).max(1000) });

export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Savolni 1–1000 belgi orasida kiriting." }, { status: 400 });
  try {
    const db = supabaseAdmin();
    const workspace = workspaceId();
    const [{ data: business }, { data: products }, { data: faqs }] = await Promise.all([
      db.from("workspaces").select("name,business_description,business_information,ai_style,ai_enabled").eq("id", workspace).single(),
      db.from("products").select("name,description,price,currency,available").eq("workspace_id", workspace).eq("available", true).limit(30),
      db.from("business_faqs").select("question,answer").eq("workspace_id", workspace).limit(30),
    ]);
    if (!business?.ai_enabled || String(business.business_information ?? "").trim().length < 40) {
      return Response.json({ error: "Avval admin panelda biznes maʼlumotini kiriting va AI yordamchini yoqing." }, { status: 409 });
    }
    if (!process.env.OPENAI_API_KEY) return Response.json({ error: "Serverda OPENAI_API_KEY sozlanmagan." }, { status: 503 });
    const facts = [String(business.business_information ?? ""), ...(products ?? []).map((item) => `Mahsulot: ${item.name}. ${item.description}. Narxi: ${item.price ?? "kiritilmagan"} ${item.currency ?? ""}. Mavjud: ${item.available ? "ha" : "yo‘q"}.`), ...(faqs ?? []).map((item) => `Savol: ${item.question}\nJavob: ${item.answer}`)].join("\n\n");
    const reply = await answerFromBusiness(parsed.data.message, business, facts);
    return Response.json({ reply, refused: !reply });
  } catch (error) {
    console.error("Sinov suhbatida xato", error);
    return Response.json({ error: "AI javob bera olmadi. OpenAI API va Supabase sozlamalarini tekshiring." }, { status: 502 });
  }
}
