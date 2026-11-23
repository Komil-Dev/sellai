"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import { Bot, Instagram, LoaderCircle, MessageCircle, Send, UserRound } from "lucide-react";

type Message = { direction: "inbound" | "outbound"; body: string; created_at: string };
type Conversation = { id: string; channel: "telegram" | "instagram"; customer_name: string; username: string | null; last_message_at: string; ai_paused: boolean; messages: Message[] };

export function InboxPanel() {
  const [items, setItems] = useState<Conversation[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const refresh = useCallback(async () => {
    try {
      const response = await fetch("/api/conversations", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Xabarlarni yuklab bo‘lmadi");
      const next = result.conversations as Conversation[];
      setItems(next);
      setSelected((current) => current && next.some((item) => item.id === current) ? current : next[0]?.id ?? null);
      setError("");
    } catch (err) { setError(err instanceof Error ? err.message : "Xabarlarni yuklab bo‘lmadi"); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void refresh(); const timer = window.setInterval(() => void refresh(), 15000); return () => window.clearInterval(timer); }, [refresh]);
  const active = items.find((item) => item.id === selected) ?? null;
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!active || !draft.trim()) return;
    setSending(true); setError("");
    try {
      const response = await fetch(`/api/conversations/${active.id}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ body: draft }) });
      const result = await response.json(); if (!response.ok) throw new Error(result.error ?? "Xabar yuborilmadi");
      setDraft(""); await refresh();
    } catch (err) { setError(err instanceof Error ? err.message : "Xabar yuborilmadi"); }
    finally { setSending(false); }
  }
  async function setAiPaused(paused: boolean) {
    if (!active) return;
    const response = await fetch(`/api/conversations/${active.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ aiPaused: paused }) });
    if (!response.ok) { setError("AI holatini o‘zgartirib bo‘lmadi"); return; }
    await refresh();
  }
  return <div className="inbox-layout">
    <aside className="inbox-list"><div className="inbox-list-heading"><b>Xabarlar</b><button onClick={() => void refresh()}>Yangilash</button></div>{loading && <div className="inbox-state"><LoaderCircle className="spin" size={18} /> Yuklanmoqda…</div>}{!loading && items.length === 0 && <div className="inbox-state">Hozircha xabar yo‘q. Telegram bot yoki Instagramga xabar yuboring.</div>}{items.map((item) => <button key={item.id} onClick={() => setSelected(item.id)} className={`inbox-contact ${selected === item.id ? "selected" : ""}`}><span className="inbox-person-icon">{item.channel === "instagram" ? <Instagram size={16} /> : <MessageCircle size={16} />}</span><span className="inbox-person-copy"><b>{item.customer_name}</b><small>{item.messages.at(-1)?.body ?? "Xabar yo‘q"}</small></span><time>{new Date(item.last_message_at).toLocaleTimeString("uz-UZ", { hour: "2-digit", minute: "2-digit" })}</time></button>)}</aside>
    <section className="inbox-thread">{active ? <><header className="thread-header"><span className="inbox-person-icon">{active.channel === "instagram" ? <Instagram size={16} /> : <MessageCircle size={16} />}</span><div><b>{active.customer_name}</b><small>{active.username ?? (active.channel === "instagram" ? "Instagram" : "Telegram")}</small></div><button className={`takeover-button ${active.ai_paused ? "paused" : ""}`} onClick={() => void setAiPaused(!active.ai_paused)}><Bot size={15} />{active.ai_paused ? "AI ni yoqish" : "Suhbatni qabul qilish"}</button></header><div className="thread-messages">{active.messages.map((message, index) => <div key={`${message.created_at}-${index}`} className={`thread-message ${message.direction}`}><span className="thread-message-icon">{message.direction === "inbound" ? <UserRound size={13} /> : <Bot size={13} />}</span><div><p>{message.body}</p><time>{new Date(message.created_at).toLocaleString("uz-UZ")}</time></div></div>)}</div><form className="thread-compose" onSubmit={send}><textarea value={draft} onChange={(event) => setDraft(event.target.value)} placeholder={active.ai_paused ? "Mijozga javob yozing…" : "Qo‘lda javob berish uchun suhbatni qabul qiling…"} maxLength={2000} /><div><span>{active.ai_paused ? "AI javoblari vaqtincha to‘xtatilgan" : "Qo‘lda yozishdan avval suhbatni qabul qiling"}</span><button className="primary-button" disabled={sending || !draft.trim() || !active.ai_paused}>{sending ? <LoaderCircle className="spin" size={15} /> : <Send size={14} />} Yuborish</button></div></form></> : <div className="inbox-placeholder">Xabarni ko‘rish uchun suhbatni tanlang.</div>}</section>
    {error && <div className="inbox-error" role="alert">{error}</div>}
  </div>;
}
