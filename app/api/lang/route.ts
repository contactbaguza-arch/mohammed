import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { requireProfile } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function POST(request: Request) {
  const body = await request.json();
  const { lang } = body as { lang: "ar" | "fr" };

  if (lang !== "ar" && lang !== "fr") {
    return NextResponse.json({ error: "Unsupported language" }, { status: 400 });
  }

  cookies().set("lang", lang, { path: "/", sameSite: "lax" });

  const result = await requireProfile();
  if ("error" in result) {
    return NextResponse.json({ ok: true, lang });
  }

  const supabase = createSupabaseAdminClient();
  await supabase
    .from("profiles")
    .update({ preferred_lang: lang })
    .eq("id", result.profile.id);

  return NextResponse.json({ ok: true, lang });
}
