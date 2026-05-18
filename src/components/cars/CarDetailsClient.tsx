"use client";

import { getCar } from "@/lib/api";
import { notFound } from "next/navigation";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Check, Fuel, MapPin, Settings2, Star, Calendar, Gauge, Receipt, CarFront, CircleDot, X, ChevronLeft, ChevronRight, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { OrderForm } from "@/components/cars/OrderForm";
import { useState, useEffect, useCallback } from "react";
import { CarVariant, CarImage } from "@/types";
import { motion, AnimatePresence } from "framer-motion";

interface CarDetailsClientProps {
    carId: number;
}

/** Formats the condition string nicely for users */
function formatCondition(condition: string) {
    if (!condition) return "";
    const c = condition.toLowerCase().replace(/_/g, ' ');
    
    if (c.includes('new') && c.includes('3')) return 'Nouvelle -3 ans';
    if (c.includes('used') && c.includes('3')) return 'Occasion -3 ans';
    if (c === 'new' || c === 'neuf' || c === 'nouvelle') return 'Nouvelle';
    if (c === 'used' || c === 'occasion') return 'Occasion';
    
    return condition
        .split('_')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
}

function getConditionColor(condition: string) {
    const formatted = formatCondition(condition).toLowerCase();
    if (formatted.includes('nouvelle -3 ans')) return "bg-emerald-100 text-emerald-800 border-emerald-200";
    if (formatted.includes('nouvelle')) return "bg-green-100 text-green-800 border-green-200";
    if (formatted.includes('occasion -3 ans')) return "bg-amber-100 text-amber-800 border-amber-200";
    if (formatted.includes('occasion')) return "bg-orange-100 text-orange-800 border-orange-200";
    return "bg-gray-100 text-gray-800 border-gray-200";
}

function getColorHex(colorName: string) {
    const colorMap: Record<string, string> = {
        'black': '#000000', 'noir': '#000000',
        'white': '#FFFFFF', 'blanc': '#FFFFFF',
        'silver': '#E8E8E8', 'argent': '#E8E8E8',
        'gray': '#808080', 'gris': '#808080',
        'red': '#FF0000', 'rouge': '#FF0000',
        'blue': '#0000FF', 'bleu': '#0000FF',
        'green': '#008000', 'vert': '#008000',
        'nardo': '#a3a9a6', 'nardo grey': '#a3a9a6',
        'chalk': '#dfdcd4', 'craie': '#dfdcd4',
        'yellow': '#FFD700', 'jaune': '#FFD700',
        'brown': '#8B4513', 'marron': '#8B4513'
    };
    return colorMap[colorName.toLowerCase()] || undefined;
}

/* ─── Fullscreen Image Lightbox ────────────────────────────────────── */
interface ImageLightboxProps {
    images: CarImage[];
    initialIndex: number;
    alt: string;
    onClose: () => void;
}

