import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

export async function POST(request: Request, { params }: { params: { testId: string } }) {
  const guard = await requireAdmin();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const body = await request.json();
  const { prompt, promptImageUrl, points, options } = body as {
    prompt: string;
    promptImageUrl: string | null;
    points: number;
    options: { label: string; isCorrect: boolean }[];
  };

  const correctCount = options.filter((option) => option.isCorrect).length;
  if (correctCount !== 1) {
    return NextResponse.json({ error: "Exactly one option must be correct." }, { status: 400 });
  }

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

  const { data: lastQuestion } = await supabase
    .from("questions")
    .select("order_index")
    .eq("test_id", params.testId)
    .order("order_index", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data: question, error: questionError } = await supabase
    .from("questions")
    .insert({
      test_id: params.testId,
      prompt,
      prompt_image_url: promptImageUrl,
      points,
      order_index: (lastQuestion?.order_index ?? 0) + 1,
    })
    .select("id")
    .single();

  if (questionError || !question) {
    return NextResponse.json({ error: questionError?.message ?? "Failed to create question" }, { status: 400 });
  }

  const { error: optionsError } = await supabase.from("question_options").insert(
    options.map((option, index) => ({
      question_id: question.id,
      label: option.label,
      is_correct: option.isCorrect,
      order_index: index,
    }))
  );

  if (optionsError) {
    return NextResponse.json({ error: optionsError.message }, { status: 400 });
  }

  return NextResponse.json({ questionId: question.id });
}
