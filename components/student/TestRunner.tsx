"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface Option {
  id: string;
  label: string;
  orderIndex: number;
}

interface Question {
  id: string;
  prompt: string;
  promptImageUrl: string | null;
  points: number;
  orderIndex: number;
  options: Option[];
}

interface AttemptPayload {
  attempt: {
    id: string;
    startedAt: string;
    title: string;
    language: "ar" | "fr";
    durationSeconds: number;
  };
  questions: Question[];
}

export default function TestRunner({ attemptId }: { attemptId: string }) {
  const [data, setData] = useState<AttemptPayload | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ scorePercent: number; recommendation: string } | null>(null);

  useEffect(() => {
    const load = async () => {
      const response = await fetch(`/api/student/attempts/${attemptId}`);
      const payload = await response.json();
      if (!response.ok) {
        setError(payload.error ?? "Failed to load attempt.");
        return;
      }
      setData(payload);
    };

    load();
  }, [attemptId]);

  const endsAt = useMemo(() => {
    if (!data?.attempt.startedAt) return null;
    const started = new Date(data.attempt.startedAt);
    return new Date(started.getTime() + data.attempt.durationSeconds * 1000);
  }, [data]);

  const [remainingSeconds, setRemainingSeconds] = useState<number | null>(null);

  useEffect(() => {
    if (!endsAt) return;

    const tick = () => {
      const now = new Date();
      const diff = Math.max(0, Math.floor((endsAt.getTime() - now.getTime()) / 1000));
      setRemainingSeconds(diff);
      if (diff === 0) {
        handleSubmit();
      }
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [endsAt]);

  const handleAnswer = async (questionId: string, selectedOptionId: string) => {
    setAnswers((prev) => ({ ...prev, [questionId]: selectedOptionId }));
    await fetch(`/api/student/attempts/${attemptId}/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questionId, selectedOptionId }),
    });
  };

  const handleSubmit = async () => {
    if (submitting || result) return;
    setSubmitting(true);
    const response = await fetch(`/api/student/attempts/${attemptId}/submit`, { method: "POST" });
    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error ?? "Failed to submit.");
      setSubmitting(false);
      return;
    }

    setResult({ scorePercent: payload.scorePercent, recommendation: payload.recommendation });
    setSubmitting(false);
  };

  if (error) {
    return <p className="text-sm text-rose-600">{error}</p>;
  }

  if (!data) {
    return <p className="text-sm text-slate-500">Loading test...</p>;
  }

  const minutes = Math.floor((remainingSeconds ?? 0) / 60);
  const seconds = (remainingSeconds ?? 0) % 60;

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">Attempt ID: {attemptId}</p>
          <h1 className="text-2xl font-semibold text-slate-900">{data.attempt.title}</h1>
        </div>
        <div className="rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white">
          {remainingSeconds === null ? \"--:--\" : `${minutes}:${String(seconds).padStart(2, \"0\")}`} remaining
        </div>
      </header>
      <section className="space-y-4">
        {data.questions.map((question, index) => (
          <Card key={question.id} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900">
                Question {index + 1}
              </h2>
              <span className="text-xs text-slate-500">{question.points} point</span>
            </div>
            <p className="text-sm text-slate-700">{question.prompt}</p>
            <div className="grid gap-2">
              {question.options.map((option) => (
                <label key={option.id} className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="radio"
                    name={question.id}
                    className="h-4 w-4"
                    checked={answers[question.id] === option.id}
                    onChange={() => handleAnswer(question.id, option.id)}
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </Card>
        ))}
      </section>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {result ? (
          <p className="text-sm text-slate-700">
            Score: {result.scorePercent}% · Recommendation: {result.recommendation}
          </p>
        ) : (
          <p className="text-sm text-slate-500">Your answers are saved automatically.</p>
        )}
        <Button onClick={handleSubmit} disabled={submitting}>
          {submitting ? "Submitting..." : "Submit answers"}
        </Button>
      </div>
    </div>
  );
}
