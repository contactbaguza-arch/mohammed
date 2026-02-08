import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function GET(_request: Request, { params }: { params: { attemptId: string } }) {
  const guard = await requireStudent();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: attempt, error: attemptError } = await supabase
    .from("test_attempts")
    .select("id, student_id, test_id, started_at, tests(title, language, duration_seconds)")
    .eq("id", params.attemptId)
    .single();

  if (attemptError || !attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  if (attempt.student_id !== guard.profile.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { data: questions, error: questionsError } = await supabase
    .from("questions")
    .select("id, prompt, prompt_image_url, points, order_index, question_options(id, label, order_index)")
    .eq("test_id", attempt.test_id)
    .order("order_index");

  if (questionsError) {
    return NextResponse.json({ error: questionsError.message }, { status: 400 });
  }

  return NextResponse.json({
    attempt: {
      id: attempt.id,
      startedAt: attempt.started_at,
      title: attempt.tests?.title,
      language: attempt.tests?.language,
      durationSeconds: attempt.tests?.duration_seconds,
    },
    questions: (questions ?? []).map((question) => ({
      id: question.id,
      prompt: question.prompt,
      promptImageUrl: question.prompt_image_url,
      points: question.points,
      orderIndex: question.order_index,
      options: (question.question_options ?? []).map((option) => ({
        id: option.id,
        label: option.label,
        orderIndex: option.order_index,
      })),
    })),
  });
}
