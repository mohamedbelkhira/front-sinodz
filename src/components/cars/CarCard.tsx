"use client";

import Link from "next/link";
import { useState, useRef, useCallback, MouseEvent } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, Fuel, Settings2, MapPin, Ship } from "lucide-react";
import { Car } from "@/types";
import { getAvailableVariants } from "@/lib/carAvailability";
import { formatNumber, hasTvn, startingPrice, startingVariant, TVN_AMOUNT } from "@/lib/presentation";
import { VehicleImage } from "./VehicleImage";

export function CarCard({ car }: { car: Car }) {
  const [image, setImage] = useState(0);
  const [preloadAll, setPreloadAll] = useState(false);
  const [tilt, setTilt] = useState({ x: 0, y: 0, glareX: 50, glareY: 50, isHovered: false });
  const cardRef = useRef<HTMLElement>(null);

  const price = startingPrice(car);
  const firstVariant = startingVariant(car);
  const stock = car.location === "Algérie";
  const variants = getAvailableVariants(car.variants);
  const hasNewVariant = variants.some((v) => hasTvn(v.condition));
  const startingIncludesTvn = hasTvn(firstVariant?.condition);

  const handleMouseMove = useCallback((e: MouseEvent<HTMLElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Subtle 3D tilt (-5deg to +5deg)
    const rotateX = ((y - centerY) / centerY) * -5;
    const rotateY = ((x - centerX) / centerX) * 5;

    setTilt({
      x: rotateX,
      y: rotateY,
      glareX: (x / rect.width) * 100,
      glareY: (y / rect.height) * 100,
      isHovered: true,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt(prev => ({ ...prev, x: 0, y: 0, isHovered: false }));
  }, []);

  return (
    <article
      ref={cardRef}
      onMouseEnter={() => setPreloadAll(true)}
      onTouchStart={() => setPreloadAll(true)}
      onFocus={() => setPreloadAll(true)}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform: tilt.isHovered
          ? `perspective(1000px) rotateX(${tilt.x.toFixed(2)}deg) rotateY(${tilt.y.toFixed(2)}deg) translateY(-6px)`
          : "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0px)",
      }}
      className="vehicle-card group relative flex h-full flex-col transition-all duration-300 ease-out will-change-transform"
    >
      {/* Specular Glare Overlay */}
      {tilt.isHovered && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-20 rounded-[14px] opacity-40 transition-opacity duration-300"
          style={{
            background: `radial-gradient(circle 320px at ${tilt.glareX}% ${tilt.glareY}%, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0) 80%)`,
          }}
        />
      )}

      {/* Visual media banner */}
      <div className="relative aspect-[1.5] overflow-hidden bg-muted">
        <Link href={`/cars/${car.id}`} aria-label={`Découvrir ${car.model}`} className="absolute inset-0">
          <div className="relative size-full transition-transform duration-700 ease-out group-hover:scale-105">
            {car.images.length > 0 ? (
              car.images.map((img, idx) =>
                preloadAll || idx === 0 || idx === image ? (
                  <div
                    key={img.id ?? idx}
                    className={`absolute inset-0 transition-opacity duration-200 ease-out ${
                      idx === image ? "z-[1] opacity-100" : "pointer-events-none z-0 opacity-0"
                    }`}
                  >
                    <VehicleImage
                      src={img.image}
                      alt={`${car.model} — photo ${idx + 1}`}
                      loading={preloadAll || idx === 0 ? "eager" : "lazy"}
                    />
                  </div>
                ) : null
              )
            ) : (
              <VehicleImage alt={car.model} />
            )}
          </div>
        </Link>

        {/* Floating status pill */}
        <span
          className={`glass-badge pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide ${
            stock ? "text-[#187348]" : "text-[#9e5c14]"
          }`}
        >
          <span
            className={`size-2 rounded-full animate-pulse ${
              stock ? "bg-[#187348]" : "bg-[#c4731c]"
            }`}
          />
          {stock ? <MapPin size={12} /> : <Ship size={12} />}
          {stock ? "En Algérie" : "À importer"}
        </span>

        {/* Carousel indicator dots */}
        {car.images.length > 1 && (
          <div className="glass-badge pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-1 rounded-full px-2.5 py-1.5">
            {car.images.map((img, idx) => (
              <span
                key={img.id ?? idx}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  idx === image ? "w-4 bg-brand-green" : "w-1.5 bg-secondary/30"
                }`}
              />
            ))}
          </div>
        )}

        {/* Carousel controls */}
        {car.images.length > 1 && (
          <div className="absolute bottom-3 right-3 z-10 flex items-center gap-1.5">
            <button
              aria-label={`Photo précédente — ${car.model}`}
              onClick={(e) => {
                e.preventDefault();
                setImage((image - 1 + car.images.length) % car.images.length);
              }}
              className="glass-badge flex size-8 items-center justify-center rounded-full text-secondary transition-all hover:bg-white active:scale-95"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              aria-label={`Photo suivante — ${car.model}`}
              onClick={(e) => {
                e.preventDefault();
                setImage((image + 1) % car.images.length);
              }}
              className="glass-badge flex size-8 items-center justify-center rounded-full text-secondary transition-all hover:bg-white active:scale-95"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>

      {/* Content panel */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-bold uppercase tracking-[.14em] text-brand-green">{car.brand.name}</p>
        <h3 className="mt-2 text-lg font-bold leading-snug">
          <Link href={`/cars/${car.id}`} className="transition-colors hover:text-brand-green">
            {car.model}
          </Link>
        </h3>

        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Settings2 size={14} className="text-brand-green/70" />
            {car.transmission}
          </span>
          <span className="flex items-center gap-1.5">
            <Fuel size={14} className="text-brand-green/70" />
            {car.fuelType}
          </span>
        </div>

        <div className="mt-auto pt-6">
          <div className="border-t border-[#dfe5df]/80 pt-4">
            <p className="text-xs font-medium text-muted-foreground">
              {price
                ? stock
                  ? "Prix clé en main · En stock en Algérie"
                  : "À partir de · Véhicule (fret inclus) + douane"
                : "Contactez-nous pour le tarif"}
            </p>
            <p className="mt-1 text-2xl font-extrabold tracking-tight text-secondary">
              {price ? (
                <>
                  {formatNumber(price)}{" "}
                  <span className="text-xs font-bold tracking-normal text-muted-foreground">
                    DZD
                  </span>
                </>
              ) : (
                "Prix sur demande"
              )}
            </p>
            {hasNewVariant && (
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-brand-green/20 bg-brand-green/5 px-2.5 py-1 text-[11px] font-semibold text-brand-green backdrop-blur-sm">
                <span className="size-1.5 rounded-full bg-brand-green" />
                {startingIncludesTvn
                  ? `Inclut TVN (Neuf 0 km) : ${formatNumber(TVN_AMOUNT)} DZD`
                  : `TVN +${formatNumber(TVN_AMOUNT)} DZD (variante Neuf 0 km)`}
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-muted-foreground">
              {variants.length} variante{variants.length > 1 ? "s" : ""} disponible{variants.length > 1 ? "s" : ""}
            </span>
            <Link
              className="text-link group/link text-sm font-bold text-brand-green"
              href={`/cars/${car.id}`}
            >
              <span>Découvrir</span>
              <ArrowUpRight
                size={16}
                className="transition-transform duration-200 group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
