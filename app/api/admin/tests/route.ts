import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function POST(request: Request) {
  const guard = await requireAdmin();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const body = await request.json();
  const { title, language, durationSeconds, passScorePercent } = body as {
    title: string;
    language: "ar" | "fr";
    durationSeconds: number;
    passScorePercent: number;
  };

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("tests")
    .insert({
      school_id: guard.profile.school_id,
      title,
      language,
      duration_seconds: durationSeconds,
      pass_score_percent: passScorePercent,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ testId: data.id });
}
