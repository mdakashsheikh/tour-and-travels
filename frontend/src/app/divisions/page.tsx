import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/ui";
import { DivisionCard } from "@/components/division-card";
import { PageHeader } from "@/components/page-header";
import { getDivisions } from "@/lib/server-api";

export const metadata: Metadata = { title: "Destinations" };

export default function DivisionsPage() {
  return (
    <>
      <PageHeader eyebrow="Destinations" title="Where to next?" subtitle="Pick a division to see the tours running there." />
      <Container className="py-14">
        <Suspense
          fallback={
            <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
              {Array.from({ length: 8 }, (_, i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-3xl bg-slate-100" />)}
            </div>
          }
        >
          <DivisionGrid />
        </Suspense>
      </Container>
    </>
  );
}

async function DivisionGrid() {
  const divisions = await getDivisions();
  if (divisions.length === 0) return <p className="text-slate-500">No destinations yet.</p>;
  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4">
      {divisions.map((d) => (
        <DivisionCard key={d._id} division={d} />
      ))}
    </div>
  );
}
