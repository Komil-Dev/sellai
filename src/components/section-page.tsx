import Link from "next/link";
import { ArrowRight, Boxes, MessageCircle, Radio } from "lucide-react";

export const sectionKeys = ["Inbox", "Orders", "Products & Services", "Customers", "Channels", "AI Assistant", "Knowledge Base", "Automations", "Analytics", "Team members", "Billing", "Settings"] as const;
const sections = {
  Orders: { title: "Buyurtmalar", description: "Buyurtmalarni boshqarish keyingi bosqichda qo‘shiladi.", action: "Admin panelga o‘tish", href: "/admin", icon: Boxes },
  "Products & Services": { title: "Mahsulotlar", description: "Hozircha mahsulot va narxlarni biznes maʼlumoti oynasiga yozing.", action: "Biznes maʼlumotini kiritish", href: "/admin", icon: Boxes },
  Customers: { title: "Mijozlar", description: "Mijozlar sizga Telegram yoki Instagramdan yozganda suhbatlar shu yerda saqlanadi.", action: "Xabarlarni ko‘rish", href: "/inbox", icon: MessageCircle },
  Channels: { title: "Kanallar", description: "Telegram bot va Instagram webhooklarini README qo‘llanmasi orqali ulang.", action: "Ulash bo‘yicha qo‘llanma", href: "/admin", icon: Radio },
  "AI Assistant": { title: "AI yordamchi", description: "Yordamchi faqat admin panelda saqlangan biznes maʼlumoti bilan ishlaydi.", action: "AI ni sozlash", href: "/admin", icon: Radio },
  "Knowledge Base": { title: "Biznes maʼlumoti", description: "Mahsulot, narx, ish vaqti va qoidalarni admin panelga yozing.", action: "Maʼlumot kiritish", href: "/admin", icon: Boxes },
  Automations: { title: "Avtomatlashtirish", description: "Bu test versiyasida avtomatik javobdan boshqa qoida yo‘q.", action: "Admin panel", href: "/admin", icon: Radio },
  Analytics: { title: "Tahlil", description: "Demo statistikalar olib tashlandi. Hozircha haqiqiy xabarlar ko‘rsatiladi.", action: "Xabarlarni ko‘rish", href: "/inbox", icon: MessageCircle },
  "Team members": { title: "Jamoa", description: "Bu test versiyasi bitta administrator uchun mo‘ljallangan.", action: "Admin panel", href: "/admin", icon: Radio },
  Billing: { title: "To‘lovlar", description: "To‘lovlar bo‘limi test versiyasiga kiritilmagan.", action: "Bosh sahifa", href: "/", icon: Radio },
  Settings: { title: "Sozlamalar", description: "Biznes sozlamalarini admin panelda boshqaring.", action: "Admin panel", href: "/admin", icon: Radio },
};

export function SectionPage({ section }: { section: (typeof sectionKeys)[number] }) {
  if (section === "Inbox") return null;
  const item = sections[section];
  const Icon = item.icon;
  return <div className="section-content"><div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-dot" /> BIZNES BOSHQARUVI</div><h1>{item.title}</h1><p className="page-subtitle">{item.description}</p></div></div><div className="simple-section-card"><span className="simple-section-icon"><Icon size={23} /></span><h2>{item.title}</h2><p>{item.description}</p><Link href={item.href} className="primary-button">{item.action} <ArrowRight size={15} /></Link></div></div>;
}
