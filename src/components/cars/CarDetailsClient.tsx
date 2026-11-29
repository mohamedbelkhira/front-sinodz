"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, ChevronLeft, ChevronRight, Fuel, Gauge, MapPin, Settings2, Ship, X, ZoomIn, LoaderCircle } from "lucide-react";
import { Car } from "@/types";
import { getCar } from "@/lib/api";
import { getAvailableVariants } from "@/lib/carAvailability";
import { conditionLabel, formatNumber, formatPrice, hasTvn, TVN_AMOUNT, variantTotal } from "@/lib/presentation";
import { VehicleImage } from "./VehicleImage";
import { OrderForm } from "./OrderForm";

export function CarDetailsClient({ carId }: { carId: number }) {
  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [image, setImage] = useState(0);
  const [selectedId, setSelectedId] = useState<number>();
  const [gallery, setGallery] = useState(false);
  useEffect(() => {
    let active = true;
    getCar(carId).then(car => { if (active) setCar(car || null); }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [carId]);
  if (loading) return <div className="page-container flex min-h-[60vh] items-center justify-center gap-3 text-sm text-muted-foreground" role="status"><LoaderCircle size={19} className="animate-spin" />Chargement du véhicule…</div>;
  if (!car) return <div className="page-container py-16"><div className="empty-state"><h1 className="text-3xl">{error ? "Le véhicule n’a pas pu être chargé." : "Ce véhicule n’est plus disponible."}</h1><p>{error ? "Vérifiez votre connexion et réessayez." : "Découvrez les autres modèles de notre catalogue."}</p>{error ? <button onClick={() => window.location.reload()} className="action-secondary">Réessayer</button> : <Link href="/cars" className="action-primary">Explorer les véhicules</Link>}</div></div>;
  const variants = getAvailableVariants(car.variants).sort((a, b) => (a.price > 0 ? variantTotal(a) : Infinity) - (b.price > 0 ? variantTotal(b) : Infinity));
  const selected = variants.find(variant => variant.id === selectedId) || variants[0] || null;
  const nextImage = (direction: number) => setImage(current => (current + direction + car.images.length) % car.images.length);
  const stock = car.location === "Algérie";
  return (
    <div className="page-container pb-16 pt-7">
      <nav aria-label="Fil d’Ariane" className="mb-8 flex items-center gap-2 text-xs font-medium text-muted-foreground"><Link href="/cars" className="flex shrink-0 items-center gap-1.5 hover:text-brand-green transition-colors"><ArrowLeft size={14} />Catalogue</Link><span>/</span><span className="truncate text-secondary font-semibold">{car.model}</span></nav>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5"><div><p className="eyebrow">{car.brand.name}</p><h1 className="page-title mt-3 max-w-4xl">{car.model}</h1></div><span className="status-pill px-3 py-2 text-xs">{stock ? <MapPin size={14} /> : <Ship size={14} />}{stock ? "En stock en Algérie" : "Disponible à l’importation"}</span></div>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <Dialog.Root open={gallery} onOpenChange={setGallery}>
            <div className="group relative aspect-[1.4] overflow-hidden rounded-2xl border border-white/60 bg-muted shadow-[0_16px_40px_-14px_rgba(23,44,37,0.12)]">
              {car.images.length > 0 ? (
                car.images.map((photo, idx) => (
                  <div
                    key={photo.id ?? idx}
                    className={`absolute inset-0 transition-opacity duration-200 ease-out ${
                      idx === image ? "z-[1] opacity-100" : "pointer-events-none z-0 opacity-0"
                    }`}
                  >
                    <VehicleImage
                      src={photo.image}
                      alt={`${car.model} — photo ${idx + 1}`}
                      sizes="(max-width: 1024px) 100vw, 60vw"
                      priority={idx === 0}
                      loading="eager"
                      className="object-contain"
                    />
                  </div>
                ))
              ) : (
                <VehicleImage alt={car.model} />
              )}

              {car.images.length > 0 && (
                <Dialog.Trigger asChild>
                  <button
                    className="absolute inset-0 z-10 flex items-end justify-end p-4"
                    aria-label="Agrandir les photos"
                  >
                    <span className="glass-badge flex items-center gap-2 rounded-full border border-white/80 bg-white/90 px-3.5 py-2 text-xs font-semibold text-secondary shadow-sm backdrop-blur-md transition-transform group-hover:scale-105">
                      <ZoomIn size={14} />
                      Agrandir
                    </span>
                  </button>
                </Dialog.Trigger>
              )}

              {car.images.length > 1 && (
                <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Photo précédente"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage(-1);
                    }}
                    className="glass-badge flex size-9 items-center justify-center rounded-full border border-white/80 bg-white/90 text-secondary shadow-sm backdrop-blur-md transition-all hover:bg-white active:scale-95"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Photo suivante"
                    onClick={(e) => {
                      e.stopPropagation();
                      nextImage(1);
                    }}
                    className="glass-badge flex size-9 items-center justify-center rounded-full border border-white/80 bg-white/90 text-secondary shadow-sm backdrop-blur-md transition-all hover:bg-white active:scale-95"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </div>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-[#101b17]/95 backdrop-blur-sm" />
              <Dialog.Content
                className="fixed inset-4 z-50 flex flex-col sm:inset-10"
                aria-describedby={undefined}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") nextImage(1);
                  if (event.key === "ArrowLeft") nextImage(-1);
                }}
              >
                <Dialog.Title className="pr-12 text-sm font-medium text-white">
                  {car.model} · {image + 1} / {car.images.length}
                </Dialog.Title>
                <Dialog.Close asChild>
                  <button
                    className="absolute right-0 top-0 rounded-full border border-white/30 p-2 text-white transition-colors hover:bg-white/10"
                    aria-label="Fermer la galerie"
                  >
                    <X size={20} />
                  </button>
                </Dialog.Close>
                <div className="relative my-8 min-h-0 flex-1">
                  {car.images.map((photo, idx) => (
                    <div
                      key={photo.id ?? idx}
                      className={`absolute inset-0 transition-opacity duration-150 ease-out ${
                        idx === image ? "z-[1] opacity-100" : "pointer-events-none z-0 opacity-0"
                      }`}
                    >
                      <VehicleImage
                        src={photo.image}
                        alt={`${car.model} — photo ${idx + 1}`}
                        sizes="100vw"
                        loading="eager"
                        className="object-contain"
                      />
                    </div>
                  ))}
                </div>
                {car.images.length > 1 && (
                  <div className="flex justify-center gap-5 pb-4">
                    <button className="action-secondary" onClick={() => nextImage(-1)} aria-label="Photo précédente">
                      <ChevronLeft size={18} />
                    </button>
                    <button className="action-secondary" onClick={() => nextImage(1)} aria-label="Photo suivante">
                      <ChevronRight size={18} />
                    </button>
                  </div>
                )}
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
          {car.images.length > 1 && (
            <div className="mt-3 flex gap-2.5 overflow-x-auto pb-2">
              {car.images.map((photo, index) => (
                <button
                  key={photo.id}
                  onClick={() => setImage(index)}
                  className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 transition-all duration-150 ${
                    image === index
                      ? "border-brand-green ring-2 ring-brand-green/25 shadow-sm"
                      : "border-transparent opacity-65 hover:opacity-100"
                  }`}
                  aria-label={`Voir la photo ${index + 1}`}
                  aria-pressed={image === index}
                >
                  <VehicleImage src={photo.image} alt="" sizes="96px" loading="eager" />
                </button>
              ))}
            </div>
          )}
          <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6 rounded-xl border bg-white p-6 sm:grid-cols-3">{[{ icon: Settings2, label: "Transmission", value: car.transmission }, { icon: Fuel, label: "Carburant", value: car.fuelType }, { icon: Gauge, label: "Motorisation", value: car.engine }, { icon: CalendarDays, label: "Année", value: selected?.year || "À confirmer" }, { icon: Gauge, label: "Kilométrage", value: selected ? `${formatNumber(selected.mileage)} km` : "À confirmer" }, { icon: MapPin, label: "Localisation", value: car.location }].map(({icon: Icon, label, value}) => <div key={label}><Icon size={18} strokeWidth={1.5} className="mb-3 text-brand-green" /><p className="text-xs font-medium text-muted-foreground">{label}</p><p className="mt-1 text-sm font-semibold text-secondary">{value}</p></div>)}</div>
          {car.features.length > 0 && <section className="mt-9"><h2 className="text-xl font-bold text-secondary">Les détails qui font la différence.</h2><ul className="mt-5 grid gap-3 sm:grid-cols-2">{car.features.map(feature => <li key={feature.id} className="flex gap-2.5 text-sm"><Check size={16} className="mt-0.5 shrink-0 text-brand-green" /><div><span className="font-medium text-secondary">{feature.name}</span>{feature.description && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{feature.description}</p>}</div></li>)}</ul></section>}
          {car.colors.length > 0 && <section className="mt-9"><h2 className="text-xl font-bold text-secondary">Couleurs du catalogue</h2><div className="mt-4 flex flex-wrap gap-2">{car.colors.map(color => <span className="rounded-full border bg-white px-4 py-2 text-xs font-medium" key={color}>{color}</span>)}</div><p className="mt-3 text-xs text-muted-foreground">Précisez votre préférence dans la demande. Disponibilité à confirmer.</p></section>}
        </div>
        <aside className="surface p-6 sm:p-7 lg:sticky lg:top-[104px]">
          <p className="eyebrow">Votre configuration</p>
          <fieldset className="mt-5">
            <legend className="mb-3 text-sm font-bold text-secondary">Choisissez votre variante</legend>
            <div className="space-y-3">
              {variants.map((variant) => (
                <label
                  key={variant.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                    selected?.id === variant.id
                      ? "border-brand-green bg-[#f1f6ef] shadow-sm"
                      : "hover:bg-muted"
                  }`}
                >
                  <input
                    className="mt-1 accent-brand-green"
                    type="radio"
                    name="car-variant"
                    value={variant.id}
                    checked={selected?.id === variant.id}
                    onChange={() => setSelectedId(variant.id)}
                  />
                  <span className="flex-1">
                    <span className="block text-xs font-semibold text-secondary">{conditionLabel(variant.condition)}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {variant.year} · {formatNumber(variant.mileage)} km
                    </span>
                    {hasTvn(variant.condition) && (
                      <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-brand-green/20 bg-brand-green/10 px-2 py-0.5 text-[10px] font-semibold text-brand-green">
                        TVN {formatNumber(TVN_AMOUNT)} DZD incluse
                      </span>
                    )}
                  </span>
                  <span className="text-right text-xs font-bold text-secondary">
                    {variant.price > 0 ? formatPrice(variantTotal(variant)) : "Sur demande"}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          {selected && (
            <div className="mt-6 border-t pt-6">
              <p className="text-xs font-medium text-muted-foreground">Votre budget, en détail</p>
              {selected.price > 0 ? (
                <>
                  <p className="mt-2 text-[32px] font-bold tracking-tight text-secondary">
                    {formatNumber(variantTotal(selected))}{" "}
                    <span className="text-xs font-medium text-muted-foreground">DZD</span>
                  </p>
                  <dl className="mt-4 space-y-2.5 text-xs">
                    <div className="flex justify-between gap-2">
                      <dt className="text-muted-foreground">
                        {stock ? "Prix clé en main" : "Véhicule (transport maritime inclus)"}
                      </dt>
                      <dd className="font-semibold text-secondary">{formatPrice(selected.price)}</dd>
                    </div>
                    {!stock && selected.taxe_price > 0 && (
                      <div className="flex justify-between gap-2">
                        <dt className="text-muted-foreground">Droits de douane</dt>
                        <dd className="font-semibold text-secondary">{formatPrice(selected.taxe_price)}</dd>
                      </div>
                    )}
                    {hasTvn(selected.condition) && (
                      <div className="flex items-center justify-between gap-2 rounded-lg border border-brand-green/20 bg-brand-green/5 px-3 py-2">
                        <dt className="font-medium text-brand-green">TVN (Taxe Véhicules Neufs 0 km)</dt>
                        <dd className="font-bold text-brand-green">{formatPrice(TVN_AMOUNT)}</dd>
                      </div>
                    )}
                  </dl>
                </>
              ) : (
                <p className="mt-2 text-2xl font-semibold">Prix sur demande</p>
              )}
              <a href="#demande" className="action-primary mt-6 w-full text-sm font-semibold shadow-md shadow-primary/20">
                Commander ce véhicule <ArrowUpRight size={17} />
              </a>
              <p className="mt-3 text-center text-xs text-muted-foreground">
                Un échange avec notre équipe pour valider votre commande.
              </p>
            </div>
          )}
        </aside>
      </div>
      <section id="demande" className="mt-16 grid scroll-mt-28 gap-8 border-t pt-12 lg:grid-cols-[minmax(0,.8fr)_minmax(0,1.2fr)]"><div className="py-3"><p className="eyebrow">La prochaine étape</p><h2 className="section-title mt-4">À vous de prendre<br />le volant.</h2><p className="body-copy mt-5 max-w-sm">Prêt à commander ? Remplissez vos coordonnées ci-contre. Notre équipe vous accompagne pour finaliser les modalités de votre commande.</p><Link href="/contact" className="text-link mt-6 text-brand-green">Une question avant de commencer ? <ArrowUpRight size={16} /></Link></div><OrderForm carModel={car.model} variants={variants} colors={car.colors} selectedVariant={selected} onVariantChange={variant => setSelectedId(variant.id)} /></section>
    </div>
  );
}
