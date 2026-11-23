import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CalendarCheck, CreditCard, MapPin, Search, ShieldCheck, Sparkles, Users } from "lucide-react";
import { ButtonLink, Container, Eyebrow } from "@/components/ui";
import { TourCard, TourGridSkeleton } from "@/components/tour-card";
import { DivisionCard } from "@/components/division-card";
import { SafeImage } from "@/components/safe-image";
import { getDivisions, getTourCount, getTours, getTourTypes } from "@/lib/server-api";
import { formatPrice } from "@/lib/format";

export default function HomePage() {
  return (
    <>
      <Hero />

      <Container className="py-20">
        <SectionHeader eyebrow="Where to next" title="Popular destinations" href="/divisions" />
        <Suspense fallback={<div className="grid grid-cols-2 gap-5 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-3xl bg-slate-100" />)}</div>}>
          <DivisionsPreview />
        </Suspense>
      </Container>

      <section className="bg-sand">
        <Container className="py-20">
          <SectionHeader eyebrow="Fresh picks" title="Latest tours" href="/tours" />
          <Suspense fallback={<TourGridSkeleton />}>
            <LatestTours />
          </Suspense>
        </Container>
      </section>

      <HowItWorks />
      <CallToAction />
    </>
  );
}

/* ---------------------------------- Hero ---------------------------------- */

function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="bg-dots pointer-events-none absolute inset-0" />
      <div className="pointer-events-none absolute -left-40 -top-40 size-[520px] rounded-full bg-emerald-500/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-48 right-0 size-[480px] rounded-full bg-amber-400/20 blur-3xl" />

      <Container className="relative grid items-center gap-14 py-20 lg:grid-cols-[1.1fr_1fr] lg:py-28">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-200 ring-1 ring-white/15">
            <Sparkles className="size-3.5 text-amber-300" /> Explore Bangladesh
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl">
            Find your next{" "}
            <span className="relative whitespace-nowrap text-amber-300">
              adventure
              <svg viewBox="0 0 200 12" className="absolute -bottom-2 left-0 h-3 w-full text-amber-400/70" preserveAspectRatio="none" aria-hidden="true">
                <path d="M2 9C50 3 150 3 198 9" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">
            Guided tours from the tea gardens of Sylhet to the mangroves of Khulna. Book in minutes and pay securely.
          </p>

          <Suspense fallback={<SearchBar divisions={[]} />}>
            <HeroSearch />
          </Suspense>

          <Suspense fallback={<div className="mt-10 h-14" />}>
            <HeroStats />
          </Suspense>
        </div>

        <Suspense fallback={<div className="hidden aspect-square rounded-[2rem] bg-white/5 lg:block" />}>
          <HeroCollage />
        </Suspense>
      </Container>
    </section>
  );
}

async function HeroSearch() {
  return <SearchBar divisions={await getDivisions()} />;
}