function ImageLightbox({ images, initialIndex, alt, onClose }: ImageLightboxProps) {
    const [currentIndex, setCurrentIndex] = useState(initialIndex);
    const [zoomed, setZoomed] = useState(false);
    const [dragStartX, setDragStartX] = useState<number | null>(null);

    const goNext = useCallback(() => {
        setZoomed(false);
        setCurrentIndex((prev) => (prev + 1) % images.length);
    }, [images.length]);

    const goPrev = useCallback(() => {
        setZoomed(false);
        setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    }, [images.length]);

    // Keyboard navigation
    useEffect(() => {
        const handleKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
            if (e.key === "ArrowRight") goNext();
            if (e.key === "ArrowLeft") goPrev();
        };
        window.addEventListener("keydown", handleKey);
        return () => window.removeEventListener("keydown", handleKey);
    }, [onClose, goNext, goPrev]);

    // Lock body scroll
    useEffect(() => {
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = ""; };
    }, []);

    const handleTouchStart = (e: React.TouchEvent) => {
        setDragStartX(e.touches[0].clientX);
    };
    const handleTouchEnd = (e: React.TouchEvent) => {
        if (dragStartX === null) return;
        const diff = e.changedTouches[0].clientX - dragStartX;
        if (Math.abs(diff) > 60) {
            if (diff < 0) goNext();
            else goPrev();
        }
        setDragStartX(null);
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[100] flex flex-col"
            onClick={onClose}
        >
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/90 backdrop-blur-md" />

            {/* Top bar */}
            <div className="relative z-10 flex items-center justify-between px-4 sm:px-6 py-4">
                <span className="text-white/70 text-sm font-medium">
                    {currentIndex + 1} / {images.length}
                </span>
                <div className="flex items-center gap-2">
                    <button
                        onClick={(e) => { e.stopPropagation(); setZoomed(!zoomed); }}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                        aria-label={zoomed ? "Zoom arrière" : "Zoom avant"}
                    >
                        {zoomed ? <ZoomOut className="h-5 w-5" /> : <ZoomIn className="h-5 w-5" />}
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); onClose(); }}
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
                        aria-label="Fermer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>
            </div>

            {/* Main image area */}
            <div
                className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-16 min-h-0"
                onClick={(e) => e.stopPropagation()}
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
            >
                {/* Left arrow */}
                {images.length > 1 && (
                    <button
                        onClick={(e) => { e.stopPropagation(); goPrev(); }}
                        className="absolute left-2 sm:left-6 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-all hover:scale-110 backdrop-blur-sm"
                        aria-label="Image précédente"
                    >
                        <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>
                )}

                {/* Image */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentIndex}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className={`relative w-full h-full max-h-[70vh] sm:max-h-[75vh] ${
                            zoomed ? "cursor-zoom-out" : "cursor-zoom-in"
                        }`}
                        onClick={() => setZoomed(!zoomed)}
                    >
                        <Image
                            src={images[currentIndex].image}
                            alt={`${alt} - Image ${currentIndex + 1}`}
                            fill
                            className={`transition-transform duration-300 ${
                                zoomed ? "object-contain scale-150" : "object-contain"
                            }`}
                            priority
                            sizes="100vw"
                        />
                    </motion.div>
                </AnimatePresence>

                {/* Right arrow */}
                {images.length > 1 && (
                    <button
                        onClick={(e) => { e.stopPropagation(); goNext(); }}
                        className="absolute right-2 sm:right-6 top-1/2 -translate-y-1/2 z-20 p-2 sm:p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-all hover:scale-110 backdrop-blur-sm"
                        aria-label="Image suivante"
                    >
                        <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
                    </button>
                )}
            </div>

            {/* Thumbnail strip */}
            {images.length > 1 && (
                <div className="relative z-10 flex items-center justify-center gap-2 px-4 py-4 overflow-x-auto">
                    {images.map((img, idx) => (
                        <button
                            key={img.id}
                            onClick={(e) => { e.stopPropagation(); setZoomed(false); setCurrentIndex(idx); }}
                            className={`relative shrink-0 w-16 h-12 sm:w-20 sm:h-14 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                                idx === currentIndex
                                    ? "border-white ring-2 ring-white/30 opacity-100 scale-105"
                                    : "border-transparent opacity-50 hover:opacity-80"
                            }`}
                        >
                            <Image src={img.image} alt={`Miniature ${idx + 1}`} fill className="object-cover" sizes="80px" />
                        </button>
                    ))}
                </div>
            )}
        </motion.div>
    );
}

