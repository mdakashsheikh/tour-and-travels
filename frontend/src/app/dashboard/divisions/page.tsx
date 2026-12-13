import type { Metadata } from "next";
import { DivisionsView } from "./divisions-view";

export const metadata: Metadata = { title: "Destinations" };

export default function Page() {
  return <DivisionsView />;
}
