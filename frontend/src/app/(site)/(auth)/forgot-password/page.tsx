"use client";

import Link from "next/link";
import { useState } from "react";
import { api, errorMessage } from "@/lib/api";
import { AuthShell } from "@/components/auth-shell";
import { Alert, Button, Field, Input } from "@/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await api("/auth/forget-password", { method: "POST", body: { email: email.trim() } });
      setSent(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Forgot password" subtitle="We will email you a link to reset it.">
      {sent ? (
        <div className="space-y-4">
          <Alert tone="success">Check your inbox for a reset link. It expires in 10 minutes.</Alert>
          <Link href="/login" className="block text-center text-sm font-medium text-emerald-700 hover:underline">Back to login</Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          {error && <Alert>{error}</Alert>}
          <Field label="Email" htmlFor="email">
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Button type="submit" className="w-full" loading={submitting}>Send reset link</Button>
          <Link href="/login" className="block text-center text-sm font-medium text-emerald-700 hover:underline">Back to login</Link>
        </form>
      )}
    </AuthShell>
  );
}
