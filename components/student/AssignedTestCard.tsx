import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface AssignedTestCardProps {
  title: string;
  assignmentId: string;
  durationSeconds: number;
  language: "ar" | "fr";
}

export default function AssignedTestCard({
  title,
  assignmentId,
  durationSeconds,
  language,
}: AssignedTestCardProps) {
  return (
    <Card className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase text-slate-600">
          {language}
        </span>
      </div>
      <p className="text-sm text-slate-600">Duration: {Math.ceil(durationSeconds / 60)} minutes</p>
      <Link href={`/student/assignments/${assignmentId}`}>
        <Button type="button" className="bg-white text-slate-700 border border-slate-200">
          Start test →
        </Button>
      </Link>
    </Card>
  );
}
