"use client";

import { useState } from "react";
import { SafeImage } from "@/components/safe-image";

export function TourGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] overflow-hidden rounded-3xl bg-slate-100 shadow-[0_20px_50px_rgb(15_23_42/0.12)]">
        <SafeImage
          key={images[active] ?? "none"}
          src={images[active]}
          seed={title}
          alt={`${title} photo ${active + 1}`}
          priority
          sizes="(min-width: 1024px) 700px, 100vw"
          className="animate-fade-up object-cover"
        />
        {images.length > 1 && (
          <span className="absolute bottom-4 right-4 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
            {active + 1} / {images.length}
          </span>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-1">
          {images.map((src, i) => (
            <button
              key={src}
              onClick={() => setActive(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === active}
              className={`relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl ring-2 ring-offset-2 transition ${i === active ? "ring-emerald-500" : "ring-transparent opacity-60 hover:opacity-100"}`}
            >
              <SafeImage src={src} seed={`${title}-${i}`} alt="" sizes="112px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
