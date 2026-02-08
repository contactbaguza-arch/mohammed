import Link from "next/link";
import type { ReactNode } from "react";
import LanguageToggle from "@/components/LanguageToggle";
import { getPreferredLanguage } from "@/lib/i18n/preferences";
import { getDictionary } from "@/lib/i18n";

const navItems = [
  { href: "/admin/tests", key: "tests" },
  { href: "/admin/results/sample", key: "results" },
];

export default async function AdminShell({ children }: { children: ReactNode }) {
  const lang = await getPreferredLanguage();
  const dict = getDictionary(lang);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">Admin</p>
            <h1 className="text-lg font-semibold">{dict.appName}</h1>
          </div>
          <LanguageToggle current={lang} />
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl gap-6 px-6 py-8">
        <aside className="w-56 space-y-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="block rounded-md px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              {dict[item.key as keyof typeof dict] ?? item.key}
            </Link>
          ))}
        </aside>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