/* ─── Main Component ──────────────────────────────────────────────── */
export function CarDetailsClient({ carId }: CarDetailsClientProps) {
    const [car, setCar] = useState<Awaited<ReturnType<typeof getCar>> | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);
    const [selectedVariant, setSelectedVariant] = useState<CarVariant | null>(null);
    const [lightboxOpen, setLightboxOpen] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    useEffect(() => {
        getCar(carId).then((data) => {
            setCar(data || null);
            if (data && data.variants && data.variants.length > 0) {
                const cheapest = [...data.variants].sort((a, b) => a.price - b.price)[0];
                setSelectedVariant(cheapest);
            }
            setLoading(false);
        });
    }, [carId]);

    if (loading) {
        return (
            <div className="container px-4 mx-auto py-12 flex items-center justify-center min-h-[60vh]">
                <p className="text-muted-foreground">Chargement...</p>
            </div>
        );
    }

    if (!car) {
        notFound();
    }

    const images: CarImage[] = car.images.length > 0 ? car.images : [{ id: 0, car_model_id: car.id, image: "/placeholder-car.jpg", order: 1 }];
    const isAvailable = car.isAvailable?.toLowerCase() === "disponible";

    return (
        <div className="min-h-screen bg-white">
            {/* Fullscreen Image Lightbox */}
            <AnimatePresence>
                {lightboxOpen && (
                    <ImageLightbox
                        images={images}
                        initialIndex={selectedImage}
                        alt={car.model}
                        onClose={() => setLightboxOpen(false)}
                    />
                )}
            </AnimatePresence>
            <div className="container px-4 mx-auto py-8">
                {/* Header */}
                <div className="mb-8 text-center">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <Badge variant="outline" className="text-secondary border-gray-300 px-4 py-1.5 text-sm font-semibold uppercase tracking-wider">
                            {car.brand.name}
                        </Badge>
                        {isAvailable ? (
                            <Badge className="bg-green-500 text-white hover:bg-green-600 font-semibold px-3 py-1">Disponible sur commande</Badge>
                        ) : (
                            <Badge variant="destructive" className="px-3 py-1">Indisponible</Badge>
                        )}
                    </div>
                    <h1 className="text-4xl lg:text-6xl font-bold text-secondary mb-4 leading-tight">{car.model}</h1>
                    <div className="flex items-center justify-center gap-2 text-muted-foreground">
                        <MapPin className="h-5 w-5" />
                        <span className="text-lg">{car.location}</span>
                    </div>
                </div>

                <Separator className="bg-gray-200 mb-8" />

                {/* Two Column Grid: Images & Specs */}
                <div className="grid lg:grid-cols-[1fr_450px] gap-8 lg:gap-12 mb-12">
                    {/* Left Column: Images & Features */}
                    <div className="space-y-8">
                        {/* Images Gallery */}
                        <div className="space-y-4">
                            <div
                                className="relative aspect-[16/10] overflow-hidden rounded-xl border border-gray-100 bg-gray-50 shadow-md cursor-pointer group"
                                onClick={() => setLightboxOpen(true)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setLightboxOpen(true); }}
                                aria-label="Cliquez pour voir en plein écran"
                            >
                                <Image
                                    src={images[selectedImage].image}
                                    alt={car.model}
                                    fill
                                    className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                                    priority
                                />
                                {/* Fullscreen hint overlay */}
                                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300 flex items-center justify-center">
                                    <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 transform scale-90 group-hover:scale-100">
                                        <div className="bg-black/60 backdrop-blur-sm text-white rounded-full p-3 shadow-lg">
                                            <Maximize2 className="h-6 w-6" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="grid grid-cols-5 gap-3">
                                {images.map((img, idx) => (
                                    <button
                                        key={img.id}
                                        onClick={() => setSelectedImage(idx)}
                                        className={`relative aspect-[16/10] overflow-hidden rounded-lg border-2 transition-all duration-200 ${selectedImage === idx
                                            ? "border-secondary ring-2 ring-secondary/20 shadow-sm"
                                            : "border-transparent border-gray-200 hover:border-gray-400"
                                            }`}
                                    >
                                        <Image src={img.image} alt={`${car.model} vue ${idx + 1}`} fill className="object-cover" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Desktop Features Section */}
                        {car.features.length > 0 && (
                            <div className="hidden lg:block pt-8 border-t border-gray-200 mt-8">
                                <h3 className="text-xl font-bold text-secondary mb-6 flex items-center gap-2">
                                    <Star className="h-5 w-5 text-primary" />
                                    Équipements et Options
                                </h3>
                                <div className="grid grid-cols-2 gap-4">
                                    {car.features.map((feature) => (
                                        <div key={feature.id} className="flex items-start gap-3 p-4 rounded-xl bg-gray-50 border border-gray-100 transition-colors hover:bg-gray-100">
                                            <Check className="h-5 w-5 text-secondary shrink-0 mt-0.5" />
                                            <div>
                                                <p className="font-semibold text-secondary text-sm">{feature.name}</p>
                                                <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Right Column: Static Configuration */}
                    <div className="space-y-8">
                        {/* Static Specs */}
                        <div>
                            <h3 className="text-lg font-bold text-secondary mb-4 flex items-center gap-2">
                                <Settings2 className="h-5 w-5" />
                                Spécifications du Modèle
                            </h3>
                            
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center gap-3 transition-colors hover:bg-gray-100">
                                    <div className="bg-white p-2 text-secondary rounded-lg shadow-sm border border-gray-100">
                                        <Settings2 className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wide">Transmission</p>
                                        <p className="font-bold text-secondary">{car.transmission}</p>
                                    </div>
                                </div>
                                <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 flex items-center gap-3 transition-colors hover:bg-gray-100">
                                    <div className="bg-white p-2 text-secondary rounded-lg shadow-sm border border-gray-100">
                                        <Fuel className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-muted-foreground uppercase font-bold tracking-wide">Carburant</p>
                                        <p className="font-bold text-secondary">{car.fuelType}</p>
                                    </div>
                                </div>
                            </div>
                            
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-100 w-full transition-colors hover:bg-gray-100">
                                <p className="text-xs text-muted-foreground uppercase font-bold tracking-wide mb-1">Motorisation</p>
                                <p className="font-bold text-secondary text-lg">{car.engine}</p>
                            </div>

                            {/* Available Colors - Model Level */}
                            {car.colors && car.colors.length > 0 && (
                                <div className="mt-8 border-t border-gray-200 pt-6">
                                    <p className="text-sm text-secondary font-bold uppercase tracking-wide mb-4">Couleurs catalogue du modèle</p>
                                    <div className="flex flex-wrap gap-2">
                                        {car.colors.map((color) => {
                                            const hex = getColorHex(color);
                                            return (
                                                <div key={color} className="flex items-center gap-2 px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                                                    {hex ? (
                                                        <div 
                                                            className="h-4 w-4 rounded-full border border-gray-300 shadow-inner" 
                                                            style={{ backgroundColor: hex }} 
                                                            title={color}
                                                        />
                                                    ) : (
                                                        <CircleDot className="h-4 w-4 text-muted-foreground" />
                                                    )}
                                                    <span className="text-sm font-semibold text-secondary">{color}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            <Button 
                                className="w-full mt-8 bg-secondary hover:bg-secondary/90 text-white text-lg py-6 shadow-md"
                                onClick={() => document.getElementById('order-section')?.scrollIntoView({ behavior: 'smooth' })}
                            >
                                Passer Commande
                            </Button>
                        </div>
                    </div>
                </div>

                {/* FULL WIDTH: Variants List (Actual Vehicles Available) */}
                {car.variants.length > 0 && (
                    <div className="scroll-mt-24 mb-16" id="vehicles-section">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-2">
                            <h3 className="text-3xl font-bold text-secondary flex items-center gap-3">
                                <CarFront className="h-8 w-8 text-primary" />
                                Véhicules Disponibles
                            </h3>
                            <Badge variant="secondary" className="bg-gray-100 text-gray-600 hover:bg-gray-200 border-none w-fit text-base px-4 py-1.5">
                                {car.variants.length} en stock
                            </Badge>
                        </div>
                        <p className="text-lg text-muted-foreground mb-6">
                            Sélectionnez l'un des véhicules de notre inventaire pour remplir le formulaire de commande.
                        </p>

                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                            {car.variants.map((variant) => {
                                const isSelected = selectedVariant?.id === variant.id;
                                const conditionFmt = formatCondition(variant.condition);
                                const condColorInfo = getConditionColor(variant.condition);

                                return (
                                    <button
                                        key={variant.id}
                                        onClick={() => setSelectedVariant(variant)}
                                        className={`w-full text-left rounded-xl transition-all duration-200 relative group overflow-hidden ${
                                            isSelected
                                                ? "border-2 border-secondary bg-white shadow-md ring-4 ring-secondary/5"
                                                : "border-2 border-gray-100 bg-gray-50 hover:border-gray-300 hover:bg-white hover:shadow-sm"
                                        }`}
                                    >
                                        <div className={`absolute left-0 top-0 bottom-0 w-2 transition-colors ${isSelected ? "bg-secondary" : "bg-transparent group-hover:bg-gray-300"}`} />

                                        <div className="p-6 pl-8">
                                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                                <div>
                                                    <div className="flex items-center gap-3 flex-wrap mb-2">
                                                        <h4 className="font-bold text-secondary text-2xl leading-none">{variant.color}</h4>
                                                        <Badge className={`text-xs font-bold uppercase tracking-wider px-2.5 py-1 border ${condColorInfo}`}>
                                                            {conditionFmt}
                                                        </Badge>
                                                    </div>
                                                    <div className="flex items-center gap-4 text-base font-medium text-muted-foreground mt-2">
                                                        <span className="flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {variant.year}</span>
                                                        <span className="w-1.5 h-1.5 rounded-full bg-gray-300" />
                                                        <span className="flex items-center gap-1.5"><Gauge className="h-4 w-4" /> {variant.mileage.toLocaleString()} km</span>
                                                    </div>
                                                </div>
                                                
                                                <div className="text-left sm:text-right w-full sm:w-auto border-t sm:border-none pt-4 sm:pt-0 border-gray-200">
                                                    <div className="font-black text-secondary text-3xl whitespace-nowrap">
                                                        {(variant.price + variant.taxe_price).toLocaleString()} <span className="text-xl font-semibold text-muted-foreground">DZD</span>
                                                    </div>
                                                    <div className="flex flex-wrap sm:justify-end mt-2 md:mt-1.5 gap-x-4 gap-y-1">
                                                        <div className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                                            <CarFront className="h-4 w-4 text-secondary/50" /> Prix arrivé : <strong className="text-secondary">{variant.price.toLocaleString()} DZD</strong>
                                                        </div>
                                                        <div className="text-sm font-medium text-muted-foreground flex items-center gap-1.5">
                                                            <Receipt className="h-4 w-4 text-secondary/50" /> Frais douane : <strong className="text-secondary">{variant.taxe_price.toLocaleString()} DZD</strong>
                                                        </div>
                                                    </div>
                                                    
                                                    {isSelected && (
                                                        <div className="text-sm font-bold text-primary mt-2 flex items-center sm:justify-end gap-1.5 bg-primary/10 w-fit sm:ml-auto px-2 py-0.5 rounded text-secondary">
                                                            <Check className="h-4 w-4" /> Sélectionné
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>

            {/* Mobile Features Section */}
            {car.features.length > 0 && (
                <div className="lg:hidden bg-gray-50 border-y border-gray-200 py-12 mt-8">
                    <div className="container px-4 mx-auto">
                        <div className="mb-8 pl-2">
                            <h2 className="text-2xl font-bold text-secondary flex items-center gap-2 mb-2">
                                <Star className="h-5 w-5 text-primary" />
                                Équipements
                            </h2>
                            <p className="text-muted-foreground text-sm">Ce véhicule est équipé de fonctionnalités premium.</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            {car.features.map((feature) => (
                                <div key={feature.id} className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm">
                                    <div className="flex items-start gap-3">
                                        <div className="p-1.5 rounded-md bg-gray-100 border border-gray-200 shrink-0">
                                            <Check className="h-4 w-4 text-secondary" />
                                        </div>
                                        <div>
                                            <p className="font-bold text-secondary text-sm mb-1">{feature.name}</p>
                                            <p className="text-xs text-muted-foreground leading-relaxed">{feature.description}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Order Form Section */}
            <div id="order-section" className="py-20 bg-gray-50 relative border-t border-gray-200">
                <div className="container px-4 mx-auto max-w-2xl">
                    <div className="text-center mb-10">
                        <h2 className="text-4xl font-bold text-secondary mb-4">Prêt à Passer Commande ?</h2>
                        <p className="text-gray-600 text-lg max-w-lg mx-auto">
                            Remplissez le formulaire ci-dessous et notre équipe commerciale vous contactera rapidement pour finaliser votre dossier.
                        </p>
                    </div>
                    
                    <div className="shadow-[0_8px_30px_rgb(0,0,0,0.08)] rounded-2xl overflow-hidden border border-gray-100 bg-white">
                        <OrderForm
                            carModel={car.model}
                            variants={car.variants}
                            colors={car.colors}
                            selectedVariant={selectedVariant}
                            onVariantChange={setSelectedVariant}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
