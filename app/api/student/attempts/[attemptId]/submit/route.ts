import { NextResponse } from "next/server";
import { requireStudent } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function POST(_request: Request, { params }: { params: { attemptId: string } }) {
  const guard = await requireStudent();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const supabase = createSupabaseAdminClient();
  const { data: attempt, error: attemptError } = await supabase
    .from("test_attempts")
    .select(
      "id, student_id, status, started_at, test_id, score_percent, recommendation, tests(duration_seconds, pass_score_percent)"
    )
    .eq("id", params.attemptId)
    .single();

  if (attemptError || !attempt) {
    return NextResponse.json({ error: "Attempt not found" }, { status: 404 });
  }

  if (attempt.student_id !== guard.profile.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  if (attempt.status !== "in_progress") {
    return NextResponse.json({
      scorePercent: attempt.score_percent,
      recommendation: attempt.recommendation,
      status: attempt.status,
    });
  }

  const { data: questions, error: questionsError } = await supabase
    .from("questions")
    .select("id, points, question_options(id, is_correct)")
    .eq("test_id", attempt.test_id);

  if (questionsError) {
    return NextResponse.json({ error: questionsError.message }, { status: 400 });
  }

  const { data: answers, error: answersError } = await supabase
    .from("answers")
    .select("question_id, selected_option_id")
    .eq("attempt_id", attempt.id);

  if (answersError) {
    return NextResponse.json({ error: answersError.message }, { status: 400 });
  }

  const answerMap = new Map(answers?.map((answer) => [answer.question_id, answer.selected_option_id]));

  const totalPoints = (questions ?? []).reduce((sum, question) => sum + (question.points ?? 0), 0);
  let scorePoints = 0;

  for (const question of questions ?? []) {
    const selected = answerMap.get(question.id);
    const correctOption = question.question_options?.find((option) => option.is_correct);
    if (selected && correctOption && selected === correctOption.id) {
      scorePoints += question.points ?? 0;
    }
  }

  const scorePercent = totalPoints > 0 ? Math.floor((scorePoints / totalPoints) * 100) : 0;
  const recommendation =
    scorePercent >= (attempt.tests?.pass_score_percent ?? 0) ? "pass" : "fail";

  const startedAt = attempt.started_at ? new Date(attempt.started_at) : new Date();
  const endsAt = new Date(startedAt.getTime() + (attempt.tests?.duration_seconds ?? 0) * 1000);
  const now = new Date();
  const status = now > endsAt ? "expired" : "submitted";

  const { error: updateError } = await supabase
    .from("test_attempts")
    .update({
      ended_at: now.toISOString(),
      status,
      score_points: scorePoints,
      score_percent: scorePercent,
      recommendation,
    })
    .eq("id", attempt.id);

  if (updateError) {
    return NextResponse.json({ error: updateError.message }, { status: 400 });
  }

  return NextResponse.json({ scorePercent, recommendation, status });
}
