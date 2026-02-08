"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

interface QuestionEditorProps {
  testId: string;
  onCreated?: () => void;
}

export default function QuestionEditor({ testId, onCreated }: QuestionEditorProps) {
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [correctIndex, setCorrectIndex] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setPrompt("");
    setOptionA("");
    setOptionB("");
    setOptionC("");
    setCorrectIndex(1);
  };

  const handleSave = async () => {
    setLoading(true);
    setError(null);

    const options = [optionA, optionB, optionC].map((label, index) => ({
      label,
      isCorrect: index + 1 === correctIndex,
    }));

    const response = await fetch(`/api/admin/tests/${testId}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt,
        promptImageUrl: null,
        points: 1,
        options,
      }),
    });

    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error ?? "Failed to create question.");
      setLoading(false);
      return;
    }

    reset();
    setLoading(false);
    setOpen(false);
    onCreated?.();
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" className="bg-white text-slate-700 border border-slate-200">
          Add question
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New question</DialogTitle>
          <DialogDescription>Add a multiple choice question with one correct answer.</DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-3">
          <Input placeholder="Question prompt" value={prompt} onChange={(event) => setPrompt(event.target.value)} />
          <Input placeholder="Option A" value={optionA} onChange={(event) => setOptionA(event.target.value)} />
          <Input placeholder="Option B" value={optionB} onChange={(event) => setOptionB(event.target.value)} />
          <Input placeholder="Option C" value={optionC} onChange={(event) => setOptionC(event.target.value)} />
          <label className="text-sm text-slate-600">
            Correct option
            <select
              className="mt-1 w-full rounded-md border border-slate-200 px-3 py-2 text-sm"
              value={correctIndex}
              onChange={(event) => setCorrectIndex(Number(event.target.value))}
            >
              <option value={1}>Option A</option>
              <option value={2}>Option B</option>
              <option value={3}>Option C</option>
            </select>
          </label>
          {error && <p className="text-sm text-rose-600">{error}</p>}
          <Button type="button" onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save question"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
