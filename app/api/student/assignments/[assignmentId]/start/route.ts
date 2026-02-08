import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function POST(
  _request: Request,
  { params }: { params: { assignmentId: string } }
) {
  const guard = await requireStudent();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: assignment, error: assignmentError } = await supabase
    .from("test_assignments")
    .select("id, student_id, test_id, max_attempts, tests(duration_seconds, is_published)")
    .eq("id", params.assignmentId)
    .single();

  if (assignmentError || !assignment) {
    return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
  }

  if (assignment.student_id !== guard.profile.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (!assignment.tests?.is_published) {
    return NextResponse.json({ error: "Test not published" }, { status: 400 });
  }

  const { count: attemptCount } = await supabase
    .from("test_attempts")
    .select("id", { count: "exact", head: true })
    .eq("assignment_id", assignment.id);

  if (attemptCount !== null && attemptCount >= assignment.max_attempts) {
    return NextResponse.json({ error: "Maximum attempts reached" }, { status: 400 });
  }

  const startedAt = new Date();
  const { data: attempt, error: attemptError } = await supabase
    .from("test_attempts")
    .insert({
      assignment_id: assignment.id,
      student_id: guard.profile.id,
      test_id: assignment.test_id,
      started_at: startedAt.toISOString(),
    })
    .select("id")
    .single();

  if (attemptError || !attempt) {
    return NextResponse.json({ error: attemptError?.message ?? "Failed to start attempt" }, { status: 400 });
  }

  const endsAt = new Date(startedAt.getTime() + assignment.tests.duration_seconds * 1000);

  return NextResponse.json({ attemptId: attempt.id, endsAt: endsAt.toISOString() });
}
