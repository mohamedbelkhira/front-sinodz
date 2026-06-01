"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { MapPin, Search, Loader2, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCommand } from "@/lib/api";
import { Command } from "@/types";
import { CommandDetail } from "@/components/track/CommandDetail";

export default function TrackPage() {
    const searchParams = useSearchParams();
    const [commandNumber, setCommandNumber] = useState("");
    const [phoneNumber, setPhoneNumber] = useState("");
    const [command, setCommand] = useState<Command | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Auto-load from URL params (e.g. /track?cmd=CMD-123&phone=0555...)
    useEffect(() => {
        const cmd = searchParams.get("cmd");
        const phone = searchParams.get("phone");
        if (cmd && phone) {
            setCommandNumber(cmd);
            setPhoneNumber(phone);
            // Auto-trigger search
            (async () => {
                setLoading(true);
                try {
                    const result = await getCommand(cmd, phone);
                    if (result) {
                        setCommand(result);
                    } else {
                        setError("Aucune commande trouvée avec ces informations. Veuillez vérifier votre numéro de commande et téléphone.");
                    }
                } catch {
                    setError("Une erreur est survenue lors de la recherche. Veuillez réessayer plus tard.");
                } finally {
                    setLoading(false);
                }
            })();
        }
    }, [searchParams]);

    const handleSearch = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!commandNumber.trim() || !phoneNumber.trim()) return;

        setLoading(true);
        setError(null);
        setCommand(null);

        try {
            const result = await getCommand(commandNumber.trim(), phoneNumber.trim());
            if (result) {
                setCommand(result);
            } else {
                setError("Aucune commande trouvée avec ces informations. Veuillez vérifier votre numéro de commande et téléphone.");
            }
        } catch (err) {
            setError("Une erreur est survenue lors de la recherche. Veuillez réessayer plus tard.");
        } finally {
            setLoading(false);
        }
    };

    // If a command is found, render the detail component
    if (command) {
        return <CommandDetail command={command} onBack={() => {
            setCommand(null);
            setCommandNumber("");
            setPhoneNumber("");
        }} />;
    }

    return (
        <div className="min-h-[100dvh] bg-gray-50 flex flex-col items-center justify-center py-20 px-4 relative overflow-hidden font-sans">
            {/* Subtle background decoration matches site */}
            <div className="absolute top-0 inset-x-0 h-96 bg-gradient-to-b from-gray-100 to-transparent pointer-events-none" />

            {/* Decorative background circle */}
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-primary/5 rounded-full blur-[80px]" />
            <div className="absolute top-1/2 -left-32 w-80 h-80 bg-secondary/5 rounded-full blur-[80px]" />

            <div className="relative z-10 w-full max-w-xl flex flex-col items-center text-center">

                {/* Central Icon Container */}
                <div className="relative mb-8 w-24 h-24 flex items-center justify-center">
                    <div className="absolute inset-0 bg-primary/10 rounded-full animate-pulse" />
                    <div className="absolute inset-2 bg-white rounded-full shadow-lg flex items-center justify-center border border-gray-100 z-10">
                        <MapPin className="h-10 w-10 text-primary" />
                    </div>
                </div>

                {/* Title */}
                <h1 className="text-3xl md:text-5xl font-black text-secondary mb-4 tracking-tight">
                    Suivi de Commande
                </h1>

                {/* Description */}
                <p className="text-lg text-muted-foreground mb-10 leading-relaxed">
                    Saisissez votre numéro de commande et votre numéro de téléphone pour suivre en temps réel l'acheminement de votre véhicule.
                </p>

                {/* Search Form */}
                <form onSubmit={handleSearch} className="w-full flex flex-col gap-4 relative">
                    <div className="flex flex-col sm:flex-row gap-3 w-full">
                        <div className="relative w-full">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                                value={commandNumber}
                                onChange={(e) => setCommandNumber(e.target.value)}
                                placeholder="Numéro de commande (Ex: CMD-20260527-001)"
                                className="pl-12 h-14 text-lg bg-white border-gray-300 rounded-xl shadow-sm focus:ring-primary focus:border-primary w-full"
                                required
                            />
                        </div>
                        <div className="relative w-full">
                            <Phone className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <Input
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="Numéro de téléphone (Ex: 0555...)"
                                className="pl-12 h-14 text-lg bg-white border-gray-300 rounded-xl shadow-sm focus:ring-primary focus:border-primary w-full"
                                required
                            />
                        </div>
                    </div>
                    <Button
                        type="submit"
                        disabled={loading || !commandNumber.trim() || !phoneNumber.trim()}
                        className="h-14 px-8 bg-secondary hover:bg-secondary/90 text-white rounded-xl shadow-md font-bold text-lg transition-all active:scale-95 whitespace-nowrap"
                    >
                        {loading ? <Loader2 className="h-6 w-6 animate-spin" /> : "Rechercher"}
                    </Button>
                </form>

                {/* Error Message */}
                {error && (
                    <div className="mt-6 p-4 bg-red-50 text-red-600 rounded-xl border border-red-100 font-medium animate-fade-in w-full text-left flex items-start gap-3 shadow-sm">
                        <div className="bg-red-100 p-1.5 rounded-full shrink-0 mt-0.5">
                            <MapPin className="h-4 w-4" />
                        </div>
                        <p className="mt-0.5">{error}</p>
                    </div>
                )}
            </div>

            {/* Bottom border separator */}
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
        </div>
    );
}
