import "@/styles/globals.css";
import type { Metadata } from "next";
import { getPreferredLanguage } from "@/lib/i18n/preferences";

export const metadata: Metadata = {
  title: "Cognitive Skills / Readiness Assessment",
  description: "School readiness testing for Moroccan schools.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const lang = await getPreferredLanguage();

  return (
    <html lang={lang} dir={lang === "ar" ? "rtl" : "ltr"}>
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
