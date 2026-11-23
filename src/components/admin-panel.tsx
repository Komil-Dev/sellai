"use client";

import { FormEvent, useEffect, useState } from "react";
import { Bot, Check, LoaderCircle, Save, Send, ShieldCheck, Sparkles } from "lucide-react";

type Business = { name: string; industry: string; business_description: string; business_information: string; ai_style: string; ai_enabled: boolean };
const emptyBusiness: Business = { name: "", industry: "", business_description: "", business_information: "", ai_style: "Do‘stona, sodda va xushmuomala", ai_enabled: false };

export function AdminPanel() {
  const [business, setBusiness] = useState<Business>(emptyBusiness);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [aiConfigured, setAiConfigured] = useState(false);
  useEffect(() => {
    fetch("/api/business", { cache: "no-store" }).then(async (response) => {
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Maʼlumotni olib bo‘lmadi");
      setBusiness({ ...emptyBusiness, ...result.business });
      setAiConfigured(Boolean(result.aiConfigured));
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Xatolik yuz berdi")).finally(() => setLoading(false));
  }, []);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setNotice(""); setError("");
    try {
      const response = await fetch("/api/business", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(business) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Saqlab bo‘lmadi");
      setNotice("O‘zgarishlar saqlandi.");
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Saqlashda xatolik yuz berdi"); }
    finally { setSaving(false); }
  }
  const update = (field: keyof Business, value: string | boolean) => setBusiness((current) => ({ ...current, [field]: value }));
  return <div className="admin-page"><div className="admin-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> SOZLAMALAR</div><h1>Biznes admin paneli</h1><p>Biznes maʼlumotlarini kiriting. AI javoblari faqat shu maʼlumotlarga asoslanadi.</p></div><span className="admin-language"><Check size={14} /> O‘zbek tili</span></div>
    {loading ? <div className="admin-loading"><LoaderCircle className="spin" size={19} /> Yuklanmoqda…</div> : <form className="admin-form" onSubmit={save}>
      <section className="admin-card"><div className="admin-card-title"><span className="admin-step">1</span><div><h2>Biznes haqida</h2><p>Mijozlar va AI ko‘radigan asosiy maʼlumotlar.</p></div></div><label>Biznes nomi<input required minLength={2} maxLength={120} value={business.name} onChange={(event) => update("name", event.target.value)} placeholder="Masalan: Zarafshon gullari" /></label><label>Faoliyat yo‘nalishi<input maxLength={120} value={business.industry} onChange={(event) => update("industry", event.target.value)} placeholder="Masalan: gul do‘koni, taʼlim markazi" /></label><label>Qisqacha taʼrif<textarea maxLength={2000} rows={3} value={business.business_description} onChange={(event) => update("business_description", event.target.value)} placeholder="Biznesingiz nimalar bilan shug‘ullanadi?" /></label><label>Mahsulot, narx, ish vaqti, manzil va qoidalar<textarea className="business-facts" maxLength={12000} rows={9} value={business.business_information} onChange={(event) => update("business_information", event.target.value)} placeholder={'Masalan:\nAtirgul dastasi — 250 000 so‘m.\nIsh vaqti: har kuni 09:00–20:00.\nManzil: Toshkent, ...\nYetkazib berish: ...\nTo‘lov usullari: ...\nQaytarish qoidasi: ...'} /><small>Faqat aniq va tekshirilgan maʼlumotlarni yozing. AI narx yoki qoidalarni o‘zi to‘qib chiqarmaydi.</small></label></section>
      <section className="admin-card"><div className="admin-card-title"><span className="admin-step">2</span><div><h2>AI yordamchi</h2><p>Javoblar faqat yuqorida kiritilgan biznes maʼlumotidan tayyorlanadi.</p></div></div><label>Javob berish uslubi<input maxLength={500} value={business.ai_style} onChange={(event) => update("ai_style", event.target.value)} placeholder="Do‘stona, qisqa va xushmuomala" /></label><div className="ai-switch-row"><span className="ai-switch-icon"><Sparkles size={16} /></span><div><b>Avtomatik javoblar</b><small>{business.ai_enabled ? "Yoqilgan — biznes maʼlumoti asosida ishlaydi" : "O‘chiq — avval maʼlumot kiriting va saqlang"}</small></div><button type="button" role="switch" aria-checked={business.ai_enabled} className={`switch-button ${business.ai_enabled ? "switch-on" : ""}`} onClick={() => update("ai_enabled", !business.ai_enabled)}><i /></button></div><div className="admin-safety"><ShieldCheck size={16} /><span>Biznes maʼlumoti kiritilmaguncha avtomatik javob yuborilmaydi. Yetarli javob topilmasa, yordamchi qo‘shimcha maʼlumot bor deb ko‘rsatmaydi.</span></div></section>
      {error && <div className="admin-alert error-alert" role="alert">{error}</div>}{notice && <div className="admin-alert success-alert" role="status">{notice}</div>}<div className="admin-save-row"><span>O‘zgarishlar saqlangandan keyin kuchga kiradi.</span><button className="primary-button" type="submit" disabled={saving}>{saving ? <LoaderCircle className="spin" size={15} /> : <Save size={15} />} Saqlash</button></div>
      <p className={`api-key-status ${aiConfigured ? "key-ready" : ""}`}>{aiConfigured ? "OpenAI API kaliti ulangan." : "ChatGPT API kaliti kiritilmagan. Serverda OPENAI_API_KEY ni sozlang."}</p>
    </form>}
    {!loading && <AssistantPlayground />}
  </div>;
}

function AssistantPlayground() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; content: string }>>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  async function ask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!question.trim()) return;
    const current = question.trim(); setQuestion(""); setError("");
    setMessages((items) => [...items, { role: "user", content: current }]); setSending(true);
    try {
      const response = await fetch("/api/assistant/test", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: current }) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Javob olib bo‘lmadi");
      setMessages((items) => [...items, { role: "assistant", content: result.reply ?? "Kiritilgan biznes maʼlumotida bu savolga aniq javob topilmadi. Mijozga javob yuborilmadi." }]);
    } catch (reason) { setError(reason instanceof Error ? reason.message : "AI javob bermadi"); }
    finally { setSending(false); }
  }
  return <section className="admin-card test-chat-card"><div className="admin-card-title"><span className="admin-step"><Bot size={14} /></span><div><h2>AI yordamchini sinash</h2><p>Avval maʼlumotni saqlang. Bu sinov mijozga xabar yubormaydi.</p></div></div><div className="test-chat-messages">{messages.length === 0 ? <p>Masalan: “Yetkazib berish narxi qancha?” deb so‘rab ko‘ring.</p> : messages.map((message, index) => <div key={`${message.role}-${index}`} className={`test-chat-message ${message.role}`}>{message.content}</div>)}{sending && <div className="test-chat-wait"><LoaderCircle className="spin" size={14} /> Javob tayyorlanmoqda…</div>}</div><form className="test-chat-form" onSubmit={ask}><input value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={1000} placeholder="Biznesingiz haqida savol yozing…" /><button className="primary-button" disabled={sending || !question.trim()} aria-label="Savol yuborish">{sending ? <LoaderCircle className="spin" size={15} /> : <Send size={14} />}</button></form>{error && <p className="test-chat-error" role="alert">{error}</p>}</section>;
}
