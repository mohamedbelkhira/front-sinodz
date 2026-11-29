"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Ship, MapPin, ClipboardCheck, MessageCircle, ChevronDown, Route, CarFront, Sparkles } from "lucide-react";
import { Car } from "@/types";
import { getCars } from "@/lib/api";
import { formatPrice, startingPrice } from "@/lib/presentation";
import { CarCard } from "@/components/cars/CarCard";
import { CarCardSkeleton } from "@/components/cars/CarCardSkeleton";
import { VehicleImage } from "@/components/cars/VehicleImage";

const steps = [
  { title: "Trouvez votre véhicule", text: "Explorez les modèles, leurs variantes et le détail des prix en toute transparence." },
  { title: "Passez votre commande", text: "Envoyez votre demande en ligne. Notre équipe valide avec vous le modèle et les modalités de commande." },
  { title: "Suivez son parcours", text: "Retrouvez les étapes d’expédition maritime et l’avancement de votre commande en temps réel." },
  { title: "Réceptionnez votre véhicule", text: "Dédouanement et formalités facilitées jusqu’à la remise de vos clés." },
];

export default function HomeClient() {
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let active = true;
    getCars()
      .then((data) => {
        if (active) setCars(data);
      })
      .catch(() => {
        if (active) setError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const hero =
    cars.find((car) => car.location === "Chine" && car.model.toLowerCase().includes("coolray") && car.images.length) ||
    cars.find((car) => car.images.length);

  const stockCars = cars.filter((car) => car.location === "Algérie");
  const importCars = cars.filter((car) => car.location === "Chine").slice(0, 6);
  const brands = [...new Set(cars.map((car) => car.brand.name))];

  return (
    <>
      {/* HERO SECTION */}
      <section className="relative overflow-hidden">
        {/* Subtle Ambient Spatial Glows */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-40 top-10 size-[500px] rounded-full bg-brand-green/8 blur-[120px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-32 top-32 size-[450px] rounded-full bg-primary/6 blur-[130px]"
        />

        <div className="page-container hero-grid relative z-10">
          <div className="animate-fade-in-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/20 bg-brand-green/5 px-3.5 py-1.5">
              <span className="size-2 rounded-full bg-brand-green animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-[.14em] text-brand-green">
                Importation Automobile · Algérie & Chine
              </span>
            </div>

            <h1 className="hero-title mt-6">
              Votre prochaine<br className="hidden sm:block" /> voiture,<br />
              <span className="text-brand-green">en toute confiance.</span>
            </h1>

            <p className="body-copy mt-6 max-w-[460px]">
              Un véhicule sélectionné selon vos exigences. Un accompagnement de la commande à la livraison. Découvrez nos modèles en transit de Chine ou déjà disponibles en Algérie.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/cars" className="action-primary group shadow-md shadow-primary/20">
                Explorer les véhicules{" "}
                <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
              <Link href="/contact" className="action-secondary">
                Nous contacter
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-3 text-sm text-muted-foreground">
              <span className="glass-badge flex size-8 items-center justify-center rounded-full text-brand-green">
                <MessageCircle size={16} />
              </span>
              <span>Conseillers disponibles pour vous guider à chaque étape.</span>
            </div>
          </div>

          {/* Spatial Hero Visual Card */}
          <div className="hero-visual spatial-perspective group relative overflow-hidden rounded-2xl border border-white/60 bg-[#e8ece7] shadow-[0_20px_50px_-15px_rgba(23,44,37,0.12)]">
            {loading ? (
              <div className="absolute inset-0 animate-pulse bg-[#e1e6e0]" />
            ) : (
              <VehicleImage
                src={hero?.images[0]?.image}
                alt={hero?.model || "Sélection SinoDZ"}
                priority
                sizes="(max-width: 900px) 100vw, 50vw"
                className="size-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            )}

            {/* Top Floating Glass Badge */}
            <div className="absolute left-4 top-4 z-10 flex items-center gap-2 rounded-full border border-white/70 bg-white/85 px-3.5 py-1.5 shadow-[0_4px_16px_rgba(0,0,0,0.06)] backdrop-blur-md">
              <Sparkles size={13} className="text-brand-green" />
              <span className="text-xs font-bold tracking-wider text-secondary">
                LA SÉLECTION SINODZ
              </span>
            </div>

            {/* Bottom Floating Glass Card */}
            {hero && (
              <div className="absolute inset-x-4 bottom-4 z-10 flex items-center justify-between gap-4 rounded-xl border border-white/80 bg-white/90 p-4 shadow-[0_16px_36px_-8px_rgba(23,44,37,0.14)] backdrop-blur-xl">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-green">
                    {hero.brand.name} · {hero.location === "Algérie" ? "En stock en Algérie" : "À importer de Chine"}
                  </p>
                  <h2 className="mt-1 text-lg font-bold text-secondary">{hero.model}</h2>
                  <p className="mt-0.5 text-xs font-medium text-muted-foreground">
                    {startingPrice(hero)
                      ? `À partir de ${formatPrice(startingPrice(hero)!)} · véhicule + douane`
                      : "Prix sur demande"}
                  </p>
                </div>

                <Link
                  href={`/cars/${hero.id}`}
                  aria-label={`Découvrir ${hero.model}`}
                  className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-white shadow-md transition-all hover:bg-brand-green hover:scale-105 active:scale-95"
                >
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* THREE VALUE PROPOSITIONS BAR */}
      <section className="relative z-10 my-4">
        <div className="page-container">
          <div className="glass-panel grid gap-6 rounded-2xl p-6 sm:grid-cols-3">
            {[
              { icon: ClipboardCheck, title: "Des prix détaillés", text: "Véhicule et droits de douane en totale transparence." },
              { icon: Ship, title: "Deux filières sécurisées", text: "Importation directe de Chine ou véhicules déjà en Algérie." },
              { icon: Route, title: "Suivi en temps réel", text: "Localisation du conteneur et jalons d’expédition en ligne." },
            ].map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex items-center gap-4">
                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl border border-brand-green/20 bg-brand-green/5 text-brand-green">
                  <Icon size={20} strokeWidth={1.75} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-secondary">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 1: EN STOCK EN ALGÉRIE (DISPONIBILITÉ IMMÉDIATE) */}
      <section className="page-container section-space" id="stock">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-green/25 bg-brand-green/8 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[.12em] text-brand-green">
              <span className="size-2 rounded-full bg-brand-green animate-pulse" />
              <span>Disponibilité Immédiate · En Stock</span>
            </div>
            <h2 className="section-title mt-3">Prêts à partir, déjà en Algérie.</h2>
            <p className="body-copy mt-2 max-w-xl text-base">
              Véhicules physiquement présents sur le sol algérien. Visite possible, formalités de cession rapides et prise de possession immédiate.
            </p>
          </div>
          <Link href="/cars/stock" className="text-link group font-semibold text-brand-green">
            <span>Voir tout le stock en Algérie</span>
            <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </Link>
        </div>

        {/* Stock Cars Grid */}
        <div className="mt-8">
          {loading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((i) => (
                <CarCardSkeleton key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="empty-state" role="alert">
              <h2>Le catalogue de stock est momentanément indisponible.</h2>
              <p>Réessayez dans quelques instants ou contactez notre équipe.</p>
              <button className="action-secondary" onClick={() => window.location.reload()}>
                Réessayer
              </button>
            </div>
          ) : stockCars.length ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {stockCars.map((car) => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <CarFront className="mx-auto text-muted-foreground" size={36} />
              <h2>Aucun véhicule actuellement en stock local.</h2>
              <p>Consultez nos arrivages à importer ou contactez notre équipe pour une réservation anticipée.</p>
              <Link href="/contact" className="action-secondary">
                Nous contacter
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: IMPORTATION DIRECTE DE CHINE (SUR COMMANDE) */}
      <section className="relative overflow-hidden border-t border-[#dfe5df] bg-[#f4f7f3]/50 py-20" id="import">
        {/* Subtle Ambient Light */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 top-0 size-[400px] rounded-full bg-brand-green/5 blur-[120px]"
        />

        <div className="page-container relative z-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[.12em] text-primary">
                <Ship size={14} />
                <span>Importation Directe · Sélection Chine</span>
              </div>
              <h2 className="section-title mt-3">Sur commande, au tarif direct d’usine.</h2>
              <p className="body-copy mt-2 max-w-xl text-base">
                Sélectionnez le modèle et la finition de votre choix en Chine. Estimation des droits de douane transparente et suivi d’embarquement maritime en direct.
              </p>
            </div>
            <Link href="/cars/import" className="text-link group font-semibold text-primary">
              <span>Voir tout le catalogue d’importation</span>
              <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>

          {/* Import Cars Grid */}
          <div className="mt-8">
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((i) => (
                  <CarCardSkeleton key={i} />
                ))}
              </div>
            ) : error ? (
              <div className="empty-state" role="alert">
                <h2>Le catalogue d’importation est momentanément indisponible.</h2>
                <p>Réessayez dans quelques instants ou contactez notre équipe.</p>
                <button className="action-secondary" onClick={() => window.location.reload()}>
                  Réessayer
                </button>
              </div>
            ) : importCars.length ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {importCars.map((car) => (
                  <CarCard key={car.id} car={car} />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <CarFront className="mx-auto text-muted-foreground" size={36} />
                <h2>La sélection évolue.</h2>
                <p>Contactez-nous pour connaître les prochains arrivages de Chine.</p>
                <Link href="/contact" className="action-secondary">
                  Nous contacter
                </Link>
              </div>
            )}
          </div>

          {/* Bottom Catalog Expansion Pill */}
          <div className="mt-12 flex justify-center">
            <Link
              href="/cars/import"
              className="action-secondary group glass-badge inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-semibold shadow-sm transition-all hover:shadow-md"
            >
              <span>Découvrir tous les modèles à importer de Chine</span>
              <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
            </Link>
          </div>

          {/* Brands Carousel/Bar */}
          {brands.length > 0 && (
            <div className="mt-16 flex flex-wrap items-center justify-center gap-x-12 gap-y-4 border-t border-[#dfe5df] pt-8">
              <span className="text-xs font-bold uppercase tracking-widest text-muted-foreground">
                Les marques disponibles
              </span>
              {brands.map((brand) => (
                <span
                  key={brand}
                  className="text-lg font-bold uppercase tracking-tight text-secondary/50 transition-colors hover:text-secondary"
                >
                  {brand}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FOUR STEPS PROCESS */}
      <section className="relative overflow-hidden border-y border-[#dfe5df] bg-[#eef2ec]">
        <div className="page-container section-space">
          <div className="mb-12 grid items-end gap-6 md:grid-cols-2">
            <div>
              <p className="eyebrow">Simple, du début à l’arrivée</p>
              <h2 className="section-title mt-3">Vous choisissez.<br />On avance ensemble.</h2>
            </div>
            <p className="body-copy max-w-md md:justify-self-end">
              Importer une voiture est une décision majeure. Nous structurons chaque étape pour vous garantir sérénité et conformité réglementaire.
            </p>
          </div>

          <div className="step-line">
            {steps.map((step, i) => (
              <div
                key={step.title}
                className="glass-panel group relative rounded-xl p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="step-number flex items-center justify-between pb-4">
                  <span className="text-sm font-bold text-brand-green">0{i + 1}</span>
                  <ArrowRight size={15} className="text-brand-green/60 transition-transform group-hover:translate-x-1" />
                </div>
                <h3 className="text-lg font-bold text-secondary">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SPATIAL TRACKING CALL-TO-ACTION BANNER */}
      <section className="page-container section-space">
        <div className="relative overflow-hidden rounded-3xl bg-secondary text-white shadow-[0_25px_60px_-15px_rgba(23,44,37,0.4)] md:grid md:grid-cols-[1.2fr_1fr]">
          {/* Ambient Corner Light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-[#187348]/20 blur-3xl"
          />

          <div className="relative z-10 p-8 sm:p-12">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold tracking-wider text-[#a2d4b0]">
              <span className="size-2 rounded-full bg-[#a2d4b0] animate-pulse" />
              SUIVI DE COMMANDE
            </div>
            <h2 className="section-title mt-5 text-white">
              Votre commande.<br />Toujours à portée de main.
            </h2>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
              Consultez l’avancement, le statut des conteneurs maritimes et l’historique des paiements avec votre numéro de commande et votre numéro de téléphone.
            </p>
            <Link
              href="/track"
              className="action-secondary mt-8 border-white/20 bg-white/10 text-white backdrop-blur-md transition-all hover:bg-white hover:text-secondary text-sm font-semibold"
            >
              Suivre ma commande <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="relative z-10 flex flex-col justify-center gap-0 border-t border-white/10 p-8 sm:p-12 md:border-l md:border-t-0">
            {[
              { icon: ClipboardCheck, label: "Votre commande", detail: "Spécifications du véhicule et contrat validé" },
              { icon: Ship, label: "Acheminement maritime", detail: "Numéro de conteneur, dates d'embarquement et arrivée" },
              { icon: MapPin, label: "Dédouanement et livraison", detail: "Formalités portuaires et remise des clés" },
            ].map(({ icon: Icon, label, detail }, i) => (
              <div key={label} className="relative flex gap-4 py-5">
                {i < 2 && (
                  <span className="absolute bottom-[-20px] left-[21px] top-[60px] border-l border-dashed border-white/20" />
                )}
                <span className="glass-badge flex size-11 shrink-0 items-center justify-center rounded-full border-white/15 bg-white/10 text-[#a2d4b0] shadow-none">
                  <Icon size={18} strokeWidth={1.5} />
                </span>
                <div>
                  <h3 className="text-base font-semibold tracking-normal text-white">{label}</h3>
                  <p className="mt-1 text-xs text-white/70">{detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="page-container pb-20">
        <div className="grid gap-10 md:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="eyebrow">Vos questions fréquentes</p>
            <h2 className="section-title mt-3">Avant de prendre la route.</h2>
            <Link href="/contact" className="text-link mt-6 text-brand-green font-semibold">
              <span>Une autre question ? Parlons-en</span> <ArrowUpRight size={16} />
            </Link>
          </div>

          <div className="divide-y divide-[#dfe5df] border-y border-[#dfe5df]">
            {[
              {
                q: "Quelle différence entre le stock et l’importation ?",
                a: "Les véhicules en stock sont déjà présents sur le territoire national en Algérie, disponibles pour inspection ou enlèvement rapide. Les véhicules à importer sont expédiés depuis la Chine selon les spécifications convenues, avec un suivi maritime complet.",
              },
              {
                q: "Que comprend le montant affiché ?",
                a: "Le tarif catalogue additionne le prix d'achat du véhicule et l'estimation des droits de douane applicables selon la variante choisie. Chaque composante est détaillée lors de la confirmation avec notre équipe.",
              },
              {
                q: "Comment suivre l’avancement de ma commande ?",
                a: "Il vous suffit d'accéder à la page 'Suivre ma commande' et de renseigner votre référence (ex: CMD...) ainsi que le numéro de téléphone utilisé lors de la demande. Vous aurez accès aux jalons maritimes, à l'identifiant du conteneur et à vos reçus.",
              },
            ].map((faq) => (
              <details key={faq.q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-base font-semibold text-secondary">
                  {faq.q}
                  <ChevronDown size={18} className="shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                </summary>
                <p className="body-copy mt-3 pr-6 text-sm leading-relaxed text-muted-foreground">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
