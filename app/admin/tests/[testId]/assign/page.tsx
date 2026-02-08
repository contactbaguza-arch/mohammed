import AdminShell from "@/components/admin/AdminShell";
import AssignStudentsClient from "@/components/admin/AssignStudentsClient";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";
import { getSessionProfile } from "@/lib/supabase/profile";

export default async function AssignStudentsPage({ params }: { params: { testId: string } }) {
  const supabase = createSupabaseServerClient();
  const session = await getSessionProfile();
  const { data: students } = await supabase
    .from("profiles")
    .select("id, full_name, preferred_lang")
    .eq("role", "student")
    .eq("school_id", session?.profile.school_id ?? "");

  const mappedStudents = (students ?? []).map((student) => ({
    id: student.id,
    full_name: student.full_name,
    preferred_lang: student.preferred_lang,
    email: null,
  }));

  return (
    <AdminShell>
      <div className="space-y-6">
        <header>
          <p className="text-sm text-slate-500">Test ID: {params.testId}</p>
          <h2 className="text-2xl font-semibold text-slate-900">Assign students</h2>
        </header>
        <AssignStudentsClient testId={params.testId} students={mappedStudents} />
      </div>
    </AdminShell>
  );
}
