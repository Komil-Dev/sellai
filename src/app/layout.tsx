import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sell AI — biznes yordamchisi",
  description: "Telegram va Instagram xabarlari uchun o‘zbek tilidagi biznes yordamchisi.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
