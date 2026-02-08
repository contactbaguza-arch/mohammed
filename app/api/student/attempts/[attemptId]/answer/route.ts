import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function POST(request: Request, { params }: { params: { attemptId: string } }) {
  const guard = await requireStudent();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const body = await request.json();
  const { questionId, selectedOptionId } = body as {
    questionId: string;
    selectedOptionId: string;
  };

  const supabase = createSupabaseAdminClient();
  const { data: attempt, error: attemptError } = await supabase
    .from("test_attempts")
    .select("id, student_id, status")
    .eq("id", params.attemptId)
    .single();

  if (attemptError || !attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  if (attempt.student_id !== guard.profile.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (attempt.status !== "in_progress") {
    return NextResponse.json({ error: "Attempt not active" }, { status: 400 });
  }

  const { data: question } = await supabase
    .from("questions")
    .select("id, test_id")
    .eq("id", questionId)
    .single();

  if (!question || question.test_id !== attempt.test_id) {
    return NextResponse.json({ error: "Invalid question" }, { status: 400 });
  }

  const { data: option } = await supabase
    .from("question_options")
    .select("id, question_id")
    .eq("id", selectedOptionId)
    .single();

  if (!option || option.question_id !== questionId) {
    return NextResponse.json({ error: "Invalid option" }, { status: 400 });
  }

  const { error } = await supabase
    .from("answers")
    .upsert(
      {
        attempt_id: attempt.id,
        question_id: questionId,
        selected_option_id: selectedOptionId,
      },
      { onConflict: "attempt_id,question_id" }
    );

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
