import { Container } from "@/components/ui";

export function PageHeader({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="bg-dots pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -right-32 -top-32 size-96 rounded-full bg-emerald-500/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 left-1/3 size-80 rounded-full bg-amber-400/15 blur-3xl" />
      <Container className="relative animate-fade-up py-14 sm:py-16">
        {eyebrow && <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">{eyebrow}</p>}
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-xl text-slate-300">{subtitle}</p>}
      </Container>
    </section>
  );
}
