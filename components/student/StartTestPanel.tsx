"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

interface StartTestPanelProps {
  assignmentId: string;
}

export default function StartTestPanel({ assignmentId }: StartTestPanelProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const startTest = async () => {
    setLoading(true);
    setError(null);

    const response = await fetch(`/api/student/assignments/${assignmentId}/start`, {
      method: "POST",
    });

    const data = await response.json();

    if (!response.ok) {
      setError(data.error ?? "Failed to start test.");
      setLoading(false);
      return;
    }

    window.location.href = `/student/attempts/${data.attemptId}`;
  };

  return (
    <div className="space-y-3">
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <Button onClick={startTest} disabled={loading}>
        {loading ? "Starting..." : "Start test"}
      </Button>
    </div>
  );
}
