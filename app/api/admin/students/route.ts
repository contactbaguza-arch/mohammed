import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const body = await request.json();
  const { fullName, email, tempPassword, preferredLang } = body as {
    fullName: string;
    email: string;
    tempPassword: string;
    preferredLang: "ar" | "fr";
  };

  const supabase = createSupabaseAdminClient();
  const { data: userData, error: userError } = await supabase.auth.admin.createUser({
    email,
    password: tempPassword,
    email_confirm: true,
  });

  if (userError || !userData.user) {
    return NextResponse.json({ error: userError?.message ?? "Failed to create user" }, { status: 400 });
  }

  const { error: profileError } = await supabase.from("profiles").upsert({
    id: userData.user.id,
    role: "student",
    school_id: guard.profile.school_id,
    full_name: fullName,
    preferred_lang: preferredLang,
  });

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 400 });
  }

  return NextResponse.json({ studentId: userData.user.id });
}
