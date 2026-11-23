import Link from "next/link";
import { MapPin, Plane } from "lucide-react";
import { Container } from "@/components/ui";

const columns = [
  {
    title: "Explore",
    links: [
      { href: "/tours", label: "All tours" },
      { href: "/divisions", label: "Destinations" },
      { href: "/tours?sort=costFrom", label: "Budget friendly" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/register", label: "Create account" },
      { href: "/profile", label: "My profile" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="relative mt-auto overflow-hidden bg-ink text-slate-300">
      <div className="bg-dots pointer-events-none absolute inset-0 opacity-40" />
      <Container className="relative grid gap-10 py-14 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Link href="/" className="flex items-center gap-2.5 text-lg font-extrabold text-white">
            <span className="grid size-9 rotate-[-8deg] place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-500 text-white">
              <Plane className="size-4" />
            </span>
            Tour<span className="-mx-1 text-amber-400">&amp;</span>Travels
          </Link>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            Guided tours across all eight divisions of Bangladesh, from the tea gardens of Sylhet to the Sundarbans.
          </p>
          <p className="mt-5 flex items-center gap-2 text-sm text-slate-400">
            <MapPin className="size-4 text-emerald-400" /> Dhaka, Bangladesh
          </p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white">{col.title}</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="text-slate-400 transition hover:text-emerald-300">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="relative border-t border-white/10">
        <Container className="py-5 text-xs text-slate-500">Payments are processed securely by SSLCommerz.</Container>
      </div>
    </footer>
  );
}
