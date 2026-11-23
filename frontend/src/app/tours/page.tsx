import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button, Container, Input, Select } from "@/components/ui";
import { PageHeader } from "@/components/page-header";
import { TourCard, TourGridSkeleton } from "@/components/tour-card";
import { getDivisions, getTours, getTourTypes } from "@/lib/server-api";

export const metadata: Metadata = { title: "Tours" };

const PAGE_SIZE = 9;
const SORT_OPTIONS = [
  { value: "-createdAt", label: "Newest first" },
  { value: "costFrom", label: "Price: low to high" },
  { value: "-costFrom", label: "Price: high to low" },
];

type SearchParams = Record<string, string | string[] | undefined>;

function pick(sp: SearchParams, key: string) {
  const v = sp[key];
  return (Array.isArray(v) ? v[0] : v)?.trim() ?? "";
}

export default function ToursPage(props: PageProps<"/tours">) {
  return (
    <>
      <PageHeader eyebrow="Discover" title="All tours" subtitle="Search and filter guided tours across Bangladesh." />
      <Container className="pb-20">
        <Suspense fallback={<div className="mt-10"><TourGridSkeleton /></div>}>
          <ToursContent searchParams={props.searchParams} />
        </Suspense>
      </Container>
    </>
  );
}

async function ToursContent({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const filters = {
    searchTerm: pick(sp, "searchTerm"),
    division: pick(sp, "division"),
    tourType: pick(sp, "tourType"),
    sort: SORT_OPTIONS.some((o) => o.value === pick(sp, "sort")) ? pick(sp, "sort") : "-createdAt",
  };
  const page = Math.max(1, Number.parseInt(pick(sp, "page"), 10) || 1);

  // Only forward known keys; the backend turns unknown query keys into DB filters.
  const query = new URLSearchParams({ sort: filters.sort, page: String(page), limit: String(PAGE_SIZE) });
  if (filters.searchTerm) query.set("searchTerm", filters.searchTerm);
  if (/^[a-f\d]{24}$/i.test(filters.division)) query.set("division", filters.division);
  if (/^[a-f\d]{24}$/i.test(filters.tourType)) query.set("tourType", filters.tourType);

  const [tours, divisions, tourTypes] = await Promise.all([getTours(query.toString()), getDivisions(), getTourTypes()]);
  const names = new Map(divisions.map((d) => [d._id, d.name]));

  const pageHref = (p: number) => {
    const q = new URLSearchParams(query);
    q.delete("limit");
    q.set("page", String(p));
    return `/tours?${q}`;
  };
  const hasFilters = Boolean(filters.searchTerm || filters.division || filters.tourType);

  return (
    <>
      <Form
        key={query.toString()}
        action="/tours"
        className="relative z-10 -mt-8 grid gap-3 rounded-3xl bg-white p-3 shadow-[0_20px_50px_rgb(15_23_42/0.12)] ring-1 ring-slate-200/70 md:grid-cols-[2fr_1fr_1fr_1fr_auto]"
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-slate-400" />
          <Input name="searchTerm" defaultValue={filters.searchTerm} placeholder="Search tours" className="pl-10" aria-label="Search tours" />
        </div>
        <Select name="division" defaultValue={filters.division} aria-label="Division">
          <option value="">All divisions</option>
          {divisions.map((d) => (
            <option key={d._id} value={d._id}>{d.name}</option>
          ))}
        </Select>
        <Select name="tourType" defaultValue={filters.tourType} aria-label="Tour type">
          <option value="">All types</option>
          {tourTypes.map((t) => (
            <option key={t._id} value={t._id}>{t.name}</option>
          ))}
        </Select>
        <Select name="sort" defaultValue={filters.sort} aria-label="Sort by">
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </Select>
        <Button type="submit">Apply</Button>
      </Form>

      {hasFilters && (
        <p className="mt-6 flex items-center gap-2 text-sm text-slate-600">
          <span className="rounded-full bg-emerald-50 px-3 py-1 font-semibold text-emerald-700">Filtered results</span>
          <Link href="/tours" className="font-semibold text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline">Clear filters</Link>
        </p>
      )}

      <div className="mt-10">
        {tours.length === 0 ? (
          <div className="rounded-3xl border-2 border-dashed border-slate-200 bg-sand p-14 text-center">
            <p className="text-lg font-bold text-ink">No tours match your search</p>
            <p className="mt-1 text-sm text-slate-500">Try another place, or clear the filters to see everything.</p>
            <Link href="/tours" className="mt-5 inline-block rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700">Show all tours</Link>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tours.map((t) => (
              <TourCard key={t._id} tour={t} divisionName={names.get(t.division)} />
            ))}
          </div>
        )}
      </div>

      {(page > 1 || tours.length === PAGE_SIZE) && (
        <nav className="mt-10 flex items-center justify-center gap-3" aria-label="Pagination">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className="flex items-center gap-1 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">
              <ChevronLeft className="size-4" /> Previous
            </Link>
          ) : <span />}
          <span className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white">{page}</span>
          {tours.length === PAGE_SIZE && (
            <Link href={pageHref(page + 1)} className="flex items-center gap-1 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold hover:bg-slate-50">
              Next <ChevronRight className="size-4" />
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
