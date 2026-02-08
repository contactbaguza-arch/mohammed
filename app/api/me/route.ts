import { NextResponse } from "next/server";
import { requireProfile } from "@/lib/supabase/routeAuth";

export async function GET() {
  const result = await requireProfile();
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: 401 });
  }

  const profile = result.profile;

  return NextResponse.json({
    id: profile.id,
    role: profile.role,
    schoolId: profile.school_id,
    preferredLang: profile.preferred_lang,
  });
}
