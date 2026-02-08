import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function POST(request: Request, { params }: { params: { testId: string } }) {
  const guard = await requireAdmin();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const body = await request.json();
  const { studentIds, canRetake, maxAttempts } = body as {
    studentIds: string[];
    canRetake: boolean;
    maxAttempts: number;
  };

  const supabase = createSupabaseAdminClient();
  const { data: test, error: testError } = await supabase
    .from("tests")
    .select("id")
    .eq("id", params.testId)
    .eq("school_id", guard.profile.school_id)
    .single();

  if (testError || !test) {
    return NextResponse.json({ error: "Test not found" }, { status: 404 });
  }

  const { data: students } = await supabase
    .from("profiles")
    .select("id")
    .in("id", studentIds)
    .eq("school_id", guard.profile.school_id)
    .eq("role", "student");

  const validStudentIds = new Set((students ?? []).map((student) => student.id));
  const invalidIds = studentIds.filter((id) => !validStudentIds.has(id));
  if (invalidIds.length > 0) {
    return NextResponse.json({ error: "Some students are not in this school." }, { status: 400 });
  }

  const payload = studentIds.map((studentId) => ({
    test_id: params.testId,
    student_id: studentId,
    can_retake: canRetake,
    max_attempts: maxAttempts,
  }));

  const { error } = await supabase.from("test_assignments").upsert(payload, {
    onConflict: "test_id,student_id",
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, assigned: studentIds.length });
}
