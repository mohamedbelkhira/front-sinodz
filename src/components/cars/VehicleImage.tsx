"use client";

import Image from "next/image";
import { useState } from "react";
import { CarFront } from "lucide-react";

export function VehicleImage({
  src,
  alt,
  sizes = "(max-width: 640px) 100vw, 33vw",
  priority = false,
  loading,
  className = "object-cover",
}: {
  src?: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  loading?: "eager" | "lazy";
  className?: string;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || src === failedSrc) return <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#edf0eb] text-[#79877b]"><CarFront size={48} strokeWidth={1} aria-hidden="true" /><span className="text-xs">Photos à venir</span></div>;
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} loading={priority ? undefined : loading} decoding="async" className={className} onError={() => setFailedSrc(src)} />;
}
