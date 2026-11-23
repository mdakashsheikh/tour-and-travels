"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, Lock, Minus, Plus } from "lucide-react";
import { useAuth } from "@/context/auth-context";
import { api, errorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import type { BookingResult } from "@/lib/types";
import { Alert, Button, Card } from "@/components/ui";

interface Props {
  tourId: string;
  slug: string;
  costFrom?: number;
  maxGuest?: number;
  minAge?: number;
}

export function BookingCard({ tourId, slug, costFrom, maxGuest, minAge }: Props) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [guests, setGuests] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const max = maxGuest && maxGuest > 0 ? maxGuest : 20;
  const here = `/tours/${slug}`;
  const profileIncomplete = user && (!user.phone || !user.address);

  async function book() {
    setError("");
    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(here)}`);
      return;
    }
    setSubmitting(true);
    try {
      const res = await api<BookingResult>("/booking", { method: "POST", body: { tour: tourId, guestCount: guests } });
      if (!res.data.paymentUrl) throw new Error("Could not start the payment. Please try again.");
      // Hand off to the SSLCommerz payment page.
      window.location.href = res.data.paymentUrl;
    } catch (e) {
      setError(errorMessage(e));
      setSubmitting(false);
    }
  }

  if (!costFrom) {
    return (
      <Card className="text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-amber-100 text-amber-700">
          <CalendarClock className="size-6" />
        </span>
        <p className="mt-4 font-bold text-ink">Booking opens soon</p>
        <p className="mt-1 text-sm text-slate-500">This tour will open for booking once its price is announced.</p>
      </Card>
    );
  }

  return (
    <Card className="space-y-6 overflow-hidden !p-0">
      <div className="bg-gradient-to-br from-emerald-600 to-teal-700 px-6 py-5 text-white">
        <p className="text-sm text-emerald-100">Price per person</p>
        <p className="text-4xl font-extrabold tracking-tight">{formatPrice(costFrom)}</p>
        {minAge ? <p className="mt-1 text-xs text-emerald-100">Minimum age: {minAge}</p> : null}
      </div>
      <div className="space-y-6 px-6 pb-6">

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">Guests</p>
        <div className="flex items-center justify-between rounded-2xl bg-slate-50 p-2 ring-1 ring-slate-200">
          <button
            onClick={() => setGuests((g) => Math.max(1, g - 1))}
            disabled={guests <= 1}
            className="grid size-10 place-items-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40"
            aria-label="Fewer guests"
          >
            <Minus className="size-4" />
          </button>
          <span className="text-center text-lg font-bold text-ink" aria-live="polite">{guests} {guests === 1 ? "guest" : "guests"}</span>
          <button
            onClick={() => setGuests((g) => Math.min(max, g + 1))}
            disabled={guests >= max}
            className="grid size-10 place-items-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200 transition hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40"
            aria-label="More guests"
          >
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2 border-t border-dashed border-slate-200 pt-5 text-sm">
        <div className="flex justify-between text-slate-500">
          <span>{formatPrice(costFrom)} x {guests}</span>
          <span>{formatPrice(costFrom * guests)}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-slate-700">Total</span>
          <span className="text-2xl font-extrabold text-ink">{formatPrice(costFrom * guests)}</span>
        </div>
      </div>

      {profileIncomplete && (
        <Alert tone="info">
          Add your phone number and address before booking.{" "}
          <Link href={`/profile?redirect=${encodeURIComponent(here)}`} className="font-semibold underline">Update profile</Link>
        </Alert>
      )}
      {error && <Alert>{error}</Alert>}

      <Button className="w-full !py-3.5 text-base" variant="accent" onClick={book} loading={submitting} disabled={loading || Boolean(profileIncomplete)}>
        {user || loading ? "Book now and pay" : "Log in to book"}
      </Button>
      <p className="flex items-center justify-center gap-1.5 text-center text-xs text-slate-500">
        <Lock className="size-3.5" /> Secure checkout with SSLCommerz
      </p>
      </div>
    </Card>
  );
}
