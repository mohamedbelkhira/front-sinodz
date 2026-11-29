"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Car } from "@/types";
import { getCars } from "@/lib/api";
import { isCarAvailable } from "@/lib/carAvailability";
import { formatPrice, startingPrice } from "@/lib/presentation";
import { Search, SlidersHorizontal, X, ArrowRight, CarFront, Ship, MapPin } from "lucide-react";
import { CarCard } from "./CarCard";
import { CarCardSkeleton } from "./CarCardSkeleton";

interface CarsClientProps { cars?: Car[]; location?: string; pageTitle?: string; pageDescription?: string; emptyMessage?: string; }

export default function CarsClient({ cars: initialCars, location, pageTitle = "Trouvez votre prochain véhicule.", pageDescription = "Comparez les modèles, explorez les variantes et choisissez la voiture qui vous correspond.", emptyMessage = "Aucun véhicule ne correspond à vos critères." }: CarsClientProps) {
  const [cars, setCars] = useState<Car[]>(initialCars || []);
  const [loading, setLoading] = useState(!initialCars);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [brand, setBrand] = useState("all");
  const [fuel, setFuel] = useState("all");
  const [transmission, setTransmission] = useState("all");
  const [budget, setBudget] = useState<number | null>(null);
  const [sort, setSort] = useState("default");
  const [showFilters, setShowFilters] = useState(false);
  useEffect(() => {
    if (initialCars) return;
    let active = true;
    getCars(location).then(data => { if (active) setCars(data); }).catch(() => { if (active) setError(true); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [initialCars, location]);
  const available = useMemo(() => cars.filter(isCarAvailable), [cars]);
  const brands = [...new Set(available.map(car => car.brand.name))].sort();
  const fuels = [...new Set(available.map(car => car.fuelType))].sort();
  const transmissions = [...new Set(available.map(car => car.transmission))].sort();
  const maxPrice = Math.max(100_000, ...available.map(car => startingPrice(car) || 0));
  const filtered = available.filter(car => {
    const price = startingPrice(car);
    return `${car.brand.name} ${car.model}`.toLowerCase().includes(search.toLowerCase().trim()) && (brand === "all" || car.brand.name === brand) && (fuel === "all" || car.fuelType === fuel) && (transmission === "all" || car.transmission === transmission) && (budget === null || (price !== null && price <= budget));
  }).sort((a, b) => {
    if (sort === "name") return a.model.localeCompare(b.model, "fr");
    if (sort === "default") return 0;
    const aPrice = startingPrice(a), bPrice = startingPrice(b);
    if (aPrice === null) return bPrice === null ? 0 : 1;
    if (bPrice === null) return -1;
    return sort === "asc" ? aPrice - bPrice : bPrice - aPrice;
  });
  const filterCount = [search, brand !== "all", fuel !== "all", transmission !== "all", budget !== null].filter(Boolean).length;
  const reset = () => { setSearch(""); setBrand("all"); setFuel("all"); setTransmission("all"); setBudget(null); };

  return (
    <>
      <section className="border-b bg-white"><div className="page-container pb-0 pt-10 sm:pt-14"><p className="eyebrow">Le catalogue SinoDz</p><h1 className="page-title mt-4 max-w-3xl">{pageTitle}</h1><p className="body-copy mt-5 max-w-xl">{pageDescription}</p><nav aria-label="Catégories de véhicules" className="mt-8 flex overflow-x-auto"><Link href="/cars" className="catalog-tab" aria-current={!location ? "page" : undefined}><CarFront size={14} />Tous les véhicules</Link><Link href="/cars/import" className="catalog-tab" aria-current={location === "Chine" ? "page" : undefined}><Ship size={14} />À importer</Link><Link href="/cars/stock" className="catalog-tab" aria-current={location === "Algérie" ? "page" : undefined}><MapPin size={14} />En Algérie</Link></nav></div></section>
      <div className="page-container grid gap-7 py-8 lg:grid-cols-[215px_minmax(0,1fr)] lg:py-10">
        <aside className="min-w-0"><div className="surface p-5 lg:sticky lg:top-[104px]"><div className="flex items-center justify-between gap-3"><h2 className="flex items-center gap-2 text-sm font-semibold tracking-normal"><SlidersHorizontal size={15} />Affiner la recherche</h2><button className="flex size-8 items-center justify-center rounded-md border lg:hidden" onClick={() => setShowFilters(!showFilters)} aria-expanded={showFilters} aria-controls="catalog-filters" aria-label={showFilters ? "Masquer les filtres" : "Afficher les filtres"}>{showFilters ? <X size={15} /> : <SlidersHorizontal size={15} />}</button></div><div id="catalog-filters" className={`${showFilters ? "block" : "hidden"} mt-6 space-y-5 lg:block`}>
          <div><label className="form-label" htmlFor="brand-filter">Marque</label><select id="brand-filter" className="form-control text-sm" value={brand} onChange={event => setBrand(event.target.value)}><option value="all">Toutes les marques</option>{brands.map(value => <option key={value}>{value}</option>)}</select></div>
          <div><label className="form-label" htmlFor="fuel-filter">Carburant</label><select id="fuel-filter" className="form-control text-sm" value={fuel} onChange={event => setFuel(event.target.value)}><option value="all">Tous les carburants</option>{fuels.map(value => <option key={value}>{value}</option>)}</select></div>
          <div><label className="form-label" htmlFor="transmission-filter">Transmission</label><select id="transmission-filter" className="form-control text-sm" value={transmission} onChange={event => setTransmission(event.target.value)}><option value="all">Toutes</option>{transmissions.map(value => <option key={value}>{value}</option>)}</select></div>
          <div className="border-t pt-5"><label className="form-label" htmlFor="budget-filter">Budget total maximum</label><p className="mb-3 text-sm font-bold text-secondary">{budget === null ? "Tous les budgets" : formatPrice(budget)}</p><input id="budget-filter" className="w-full accent-brand-green" type="range" min="0" max={maxPrice} step="10000" value={budget ?? maxPrice} onChange={event => setBudget(Number(event.target.value))} aria-valuetext={formatPrice(budget ?? maxPrice)} /><p className="mt-2 text-xs leading-relaxed text-muted-foreground">Véhicule + douane.<br />Maximum : {formatPrice(maxPrice)}</p></div>
          <button className="text-link text-sm font-semibold text-brand-green" onClick={reset}>Réinitialiser les filtres <X size={14} /></button>
        </div></div><div className="mt-5 hidden p-4 lg:block"><p className="text-sm font-bold text-secondary">Besoin d’un conseil ?</p><p className="mt-2 text-xs leading-relaxed text-muted-foreground">On vous aide à choisir le bon modèle et à préparer votre commande.</p><Link href="/contact" className="text-link mt-3 text-sm font-bold text-brand-green">Parlons-en <ArrowRight size={14} /></Link></div></aside>
        <section className="min-w-0" aria-label="Résultats du catalogue">
          <div className="relative"><label htmlFor="catalog-search" className="sr-only">Rechercher un véhicule</label><Search size={18} className="absolute left-4 top-3.5 text-muted-foreground" /><input id="catalog-search" type="search" className="form-control pl-11 text-sm" placeholder="Rechercher une marque ou un modèle…" value={search} onChange={event => setSearch(event.target.value)} /></div>
          <div className="my-5 flex flex-wrap items-center justify-between gap-3"><p aria-live="polite" className="text-sm text-muted-foreground">{loading ? "Chargement des véhicules…" : <><strong className="text-secondary font-bold">{filtered.length}</strong> véhicule{filtered.length !== 1 ? "s" : ""} disponible{filtered.length !== 1 ? "s" : ""}</>}</p><div className="flex items-center gap-2"><label htmlFor="catalog-sort" className="text-xs font-medium text-muted-foreground">Trier par</label><select id="catalog-sort" className="rounded-md border bg-white px-3 py-1.5 text-xs font-medium text-secondary" value={sort} onChange={event => setSort(event.target.value)}><option value="default">Notre sélection</option><option value="asc">Prix croissant</option><option value="desc">Prix décroissant</option><option value="name">Nom du modèle</option></select></div></div>
          {filterCount > 0 && <div className="mb-5 flex items-center justify-between rounded-md bg-[#edf3ee] px-3 py-2 text-xs"><span>{filterCount} filtre{filterCount > 1 ? "s" : ""} actif{filterCount > 1 ? "s" : ""}</span><button onClick={reset} className="flex items-center gap-1.5 text-brand-green">Tout effacer <X size={13} /></button></div>}
          {loading ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2, 3, 4, 5].map(i => <CarCardSkeleton key={i} />)}</div> : error ? <div className="empty-state" role="alert"><h2>Le catalogue n’a pas pu être chargé.</h2><p>Vérifiez votre connexion, puis réessayez.</p><button className="action-secondary" onClick={() => window.location.reload()}>Réessayer</button></div> : filtered.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{filtered.map(car => <CarCard key={car.id} car={car} />)}</div> : <div className="empty-state"><Search className="mx-auto text-muted-foreground" size={30} strokeWidth={1.3} /><h2>Aucun véhicule trouvé</h2><p>{emptyMessage} Essayez une recherche plus large.</p><button className="action-secondary" onClick={reset}>Effacer les filtres</button></div>}
        </section>
      </div>
    </>
  );
}
