import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/routeAuth";
import { createSupabaseAdminClient } from "@/lib/supabase/adminClient";

async function ensureQuestionAccess(questionId: string, schoolId: string) {
  const supabase = createSupabaseAdminClient();
  const { data, error } = await supabase
    .from("questions")
    .select("id, tests!inner(school_id)")
    .eq("id", questionId)
    .eq("tests.school_id", schoolId)
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}

export async function PATCH(request: Request, { params }: { params: { questionId: string } }) {
  const guard = await requireAdmin();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const updates = await request.json();
  const access = await ensureQuestionAccess(params.questionId, guard.profile.school_id ?? "");
  if (!access) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase
    .from("questions")
    .update({
      prompt: updates.prompt,
      prompt_image_url: updates.promptImageUrl,
      points: updates.points,
      order_index: updates.orderIndex,
    })
    .eq("id", params.questionId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(_request: Request, { params }: { params: { questionId: string } }) {
  const guard = await requireAdmin();
  if ("error" in guard) {
    return NextResponse.json({ error: guard.error }, { status: 401 });
  }

  const access = await ensureQuestionAccess(params.questionId, guard.profile.school_id ?? "");
  if (!access) {
    return NextResponse.json({ error: "Question not found" }, { status: 404 });
  }

  const supabase = createSupabaseAdminClient();
  const { error } = await supabase.from("questions")
    .delete()
    .eq("id", params.questionId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
