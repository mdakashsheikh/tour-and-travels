import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Division } from "@/lib/types";
import { SafeImage } from "@/components/safe-image";

export function DivisionCard({ division, tall = false }: { division: Division; tall?: boolean }) {
  return (
    <Link
      href={`/tours?division=${division._id}`}
      className={`group relative flex items-end overflow-hidden rounded-3xl p-5 text-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl ${tall ? "aspect-[3/4]" : "aspect-[4/3]"}`}
    >
      <SafeImage
        src={division.thumbnail}
        seed={division.name}
        alt={division.name}
        sizes="(min-width: 1024px) 25vw, 50vw"
        className="object-cover transition duration-500 group-hover:scale-110"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="relative w-full">
        <p className="text-xs font-semibold uppercase tracking-wider text-white/75">Division</p>
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xl font-extrabold">{division.name}</h3>
          <span className="grid size-8 shrink-0 -translate-x-2 place-items-center rounded-full bg-white text-ink opacity-0 transition group-hover:translate-x-0 group-hover:opacity-100">
            <ArrowRight className="size-4" />
          </span>
        </div>
        {division.description && <p className="mt-0.5 line-clamp-1 text-sm text-white/80">{division.description}</p>}
      </div>
    </Link>
  );
}
