import Link from "next/link";
import LanguageToggle from "@/components/LanguageToggle";
import { getPreferredLanguage } from "@/lib/i18n/preferences";
import { getDictionary } from "@/lib/i18n";

export default async function HomePage() {
  const lang = await getPreferredLanguage();
  const dict = getDictionary(lang);

  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <header className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-500">Morocco MVP</p>
          <LanguageToggle current={lang} />
        </div>
        <h1 className="text-3xl font-bold text-slate-900">{dict.appName}</h1>
        <p className="text-slate-600">
          Admins can build timed readiness tests, assign students, and export results in Arabic
          and French.
        </p>
      </header>
      <section className="mt-10 grid gap-4 sm:grid-cols-2">
        <Link
          href="/login"
          className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300"
        >
          <h2 className="text-lg font-semibold">Login</h2>
          <p className="text-sm text-slate-600">Admins and students access their dashboards.</p>
        </Link>
        <Link
          href="/admin"
          className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm transition hover:border-slate-300"
        >
          <h2 className="text-lg font-semibold">Admin Dashboard</h2>
          <p className="text-sm text-slate-600">Create tests, assign students, view reports.</p>
        </Link>
      </section>
    </main>
  );
}
