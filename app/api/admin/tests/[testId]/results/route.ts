import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function GET(_request: Request, { params }: { params: { testId: string } }) {
  const guard = await requireAdmin();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("test_attempts")
    .select("id, score_percent, recommendation, student_id, profiles(full_name)")
    .eq("test_id", params.testId)
    .eq("profiles.school_id", guard.profile.school_id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const results = (data ?? []).map((row) => ({
    attemptId: row.id,
    studentId: row.student_id,
    studentName: row.profiles?.full_name ?? "",
    scorePercent: row.score_percent,
    recommendation: row.recommendation,
  }));

  return NextResponse.json({ results });
}
