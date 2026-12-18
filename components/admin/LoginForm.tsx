"use client";

import { useState, useTransition } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field } from "@/components/ui/Field";
import { Input } from "@/components/ui/Input";
import { loginAction } from "@/server/actions/auth";

export function LoginForm({ next }: { next?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setFields({});
    start(async () => {
      // On success the server redirects; we only get a result back when something is wrong.
      const res = await loginAction({ email, password, next });
      if (res && !res.ok) {
        setError(res.message);
        setFields(res.fieldErrors ?? {});
      }
    });
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
      <Field label="Email" htmlFor="email" error={fields.email}>
        <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!fields.email || undefined} autoFocus required />
      </Field>
      <Field label="Password" htmlFor="password" error={fields.password}>
        <div className="relative">
          <Input id="password" type={show ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!fields.password || undefined} className="pr-12" required />
          <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} aria-pressed={show} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-2 text-muted hover:bg-border/60 hover:text-text">
            {show ? <EyeOff className="size-[1.1rem]" /> : <Eye className="size-[1.1rem]" />}
          </button>
        </div>
      </Field>
      {error && (
        <p role="alert" className="rounded-theme-sm bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-800">{error}</p>
      )}
      <Button type="submit" size="lg" loading={pending} className="w-full">Sign in</Button>
    </form>
  );
}
