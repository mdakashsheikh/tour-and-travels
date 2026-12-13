import type { Metadata } from "next";
import { TourTypesView } from "./tour-types-view";

export const metadata: Metadata = { title: "Tour types" };

export default function Page() {
  return <TourTypesView />;
}
