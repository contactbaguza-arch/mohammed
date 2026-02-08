import StartTestPanel from "@/components/student/StartTestPanel";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";

export default async function PreTestStartPage({ params }: { params: { assignmentId: string } }) {
  const supabase = createSupabaseServerClient();
  const { data: assignment } = await supabase
    .from("test_assignments")
    .select("id, tests(title, duration_seconds)")
    .eq("id", params.assignmentId)
    .single();

  if (!assignment) {
    return (
      <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-12">
        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
          <p className="text-sm text-slate-500">Assignment not found.</p>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-6 py-12">
      <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm text-slate-500">Assignment ID: {params.assignmentId}</p>
        <h1 className="mt-2 text-2xl font-semibold text-slate-900">
          {assignment.tests?.title ?? "Cognitive Skills / Readiness Assessment"}
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          You will have {Math.ceil((assignment.tests?.duration_seconds ?? 1800) / 60)} minutes to answer all questions. The timer starts when you click start.
        </p>
        <div className="mt-6">
          <StartTestPanel assignmentId={params.assignmentId} />
        </div>
      </div>
    </main>
  );
}
