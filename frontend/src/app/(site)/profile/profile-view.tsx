"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { api, errorMessage, safeRedirect } from "@/lib/api";
import { PASSWORD_HINT, validatePassword, validatePhone } from "@/lib/validation";
import type { User } from "@/lib/types";
import { Alert, Button, ButtonLink, Card, Field, Input, Spinner } from "@/components/ui";

export function ProfileView() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login?redirect=/profile");
  }, [loading, user, router]);

  if (loading || !user) {
    return <div className="grid h-64 place-items-center"><Spinner /></div>;
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        {user.picture ? (
          <Image src={user.picture} alt="" width={64} height={64} className="rounded-full" />
        ) : (
          <span className="grid size-16 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-2xl font-extrabold text-white shadow-lg shadow-emerald-600/25">
            {user.name.charAt(0).toUpperCase()}
          </span>
        )}
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">{user.name}</h1>
          <p className="text-slate-600">{user.email}</p>
        </div>
      </div>
      <ProfileForm key={user._id} user={user} />
      <PasswordForm user={user} />
    </div>
  );
}

function ProfileForm({ user }: { user: User }) {
  const { reloadUser } = useAuth();
  const params = useSearchParams();
  const redirect = params.get("redirect") ? safeRedirect(params.get("redirect")) : null;
  const [form, setForm] = useState({ name: user.name ?? "", phone: user.phone ?? "", address: user.address ?? "" });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const name = form.name.trim();
    const phone = form.phone.trim();
    const address = form.address.trim();
    const invalid =
      (name.length < 2 || name.length > 50 ? "Name must be 2 to 50 characters." : undefined) ??
      (phone ? validatePhone(phone) : undefined) ??
      (address.length > 200 ? "Address must be 200 characters or fewer." : undefined);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    setSaving(true);
    try {
      const body: Record<string, string> = { name };
      if (phone) body.phone = phone;
      if (address) body.address = address;
      await api(`/user/${user._id}`, { method: "PATCH", body });
      await reloadUser();
      setSaved(true);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const complete = Boolean(user.phone && user.address);

  return (
    <Card>
      <h2 className="text-xl font-extrabold text-ink">Personal details</h2>
      <p className="mt-1 text-sm text-slate-600">Your phone number and address are needed to book a tour.</p>
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {error && <Alert>{error}</Alert>}
        {saved && (
          <Alert tone="success">
            Profile saved.
            {redirect && complete && (
              <ButtonLink href={redirect} className="ml-3 !px-3 !py-1.5">
                Continue booking <ArrowRight className="size-4" />
              </ButtonLink>
            )}
          </Alert>
        )}
        <Field label="Full name" htmlFor="name">
          <Input id="name" autoComplete="name" value={form.name} onChange={set("name")} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Phone" htmlFor="phone" hint="01XXXXXXXXX or +8801XXXXXXXXX">
            <Input id="phone" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} />
          </Field>
          <Field label="Email" htmlFor="email" hint="Email cannot be changed.">
            <Input id="email" value={user.email} disabled />
          </Field>
        </div>
        <Field label="Address" htmlFor="address">
          <Input id="address" autoComplete="street-address" value={form.address} onChange={set("address")} />
        </Field>
        <Button type="submit" loading={saving}>Save changes</Button>
      </form>
    </Card>
  );
}

function PasswordForm({ user }: { user: User }) {
  const { reloadUser } = useAuth();
  const hasPassword = user.auths?.some((a) => a.provider === "credentials");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState("");
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setDone("");
    const invalid = validatePassword(newPassword);
    if (invalid) {
      setError(invalid);
      return;
    }
    setError("");
    setSaving(true);
    try {
      if (hasPassword) {
        await api("/auth/change-password", { method: "POST", body: { oldPassword, newPassword } });
        setDone("Password changed.");
      } else {
        await api("/auth/set-password", { method: "POST", body: { password: newPassword } });
        await reloadUser();
        setDone("Password set. You can now log in with email and password too.");
      }
      setOldPassword("");
      setNewPassword("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <h2 className="text-xl font-extrabold text-ink">{hasPassword ? "Change password" : "Set a password"}</h2>
      {!hasPassword && (
        <p className="mt-1 text-sm text-slate-600">You signed up with Google. Set a password to also log in with your email.</p>
      )}
      <form onSubmit={onSubmit} className="mt-6 space-y-4">
        {error && <Alert>{error}</Alert>}
        {done && <Alert tone="success">{done}</Alert>}
        {hasPassword && (
          <Field label="Current password" htmlFor="old-password">
            <Input id="old-password" type="password" autoComplete="current-password" required value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} />
          </Field>
        )}
        <Field label="New password" htmlFor="new-password" hint={PASSWORD_HINT}>
          <Input id="new-password" type="password" autoComplete="new-password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
        </Field>
        <Button type="submit" loading={saving}>{hasPassword ? "Change password" : "Set password"}</Button>
      </form>
    </Card>
  );
}
