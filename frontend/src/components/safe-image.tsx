"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";
import { Mountain } from "lucide-react";
import { gradientFor } from "@/lib/gradients";

/**
 * next/image that falls back to a colorful gradient when the source is
 * missing or fails to load (some Cloudinary files have been deleted).
 */
export function SafeImage({
  src,
  seed,
  alt,
  className = "",
  ...props
}: Omit<ImageProps, "src"> & { src?: string; seed: string }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`absolute inset-0 grid place-items-center bg-gradient-to-br ${gradientFor(seed)}`} role="img" aria-label={alt}>
        <Mountain className="size-10 text-white/70" strokeWidth={1.5} />
      </div>
    );
  }

  return <Image src={src} alt={alt} fill className={className} onError={() => setFailed(true)} {...props} />;
}
