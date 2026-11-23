"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { PASSWORD_HINT, validatePassword } from "@/lib/validation";
import { Alert, Button, Field, Input } from "@/components/ui";

export function ResetForm() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get("id");
  const token = params.get("token");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!id || !token) {
    return (
      <div className="space-y-4">
        <Alert>This reset link is invalid or incomplete.</Alert>
        <Link href="/forgot-password" className="block text-center text-sm font-medium text-emerald-700 hover:underline">Request a new link</Link>
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const invalid = validatePassword(password) ?? (password !== confirm ? "Passwords do not match." : undefined);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      // The emailed token authorizes this one request.
      await api("/auth/reset-password", { method: "POST", token: token!, body: { id, newPassword: password } });
      router.replace("/login?reset=1");
    } catch (err) {
      const msg = errorMessage(err);
      setError(/jwt|token/i.test(msg) ? "This reset link has expired. Please request a new one." : msg);
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {error && <Alert>{error}</Alert>}
      <Field label="New password" htmlFor="password" hint={PASSWORD_HINT}>
        <Input id="password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
      </Field>
      <Field label="Confirm password" htmlFor="confirm">
        <Input id="confirm" type="password" autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </Field>
      <Button type="submit" className="w-full" loading={submitting}>Update password</Button>
    </form>
  );
}
