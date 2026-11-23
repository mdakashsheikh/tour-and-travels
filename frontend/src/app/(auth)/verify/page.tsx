import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { VerifyForm } from "./verify-form";

export const metadata: Metadata = { title: "Verify email" };

export default function VerifyPage() {
  return (
    <AuthShell title="Verify your email" subtitle="Enter the 6-digit code we sent to your inbox.">
      <VerifyForm />
    </AuthShell>
  );
}
