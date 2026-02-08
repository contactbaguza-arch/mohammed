import AdminShell from "@/components/admin/AdminShell";
import Link from "next/link";

export default function AdminHomePage() {
  return (
    <AdminShell>
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold text-slate-900">Welcome, School Admin</h2>
        <p className="text-slate-600">
          Manage readiness tests, assign students, and review results.
        </p>
        <div className="flex gap-3">
          <Link
            href="/admin/tests"
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            View tests
          </Link>
          <Link
            href="/admin/tests/new"
            className="rounded-md border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700"
          >
            Create test
          </Link>
        </div>
      </section>
    </AdminShell>
  );
}
