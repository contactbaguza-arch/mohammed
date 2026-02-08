import AdminShell from "@/components/admin/AdminShell";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";
import { getSessionProfile } from "@/lib/supabase/profile";
import QuestionEditor from "@/components/admin/QuestionEditor";
import PublishTestButton from "@/components/admin/PublishTestButton";

export default async function TestEditorPage({ params }: { params: { testId: string } }) {
  const supabase = createSupabaseServerClient();
  const session = await getSessionProfile();
  const { data: test } = await supabase
    .from("tests")
    .select("id, title, language, duration_seconds, pass_score_percent, is_published")
    .eq("id", params.testId)
    .eq("school_id", session?.profile.school_id ?? "")
    .single();

  const { data: questions } = await supabase
    .from("questions")
    .select("id, prompt, points, order_index")
    .eq("test_id", params.testId)
    .order("order_index");

  if (!test) {
    return (
      <AdminShell>
        <p className="text-sm text-slate-500">Test not found.</p>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Test ID: {params.testId}</p>
            <h2 className="text-2xl font-semibold text-slate-900">{test.title}</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <PublishTestButton testId={params.testId} isPublished={test.is_published} />
            <Link
              href={`/admin/tests/${params.testId}/assign`}
              className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
            >
              Assign students
            </Link>
          </div>
        </header>
        <div className="grid gap-4 lg:grid-cols-3">
          <Card className="space-y-2">
            <h3 className="text-lg font-semibold">Settings</h3>
            <p className="text-sm text-slate-600">
              {test.language.toUpperCase()} · {Math.ceil(test.duration_seconds / 60)} min · Pass at {test.pass_score_percent}%
            </p>
            <button className="text-sm font-semibold text-slate-900">Edit settings →</button>
          </Card>
          <Card className="space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Questions</h3>
              <QuestionEditor testId={params.testId} />
            </div>
            <ul className="space-y-3 text-sm text-slate-600">
              {(questions ?? []).length === 0 ? (
                <li>No questions yet.</li>
              ) : (
                (questions ?? []).map((question, index) => (
                  <li key={question.id}>
                    {index + 1}. {question.prompt} ({question.points} pt)
                  </li>
                ))
              )}
            </ul>
          </Card>
        </div>
      </div>
    </AdminShell>
  );
}
