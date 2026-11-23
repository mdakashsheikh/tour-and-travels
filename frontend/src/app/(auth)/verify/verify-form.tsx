"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api, errorMessage } from "@/lib/api";
import { Alert, Button, Field, Input } from "@/components/ui";

const RESEND_SECONDS = 120; // OTP lifetime on the backend

export function VerifyForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get("email") ?? "");
  const name = params.get("name") ?? "";
  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState(params.get("sent") ? "We sent a code to your email. It expires in 2 minutes." : "");
  const [cooldown, setCooldown] = useState(params.get("sent") ? RESEND_SECONDS : 0);
  const [submitting, setSubmitting] = useState(false);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [cooldown]);

  async function sendCode() {
    setError("");
    setInfo("");
    if (!email.trim()) {
      setError("Enter your email first.");
      return;
    }
    setSending(true);
    try {
      await api("/otp/send", { method: "POST", body: { email: email.trim(), name: name || email.trim() } });
      setInfo("A new code is on its way. It expires in 2 minutes.");
      setCooldown(RESEND_SECONDS);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!/^\d{6}$/.test(otp)) {
      setError("The code has 6 digits.");
      return;
    }
    setSubmitting(true);
    try {
      await api("/otp/verify", { method: "POST", body: { email: email.trim(), otp } });
      router.replace("/login?verified=1");
    } catch (err) {
      setError(errorMessage(err));
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {info && <Alert tone="success">{info}</Alert>}
      {error && <Alert>{error}</Alert>}
      <Field label="Email" htmlFor="email">
        <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </Field>
      <Field label="Verification code" htmlFor="otp">
        <Input
          id="otp"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="123456"
          className="text-center text-lg tracking-[0.5em]"
          value={otp}
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
        />
      </Field>
      <Button type="submit" className="w-full" loading={submitting}>Verify</Button>
      <Button type="button" variant="ghost" className="w-full" onClick={sendCode} loading={sending} disabled={cooldown > 0}>
        {cooldown > 0 ? `Resend code in ${cooldown}s` : "Send a new code"}
      </Button>
    </form>
  );
}
