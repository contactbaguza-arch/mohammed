import AdminShell from "@/components/admin/AdminShell";
import CreateTestForm from "@/components/admin/CreateTestForm";

export default function NewTestPage() {
  return (
    <AdminShell>
      <div className="space-y-6">
        <header>
          <h2 className="text-2xl font-semibold text-slate-900">Create test</h2>
          <p className="text-sm text-slate-600">Define timing, language, and pass score.</p>
        </header>
        <CreateTestForm />
      </div>
    </AdminShell>
  );
}
