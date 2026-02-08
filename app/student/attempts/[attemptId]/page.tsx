import TestRunner from "@/components/student/TestRunner";

export default function TestRunnerPage({ params }: { params: { attemptId: string } }) {
  return (
    <main className="mx-auto max-w-4xl px-6 py-12">
      <TestRunner attemptId={params.attemptId} />
    </main>
  );
}
