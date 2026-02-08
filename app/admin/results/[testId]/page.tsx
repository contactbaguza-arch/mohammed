import AdminShell from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createSupabaseServerClient } from "@/lib/supabase/serverClient";
import { getSessionProfile } from "@/lib/supabase/profile";

export default async function ResultsPage({ params }: { params: { testId: string } }) {
  const supabase = createSupabaseServerClient();
  const session = await getSessionProfile();

  const { data: results } = await supabase
    .from("test_attempts")
    .select("id, score_percent, recommendation, student_id, profiles(full_name)")
    .eq("test_id", params.testId)
    .eq("profiles.school_id", session?.profile.school_id ?? "");

  return (
    <AdminShell>
      <div className="space-y-6">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Test ID: {params.testId}</p>
            <h2 className="text-2xl font-semibold text-slate-900">Results</h2>
          </div>
          <a href={`/api/admin/tests/${params.testId}/export.csv`}>
            <Button type="button" className="bg-white text-slate-700 border border-slate-200">
              Export CSV
            </Button>
          </a>
        </header>
        <div className="rounded-lg border border-slate-200 bg-white">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Score</TableHead>
                <TableHead>Recommendation</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(results ?? []).length === 0 ? (
                <TableRow>
                  <TableCell colSpan={3} className="text-center text-slate-500">
                    No attempts yet.
                  </TableCell>
                </TableRow>
              ) : (
                (results ?? []).map((result) => (
                  <TableRow key={result.id}>
                    <TableCell>{result.profiles?.full_name ?? result.student_id}</TableCell>
                    <TableCell>{result.score_percent ?? 0}%</TableCell>
                    <TableCell className="uppercase">{result.recommendation ?? "-"}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </AdminShell>
  );
}
