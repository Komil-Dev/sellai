import { notFound } from "next/navigation";
import { Shell } from "@/components/shell";
import { SectionPage, sectionKeys } from "@/components/section-page";
import { InboxPanel } from "@/components/inbox-panel";

const slug = (section: string) => section.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");

export function generateStaticParams() { return sectionKeys.map((section) => ({ section: slug(section) })); }

export default async function Section({ params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;
  const page = sectionKeys.find((key) => slug(key) === section);
  if (!page) notFound();
  return <Shell active={page}>{page === "Inbox" ? <InboxPanel /> : <SectionPage section={page} />}</Shell>;
}
