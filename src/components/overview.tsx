import Link from "next/link";
import { ArrowRight, Bot, MessageCircle, Settings2, ShieldCheck } from "lucide-react";

const steps = [
  { number: "01", title: "Biznes maʼlumotini kiriting", description: "Nom, mahsulotlar, narxlar, ish vaqti va qoidalarni yozing.", href: "/admin", icon: Settings2 },
  { number: "02", title: "Telegram yoki Instagramni ulang", description: "Mijozlardan kelgan xabarlar umumiy xabarlarga tushadi.", href: "/channels", icon: MessageCircle },
  { number: "03", title: "AI yordamchini yoqing", description: "Yordamchi faqat siz kiritgan maʼlumotlar asosida javob beradi.", href: "/admin", icon: Bot },
];

export function Overview() {
  return <div className="simple-home"><div className="home-welcome"><div className="eyebrow"><span className="eyebrow-dot" /> BIZNES BOSHQARUVI</div><h1>Sell AI’ga xush kelibsiz</h1><p>Avval biznes maʼlumotini kiriting. Keyin Telegram yoki Instagramni ulab, AI yordamchini sozlang.</p><Link href="/admin" className="primary-button">Admin panelni ochish <ArrowRight size={15} /></Link></div><div className="home-notice"><ShieldCheck size={18} /><span><b>AI hozircha biznes maʼlumotini kutmoqda</b><small>Maʼlumotni kiritib saqlamaguningizcha mijozlarga avtomatik javob berilmaydi.</small></span></div><div className="setup-title"><h2>Ishni boshlash</h2><span>3 ta oddiy qadam</span></div><div className="setup-grid">{steps.map(({ number, title, description, href, icon: Icon }) => <Link href={href} className="setup-card" key={number}><div className="setup-card-top"><span className="setup-icon"><Icon size={18} /></span><span className="setup-number">{number}</span></div><h3>{title}</h3><p>{description}</p><span className="setup-link">Ochish <ArrowRight size={14} /></span></Link>)}</div><p className="home-footnote">Bosh sahifadagi demo raqamlar olib tashlandi. Haqiqiy xabarlar “Xabarlar” bo‘limida ko‘rinadi.</p></div>;
}
