import type { Metadata } from "next";
import { Suspense } from "react";
import { Spinner } from "@/components/ui";
import { ToursView } from "./tours-view";

export const metadata: Metadata = { title: "Tours" };

export default function ToursAdminPage() {
  return (
    // useSearchParams() in ToursView needs a Suspense boundary.
    <Suspense fallback={<div className="grid h-64 place-items-center"><Spinner /></div>}>
      <ToursView />
    </Suspense>
  );
}
