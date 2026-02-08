"use client";

import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/browserClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface LoginFormProps {
  labels: {
    email: string;
    password: string;
    continue: string;
    loginTitle: string;
    loginSubtitle: string;
  };
}

export default function LoginForm({ labels }: LoginFormProps) {
  const supabase = createSupabaseBrowserClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);
    setError(null);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      setError(signInError.message);
    } else {
      window.location.href = "/";
    }

    setLoading(false);
  };

  const handleGoogle = async () => {
    setLoading(true);
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/` },
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-semibold text-slate-900">{labels.loginTitle}</h1>
      <p className="mt-2 text-sm text-slate-600">{labels.loginSubtitle}</p>
      <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium text-slate-700">
          {labels.email}
          <Input
            type="email"
            className="mt-1"
            placeholder="name@school.ma"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          {labels.password}
          <Input
            type="password"
            className="mt-1"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        {error && <p className="text-sm text-rose-600">{error}</p>}
        <Button type="submit" className="w-full" disabled={loading}>
          {labels.continue}
        </Button>
      </form>
      <div className="mt-4">
        <Button
          type="button"
          className="w-full bg-white text-slate-700 border border-slate-200"
          onClick={handleGoogle}
          disabled={loading}
        >
          Continue with Google
        </Button>
      </div>
    </div>
  );
}
