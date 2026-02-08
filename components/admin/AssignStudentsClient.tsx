"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Student {
  id: string;
  full_name: string | null;
  email: string | null;
  preferred_lang: "ar" | "fr";
}

interface AssignStudentsClientProps {
  testId: string;
  students: Student[];
}

export default function AssignStudentsClient({ testId, students }: AssignStudentsClientProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [form, setForm] = useState({ fullName: "", email: "", tempPassword: "", preferredLang: "fr" });
  const [message, setMessage] = useState<string | null>(null);

  const toggleStudent = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const assign = async () => {
    setMessage(null);
    const response = await fetch(`/api/admin/tests/${testId}/assign`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ studentIds: selected, canRetake: false, maxAttempts: 1 }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error ?? "Failed to assign.");
      return;
    }
    setMessage("Assigned successfully.");
  };

  const createStudent = async () => {
    setMessage(null);
    const response = await fetch("/api/admin/students", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.fullName,
        email: form.email,
        tempPassword: form.tempPassword,
        preferredLang: form.preferredLang,
      }),
    });
    const payload = await response.json();
    if (!response.ok) {
      setMessage(payload.error ?? "Failed to create student.");
      return;
    }
    setMessage("Student created. Refresh to see them in the list.");
  };

  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-semibold">Create student</h3>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Input
            placeholder="Full name"
            value={form.fullName}
            onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
          />
          <Input
            placeholder="Email"
            value={form.email}
            onChange={(event) => setForm((prev) => ({ ...prev, email: event.target.value }))}
          />
          <Input
            placeholder="Temporary password"
            value={form.tempPassword}
            onChange={(event) => setForm((prev) => ({ ...prev, tempPassword: event.target.value }))}
          />
          <select
            className="rounded-md border border-slate-200 px-3 py-2 text-sm"
            value={form.preferredLang}
            onChange={(event) => setForm((prev) => ({ ...prev, preferredLang: event.target.value }))}
          >
            <option value="fr">French</option>
            <option value="ar">Arabic</option>
          </select>
        </div>
        <div className="mt-4">
          <Button type="button" onClick={createStudent}>
            Create student
          </Button>
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold">Student roster</h3>
            <p className="text-sm text-slate-600">Select students to assign this test.</p>
          </div>
          <Button type="button" onClick={assign}>
            Assign selected
          </Button>
        </div>
        <div className="mt-4 space-y-3">
          {students.length === 0 ? (
            <p className="text-sm text-slate-500">No students found.</p>
          ) : (
            students.map((student) => (
              <label key={student.id} className="flex items-center gap-3 text-sm text-slate-700">
                <input
                  type="checkbox"
                  className="h-4 w-4"
                  checked={selected.includes(student.id)}
                  onChange={() => toggleStudent(student.id)}
                />
                <span>{student.full_name ?? "Student"}</span>
                <span className="text-slate-400">{student.email ?? ""}</span>
              </label>
            ))
          )}
        </div>
      </section>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </div>
  );
}