function SearchBar({ divisions }: { divisions: { _id: string; name: string }[] }) {
  return (
    <form action="/tours" className="mt-8 flex max-w-xl flex-col gap-2 rounded-3xl bg-white p-2 shadow-2xl shadow-black/30 sm:flex-row sm:rounded-full">
      <label className="flex flex-1 items-center gap-2 px-4 text-slate-400">
        <Search className="size-5 shrink-0" />
        <span className="sr-only">Search tours</span>
        <input name="searchTerm" placeholder="Where do you want to go?" className="w-full bg-transparent py-3 text-slate-900 placeholder:text-slate-400 focus:outline-none" />
      </label>
      <label className="flex items-center gap-2 border-slate-200 px-4 text-slate-400 sm:border-l">
        <MapPin className="size-5 shrink-0" />
        <span className="sr-only">Division</span>
        <select name="division" defaultValue="" className="w-full bg-transparent py-3 text-sm text-slate-700 focus:outline-none sm:w-36">
          <option value="">Any division</option>
          {divisions.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </select>
      </label>
      <button className="rounded-full bg-amber-400 px-7 py-3 text-sm font-bold text-ink transition hover:bg-amber-300 active:scale-[0.98]">
        Search
      </button>
    </form>
  );
}

async function HeroStats() {
  const [tours, divisions, types] = await Promise.all([getTourCount(), getDivisions(), getTourTypes()]);
  const stats = [
    { value: tours, label: "Tours" },
    { value: divisions.length, label: "Destinations" },
    { value: types.length, label: "Tour styles" },
  ];
  return (
    <dl className="mt-10 flex gap-10">
      {stats.map((s) => (
        <div key={s.label}>
          <dt className="sr-only">{s.label}</dt>
          <dd className="text-3xl font-extrabold text-white">{s.value}</dd>
          <dd className="text-sm text-slate-400">{s.label}</dd>
        </div>
      ))}
    </dl>
  );
}

async function HeroCollage() {
  const tours = await getTours("limit=3");
  const [main, second, third] = tours;
  if (!main) return null;

  return (
    <div className="relative hidden aspect-square lg:block">
      <Link href={`/tours/${main.slug}`} className="group absolute right-0 top-0 h-[78%] w-[72%] overflow-hidden rounded-[2rem] shadow-2xl ring-4 ring-white/10">
        <SafeImage src={main.images?.[0]} seed={main.title} alt={main.title} sizes="420px" priority className="object-cover transition duration-700 group-hover:scale-105" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        <div className="absolute bottom-5 right-5 max-w-[55%] text-right">
          <p className="line-clamp-2 text-lg font-bold">{main.title}</p>
          {main.costFrom ? <p className="text-sm text-amber-300">From {formatPrice(main.costFrom)}</p> : null}
        </div>
      </Link>
      {second && (
        <Link href={`/tours/${second.slug}`} className="group absolute bottom-0 left-0 h-[48%] w-[46%] animate-float overflow-hidden rounded-3xl shadow-2xl ring-4 ring-ink">
          <SafeImage src={second.images?.[0]} seed={second.title} alt={second.title} sizes="260px" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <p className="absolute bottom-4 left-4 right-4 line-clamp-1 text-sm font-bold">{second.title}</p>
        </Link>
      )}
      {third && (
        <Link href={`/tours/${third.slug}`} className="absolute bottom-[6%] right-[4%] flex items-center gap-3 rounded-2xl bg-white p-3 pr-5 text-ink shadow-2xl">
          <span className="relative size-12 shrink-0 overflow-hidden rounded-xl">
            <SafeImage src={third.images?.[0]} seed={third.title} alt="" sizes="48px" className="object-cover" />
          </span>
          <span>
            <span className="block text-xs font-medium text-slate-500">Just added</span>
            <span className="line-clamp-1 block max-w-40 text-sm font-bold">{third.title}</span>
          </span>
        </Link>
      )}
      <div className="absolute left-[8%] top-[10%] flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 backdrop-blur">
        <ShieldCheck className="size-4 text-emerald-300" /> Secure payments
      </div>
    </div>
  );
}

/* -------------------------------- Sections -------------------------------- */

function SectionHeader({ eyebrow, title, href }: { eyebrow: string; title: string; href: string }) {
  return (
    <div className="mb-10 flex items-end justify-between gap-4">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{title}</h2>
      </div>
      <Link href={href} className="group flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200 transition hover:bg-emerald-50">
        View all <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
      </Link>
    </div>
  );
}

async function DivisionsPreview() {
  const divisions = await getDivisions();
  if (divisions.length === 0) return <p className="text-slate-500">No destinations yet.</p>;
  return (
    <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
      {divisions.slice(0, 4).map((d, i) => (
        <div key={d._id} className={i % 2 === 1 ? "lg:mt-10" : ""}>
          <DivisionCard division={d} tall />
        </div>
      ))}
    </div>
  );
}

async function LatestTours() {
  const [tours, divisions] = await Promise.all([getTours("limit=6"), getDivisions()]);
  if (tours.length === 0) {
    return (
      <div className="rounded-3xl border-2 border-dashed border-slate-300 p-12 text-center text-slate-500">
        No tours available right now. Please check back soon.
      </div>
    );
  }
  const names = new Map(divisions.map((d) => [d._id, d.name]));
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {tours.map((t) => (
        <TourCard key={t._id} tour={t} divisionName={names.get(t.division)} />
      ))}
    </div>
  );
}

function HowItWorks() {
  const steps = [
    { icon: Search, title: "Pick a tour", text: "Browse by destination, tour style or budget and compare plans." },
    { icon: CalendarCheck, title: "Book your seats", text: "Choose how many guests are coming. Booking takes a minute." },
    { icon: CreditCard, title: "Pay securely", text: "Pay by card, bKash, Nagad or net banking through SSLCommerz." },
  ];
  return (
    <Container className="py-20">
      <div className="mx-auto max-w-2xl text-center">
        <Eyebrow>Simple as 1, 2, 3</Eyebrow>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">How it works</h2>
      </div>
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {steps.map(({ icon: Icon, title, text }, i) => (
          <div key={title} className="relative rounded-3xl bg-white p-7 ring-1 ring-slate-200/80 transition hover:-translate-y-1 hover:shadow-lg">
            <span className="absolute right-6 top-5 text-5xl font-extrabold text-slate-100">0{i + 1}</span>
            <span className="relative grid size-12 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-600/25">
              <Icon className="size-5" />
            </span>
            <h3 className="relative mt-5 text-lg font-bold text-ink">{title}</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-slate-500">{text}</p>
          </div>
        ))}
      </div>
    </Container>
  );
}

function CallToAction() {
  return (
    <Container className="pb-20">
      <div className="relative overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-700 px-8 py-14 text-white sm:px-14">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-50" />
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-amber-300/30 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Ready for your next trip?</h2>
            <p className="mt-3 max-w-md text-emerald-50">
              Create a free account to book tours, get invoices by email and manage your trips.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/register" variant="accent" className="!px-7 !py-3">
              <Users className="size-4" /> Create account
            </ButtonLink>
            <ButtonLink href="/tours" variant="light" className="!px-7 !py-3">Browse tours</ButtonLink>
          </div>
        </div>
      </div>
    </Container>
  );
}
