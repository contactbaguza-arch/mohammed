import "server-only";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";
import type { Language } from "@/lib/i18n";

export async function getPreferredLanguage(): Promise<Language> {
  const cookieLang = cookies().get("lang")?.value as Language | undefined;
  if (cookieLang) {
    return cookieLang;
  }

  const supabase = createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return "fr";
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("preferred_lang")
    .eq("id", user.id)
    .single();

  return (profile?.preferred_lang as Language) ?? "fr";
}
