"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export default function PublishTestButton({ testId, isPublished }: { testId: string; isPublished: boolean }) {
  const [loading, setLoading] = useState(false);
  const [published, setPublished] = useState(isPublished);

  const publish = async () => {
    setLoading(true);
    const response = await fetch(`/api/admin/tests/${testId}/publish`, { method: "POST" });
    if (response.ok) {
      setPublished(true);
    }
    setLoading(false);
  };

  return (
    <Button type="button" onClick={publish} disabled={loading || published}>
      {published ? "Published" : loading ? "Publishing..." : "Publish"}
    </Button>
  );
}
