"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function CreateTestForm() {
  const [form, setForm] = useState({
    title: "Cognitive Skills / Readiness Assessment",
    language: "fr",
    durationSeconds: 1800,
    passScorePercent: 70,
  });
  const [message, setMessage] = useState<string | null>(null);

  const submit = async () => {
    setMessage(null);
    const response = await fetch("/api/admin/tests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        language: form.language,
        durationSeconds: Number(form.durationSeconds),
        passScorePercent: Number(form.passScorePercent),
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error ?? "Failed to create test.");
      return;
    }
    window.location.href = `/admin/tests/${payload.testId}`;
  };

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="text-sm text-slate-600">Title</label>
          <Input
            className="mt-1"
            value={form.title}
            onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
          />
        </div>
        <div>
          <label className="text-sm text-slate-600">Language</label>
          <select
            className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
            value={form.language}
            onChange={(event) => setForm((prev) => ({ ...prev, language: event.target.value }))}
          >
            <option value="fr">French</option>
            <option value="ar">Arabic</option>
          </select>
        </div>
        <div>
          <label className="text-sm text-slate-600">Duration (seconds)</label>
          <Input
            className="mt-1"
            type="number"
            value={form.durationSeconds}
            onChange={(event) => setForm((prev) => ({ ...prev, durationSeconds: Number(event.target.value) }))}
          />
        </div>
        <div>
          <label className="text-sm text-slate-600">Pass score (%)</label>
          <Input
            className="mt-1"
            type="number"
            value={form.passScorePercent}
            onChange={(event) => setForm((prev) => ({ ...prev, passScorePercent: Number(event.target.value) }))}
          />
        </div>
      </div>
      {message && <p className="mt-3 text-sm text-rose-600">{message}</p>}
      <div className="mt-4">
        <Button type="button" onClick={submit}>Create test</Button>
      </div>
    </div>
  );
}
