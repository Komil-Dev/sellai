"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Command, LayoutDashboard, Menu, MessageCircle, Radio, Settings2, type LucideIcon } from "lucide-react";

type NavigationItem = { name: string; title: string; icon: LucideIcon; href: string };
type NavigationGroup = { label: string; items: NavigationItem[] };
const titles: Record<string, string> = { Overview: "Bosh sahifa", Inbox: "Xabarlar", "Products & Services": "Mahsulotlar", Channels: "Kanallar", Settings: "Admin panel" };
const groups: NavigationGroup[] = [
  { label: "ASOSIY", items: [{ name: "Overview", title: titles.Overview, icon: LayoutDashboard, href: "/" }, { name: "Inbox", title: titles.Inbox, icon: MessageCircle, href: "/inbox" }, { name: "Products & Services", title: titles["Products & Services"], icon: Radio, href: "/products-and-services" }, { name: "Channels", title: titles.Channels, icon: Radio, href: "/channels" }] },
  { label: "SOZLAMALAR", items: [{ name: "Settings", title: titles.Settings, icon: Settings2, href: "/admin" }] },
];

export function Shell({ children, active }: { children: React.ReactNode; active: string }) {
  const [open, setOpen] = useState(false);
  const [workspaceName, setWorkspaceName] = useState("Mening biznesim");
  useEffect(() => { fetch("/api/business", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((result) => { if (result?.business?.name) setWorkspaceName(result.business.name); }).catch(() => undefined); }, []);
  return <div className="app-shell">
    <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
      <Link href="/" className="brand"><span className="brand-mark"><Command size={19} strokeWidth={2.5} /></span><span>sell<span className="brand-ai">ai</span></span></Link>
      <div className="workspace-switch"><span className="workspace-avatar">{workspaceName.slice(0, 1).toUpperCase()}</span><span className="workspace-copy"><b>{workspaceName}</b><small>Bitta biznes</small></span></div>
      <div className="nav-groups">{groups.map((group) => <div className="nav-group" key={group.label}><p className="nav-label">{group.label}</p>{group.items.map(({ name, title, icon: Icon, href }) => <Link href={href} key={name} onClick={() => setOpen(false)} className={`nav-item ${active === name ? "nav-active" : ""}`}><Icon size={17} strokeWidth={1.8} /><span>{title}</span></Link>)}</div>)}</div>
      <div className="sidebar-bottom"><div className="usage-card"><div className="usage-top"><span>AI holati</span><span>Sozlanadi</span></div><p className="sidebar-hint">Biznes maʼlumotini admin panelida kiriting.</p><Link href="/admin">Admin panel <ArrowUpRight size={13} /></Link></div><div className="profile-row"><div className="profile-avatar">A</div><div className="profile-copy"><b>Administrator</b><small>Biznes egasi</small></div></div></div>
    </aside>
    {open && <button className="mobile-scrim" onClick={() => setOpen(false)} aria-label="Menyuni yopish" />}
    <main className="main-area"><header className="topbar"><button className="mobile-menu icon-button" aria-label="Menyuni ochish" onClick={() => setOpen(true)}><Menu size={19} /></button><div className="breadcrumbs"><span>{workspaceName}</span><span className="crumb-slash">/</span><b>{titles[active] ?? active}</b></div><div className="topbar-actions"><span className="top-language">O‘zbekcha</span><div className="top-avatar">A</div></div></header><div className="page-scroll">{children}</div></main>
  </div>;
}
