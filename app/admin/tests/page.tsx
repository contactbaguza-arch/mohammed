import AdminShell from "@/components/admin/AdminShell";
import { Card } from "@/components/ui/card";
import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";
import { getSessionProfile } from "@/lib/supabase/profile";

export default async function TestListPage() {
  const supabase = createSupabaseServerClient();
  const session = await getSessionProfile();
  const { data: tests } = await supabase
    .from("tests")
    .select("id, title, language, duration_seconds, pass_score_percent, is_published")
    .eq("school_id", session?.profile.school_id ?? "")
    .order("created_at", { ascending: false });

  return (
    <AdminShell>
      <div className="space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-semibold text-slate-900">Tests</h2>
            <p className="text-sm text-slate-600">Create and publish readiness tests.</p>
          </div>
          <Link
            href="/admin/tests/new"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            New test
          </Link>
        </header>
        <div className="grid gap-4">
          {(tests ?? []).length === 0 ? (
            <Card>
              <p className="text-sm text-slate-600">No tests created yet.</p>
            </Card>
          ) : (
            (tests ?? []).map((test) => (
              <Card key={test.id} className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-slate-900">{test.title}</h3>
                  <p className="text-sm text-slate-600">
                    {test.language.toUpperCase()} · {Math.ceil(test.duration_seconds / 60)} min · Pass at {" "}
                    {test.pass_score_percent}%
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {test.is_published ? "Published" : "Draft"}
                  </span>
                  <Link
                    href={`/admin/tests/${test.id}`}
                    className="text-sm font-semibold text-slate-900"
                  >
                    Manage →
                  </Link>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </AdminShell>
  );
}
