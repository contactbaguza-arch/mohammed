import { ar } from "@/lib/i18n/ar";
import { fr } from "@/lib/i18n/fr";

export type Language = "ar" | "fr";

const dictionaries = { ar, fr };

export function getDictionary(lang: Language) {
  return dictionaries[lang] ?? fr;
}
