"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { errorMessage, safeRedirect } from "@/lib/api";
import { Alert, Button, Field, Input } from "@/components/ui";
import { GoogleButton } from "@/components/google-button";

export function LoginForm() {
  const { login } = useAuth();
  const router = useRouter();
  const params = useSearchParams();
  const redirect = safeRedirect(params.get("redirect"));

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(params.get("error") ?? "");
  const [submitting, setSubmitting] = useState(false);

  const notVerified = /not verified/i.test(error);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      router.replace(redirect);
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      {params.get("verified") && <Alert tone="success">Your email is verified. You can log in now.</Alert>}
      {params.get("reset") && <Alert tone="success">Password updated. Log in with your new password.</Alert>}
      {error && (
        <Alert>
          {error}
          {notVerified && email && (
            <>
              {" "}
              <Link href={`/verify?email=${encodeURIComponent(email.trim())}`} className="font-semibold underline">Verify now</Link>
            </>
          )}
        </Alert>
      )}

      <form onSubmit={onSubmit} className="space-y-4">
        <Field label="Email" htmlFor="email">
          <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Password" htmlFor="password">
          <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </Field>
        <div className="flex justify-end">
          <Link href="/forgot-password" className="text-sm font-medium text-emerald-700 hover:underline">Forgot password?</Link>
        </div>
        <Button type="submit" className="w-full" loading={submitting}>Log in</Button>
      </form>

      <Divider />
      <GoogleButton redirect={redirect} />

      <p className="text-center text-sm text-slate-600">
        New here?{" "}
        <Link href="/register" className="font-medium text-emerald-700 hover:underline">Create an account</Link>
      </p>
    </div>
  );
}

function Divider() {
  return (
    <div className="flex items-center gap-3 text-xs uppercase text-slate-400">
      <span className="h-px flex-1 bg-slate-200" /> or <span className="h-px flex-1 bg-slate-200" />
    </div>
  );
}
