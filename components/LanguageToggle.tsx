"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import type { Language } from "@/lib/i18n";

const options: Language[] = ["fr", "ar"];

export default function LanguageToggle({ current }: { current: Language }) {
  const [isPending, startTransition] = useTransition();

  const setLanguage = (lang: Language) => {
    startTransition(async () => {
      await fetch("/api/lang", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lang }),
      });
      window.location.reload();
    });
  };

  return (
    <div className="flex items-center gap-2">
      {options.map((lang) => (
        <Button
          key={lang}
          type="button"
          className={
            lang === current
              ? "bg-slate-900"
              : "bg-white text-slate-700 border border-slate-200"
          }
          disabled={isPending}
          onClick={() => setLanguage(lang)}
        >
          {lang.toUpperCase()}
        </Button>
      ))}
    </div>
  );
}
