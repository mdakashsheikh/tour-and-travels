import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CalendarDays, Check, ChevronLeft, MapPin, Navigation, Users, X } from "lucide-react";
import { Container } from "@/components/ui";
import { TourGallery } from "@/components/tour-gallery";
import { BookingCard } from "@/components/booking-card";
import { getDivisions, getTourBySlug, getTourTypes } from "@/lib/server-api";
import { formatDate } from "@/lib/format";

export default function TourDetailsPage(props: PageProps<"/tours/[slug]">) {
  return (
    <div className="bg-gradient-to-b from-sand to-white">
      <Container className="pb-20 pt-8">
        <Link href="/tours" className="mb-6 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-600 ring-1 ring-slate-200 transition hover:text-slate-900">
          <ChevronLeft className="size-4" /> All tours
        </Link>
        <Suspense fallback={<DetailsSkeleton />}>
          <TourDetails params={props.params} />
        </Suspense>
      </Container>
    </div>
  );
}

async function TourDetails({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [tour, divisions, tourTypes] = await Promise.all([getTourBySlug(slug), getDivisions(), getTourTypes()]);
  if (!tour) notFound();

  const division = divisions.find((d) => d._id === tour.division)?.name;
  const tourType = tourTypes.find((t) => t._id === tour.tourType)?.name;

  // Dates and route always show, so customers can see when details are still pending.
  const facts = [
    tour.location && { icon: MapPin, label: "Location", value: tour.location },
    {
      icon: CalendarDays,
      label: "Dates",
      value: tour.startDate
        ? tour.endDate
          ? `${formatDate(tour.startDate)} to ${formatDate(tour.endDate)}`
          : formatDate(tour.startDate)
        : "To be announced",
      pending: !tour.startDate,
    },
    {
      icon: Navigation,
      label: "Route",
      value: tour.departureLocation?.trim()
        ? [tour.departureLocation, tour.arrivalLocation].filter((v) => v?.trim()).join(" to ")
        : "Departure point to be announced",
      pending: !tour.departureLocation?.trim(),
    },
    tour.maxGuest && { icon: Users, label: "Group size", value: `Up to ${tour.maxGuest} guests` },
  ].filter(Boolean) as { icon: typeof MapPin; label: string; value: string; pending?: boolean }[];

  const hasFacilities = !!(tour.included?.length || tour.excluded?.length || tour.amenities?.length);

  return (
    <div className="animate-fade-up">
      <div className="mb-6 flex flex-wrap items-center gap-2">
        {division && (
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
            <MapPin className="size-3" /> {division}
          </span>
        )}
        {tourType && <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">{tourType}</span>}
      </div>
      <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">{tour.title}</h1>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0">
          <TourGallery images={tour.images ?? []} title={tour.title} />

          <dl className="mt-8 grid gap-3 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label, value, pending }) => (
              <div key={label} className="flex items-center gap-4 rounded-2xl bg-white p-4 ring-1 ring-slate-200/80">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                  <Icon className="size-5" />
                </span>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</dt>
                  <dd className={`text-sm font-bold ${pending ? "text-slate-400" : "text-ink"}`}>{value}</dd>
                </div>
              </div>
            ))}
          </dl>

          {tour.description && (
            <section className="mt-12">
              <h2 className="text-2xl font-extrabold text-ink">About this tour</h2>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-slate-600">{tour.description}</p>
            </section>
          )}

          {!!tour.tourPlan?.length && (
            <section className="mt-12">
              <h2 className="text-2xl font-extrabold text-ink">Tour plan</h2>
              <ol className="relative mt-6 space-y-6 border-l-2 border-dashed border-emerald-200 pl-8">
                {tour.tourPlan.map((step, i) => (
                  <li key={i} className="relative">
                    <span className="absolute -left-[45px] grid size-8 place-items-center rounded-full bg-emerald-600 text-xs font-bold text-white ring-4 ring-white">
                      {i + 1}
                    </span>
                    <p className="pt-1 text-slate-700">{step}</p>
                  </li>
                ))}
              </ol>
            </section>
          )}

          {hasFacilities ? (
            <div className="mt-12 grid gap-6 sm:grid-cols-2">
              <List title="Included" items={tour.included} tone="good" />
              <List title="Not included" items={tour.excluded} tone="bad" />
              <List title="Amenities" items={tour.amenities} tone="good" />
            </div>
          ) : (
            <section className="mt-12 rounded-3xl border border-dashed border-slate-300 bg-white p-6">
              <h2 className="text-lg font-bold text-ink">Facilities</h2>
              <p className="mt-2 text-sm text-slate-500">
                What&apos;s included in this tour will be announced soon. Ask our travel assistant or contact us for details.
              </p>
            </section>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <BookingCard tourId={tour._id} slug={tour.slug} costFrom={tour.costFrom} maxGuest={tour.maxGuest} minAge={tour.minAge} />
        </aside>
      </div>
    </div>
  );
}

function List({ title, items, tone }: { title: string; items?: string[]; tone: "good" | "bad" }) {
  if (!items?.length) return null;
  const Icon = tone === "good" ? Check : X;
  return (
    <section className="rounded-3xl bg-white p-6 ring-1 ring-slate-200/80">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-2.5 text-sm text-slate-600">
            <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${tone === "good" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-600"}`}>
              <Icon className="size-3" strokeWidth={3} />
            </span>
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function DetailsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="h-12 w-2/3 animate-pulse rounded-full bg-slate-100" />
      <div className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="aspect-[16/10] animate-pulse rounded-3xl bg-slate-100" />
        <div className="h-80 animate-pulse rounded-3xl bg-slate-100" />
      </div>
    </div>
  );
}
