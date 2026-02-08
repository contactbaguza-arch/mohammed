import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

function toCsv(rows: Array<Record<string, string | number | null>>) {
  const headers = Object.keys(rows[0] ?? {});
  const escape = (value: string | number | null) => {
    if (value === null) return "";
    const stringValue = String(value).replace(/"/g, '""');
    return `"${stringValue}"`;
  };

  return [headers.join(","), ...rows.map((row) => headers.map((h) => escape(row[h])).join(","))].join(
    "\n"
  );
}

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

  const rows = (data ?? []).map((row) => ({
    attempt_id: row.id,
    student_id: row.student_id,
    student_name: row.profiles?.full_name ?? "",
    score_percent: row.score_percent,
    recommendation: row.recommendation,
  }));

  const csv = toCsv(rows);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename=results-${params.testId}.csv`,
    },
  });
}
