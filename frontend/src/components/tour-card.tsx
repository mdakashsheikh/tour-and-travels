import Link from "next/link";
import { ArrowUpRight, CalendarDays, MapPin, Users } from "lucide-react";
import type { Tour } from "@/lib/types";
import { formatDate, formatPrice } from "@/lib/format";
import { SafeImage } from "@/components/safe-image";

export function TourCard({ tour, divisionName }: { tour: Tour; divisionName?: string }) {
  return (
    <Link
      href={`/tours/${tour.slug}`}
      className="group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-slate-200/80 transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_40px_rgb(15_23_42/0.10)] hover:ring-emerald-200"
    >
      <div className="relative m-2 aspect-[4/3] overflow-hidden rounded-2xl">
        <SafeImage
          src={tour.images?.[0]}
          seed={tour.title}
          alt={tour.title}
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/50 to-transparent" />
        {divisionName && (
          <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-slate-800 shadow-sm">
            <MapPin className="size-3 text-emerald-600" /> {divisionName}
          </span>
        )}
        <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full bg-white/90 text-slate-800 opacity-0 shadow-sm transition group-hover:opacity-100">
          <ArrowUpRight className="size-4" />
        </span>
        <span className="absolute bottom-3 left-3 rounded-full bg-amber-400 px-3 py-1 text-sm font-bold text-ink shadow">
          {tour.costFrom ? `${formatPrice(tour.costFrom)}` : "Price soon"}
          {tour.costFrom ? <span className="text-xs font-semibold opacity-70"> / person</span> : null}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 px-5 pb-5 pt-3">
        <h3 className="line-clamp-1 text-lg font-bold text-ink transition group-hover:text-emerald-700">{tour.title}</h3>
        {tour.description && <p className="line-clamp-2 text-sm leading-relaxed text-slate-500">{tour.description}</p>}
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-3 text-xs font-medium text-slate-500">
          {tour.location && (
            <span className="flex items-center gap-1"><MapPin className="size-3.5" /> {tour.location}</span>
          )}
          {tour.startDate && (
            <span className="flex items-center gap-1"><CalendarDays className="size-3.5" /> {formatDate(tour.startDate)}</span>
          )}
          {tour.maxGuest ? (
            <span className="flex items-center gap-1"><Users className="size-3.5" /> Up to {tour.maxGuest}</span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}

export function TourGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="overflow-hidden rounded-3xl bg-white p-2 ring-1 ring-slate-200/80">
          <div className="aspect-[4/3] animate-pulse rounded-2xl bg-slate-100" />
          <div className="space-y-3 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded-full bg-slate-100" />
            <div className="h-3 w-full animate-pulse rounded-full bg-slate-100" />
            <div className="h-3 w-1/2 animate-pulse rounded-full bg-slate-100" />
          </div>
        </div>
      ))}
    </div>
  );
}
