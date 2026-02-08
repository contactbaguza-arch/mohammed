import AssignedTestCard from "@/components/student/AssignedTestCard";
import LanguageToggle from "@/components/LanguageToggle";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";
import { getSessionProfile } from "@/lib/supabase/profile";
import { getPreferredLanguage } from "@/lib/i18n/preferences";

export default async function StudentHomePage() {
  const session = await getSessionProfile();
  const supabase = createSupabaseServerClient();
  const lang = await getPreferredLanguage();

  const { data: assignments } = await supabase
    .from("test_assignments")
    .select("id, tests(title, duration_seconds, language)")
    .eq("student_id", session?.profile.id ?? "");

  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-500">Student</p>
          <h1 className="text-2xl font-semibold text-slate-900">Assigned tests</h1>
          <p className="text-sm text-slate-600">Start when you are ready. Timer begins on start.</p>
        </div>
        <LanguageToggle current={lang} />
      </header>
      <section className="mt-6 grid gap-4">
        {(assignments ?? []).length === 0 ? (
          <p className="text-sm text-slate-500">No tests assigned yet.</p>
        ) : (
          (assignments ?? []).map((assignment) => (
            <AssignedTestCard
              key={assignment.id}
              assignmentId={assignment.id}
              title={assignment.tests?.title ?? "Untitled test"}
              durationSeconds={assignment.tests?.duration_seconds ?? 0}
              language={(assignment.tests?.language ?? "fr") as "ar" | "fr"}
            />
          ))
        )}
      </section>
    </main>
  );
}
