import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function PATCH(request: Request, { params }: { params: { testId: string } }) {
  const guard = await requireAdmin();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const updates = await request.json();
  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("tests")
    .update({
      title: updates.title,
      language: updates.language,
      duration_seconds: updates.durationSeconds,
      pass_score_percent: updates.passScorePercent,
      is_published: updates.isPublished,
    })
    .eq("id", params.testId)
    .eq("school_id", guard.profile.school_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
