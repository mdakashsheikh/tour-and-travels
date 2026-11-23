import { Suspense } from "react";
import { CreditCard, MapPinned, ShieldCheck } from "lucide-react";
import { Spinner } from "@/components/ui";

const perks = [
  { icon: MapPinned, text: "Tours across every division of Bangladesh" },
  { icon: CreditCard, text: "Pay with card, bKash, Nagad or net banking" },
  { icon: ShieldCheck, text: "Invoice in your inbox after every booking" },
];

export function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className="grid flex-1 lg:grid-cols-[1fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="bg-dots pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -left-24 top-1/3 size-96 rounded-full bg-emerald-500/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 size-80 rounded-full bg-amber-400/20 blur-3xl" />
        <div className="relative">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">Tour &amp; Travels</p>
          <h2 className="mt-4 max-w-sm text-4xl font-extrabold leading-tight">
            Every trip starts with a <span className="text-amber-300">single step.</span>
          </h2>
        </div>
        <ul className="relative space-y-4">
          {perks.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-slate-200">
              <span className="grid size-10 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
                <Icon className="size-5 text-emerald-300" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex items-center justify-center bg-sand px-4 py-12 sm:px-8">
        <div className="w-full max-w-md animate-fade-up rounded-3xl bg-white p-8 shadow-[0_20px_50px_rgb(15_23_42/0.08)] ring-1 ring-slate-200/70 sm:p-10">
          <h1 className="text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-8">
            <Suspense fallback={<div className="grid h-40 place-items-center"><Spinner /></div>}>{children}</Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
