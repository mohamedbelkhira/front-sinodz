"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight, ArrowUpRight, ClipboardCheck, LoaderCircle, MapPin, Search, ShieldCheck, Ship } from "lucide-react";
import { getCommand } from "@/lib/api";
import { Command } from "@/types";
import { CommandDetail } from "@/components/track/CommandDetail";

export default function TrackPage() {
  return (
    <Suspense
      fallback={
        <div className="page-container flex min-h-[60vh] items-center justify-center gap-3 text-sm" role="status">
          <LoaderCircle size={18} className="animate-spin text-brand-green" />
          <span>Chargement du suivi…</span>
        </div>
      }
    >
      <TrackingQuery />
    </Suspense>
  );
}

function TrackingQuery() {
  const params = useSearchParams();
  return <TrackingForm key={params.toString()} initialCommand={params.get("cmd") || ""} initialPhone={params.get("phone") || ""} />;
}

function TrackingForm({ initialCommand, initialPhone }: { initialCommand: string; initialPhone: string }) {
  const [number, setNumber] = useState(initialCommand);
  const [phone, setPhone] = useState(initialPhone);
  const [command, setCommand] = useState<Command | null>(null);
  const [loading, setLoading] = useState(Boolean(initialCommand && initialPhone));
  const [error, setError] = useState<string | null>(null);
  const request = useRef(0);
  const missing = "Aucune commande trouvée. Vérifiez le numéro de commande et le téléphone renseignés lors de votre demande.";

  useEffect(() => {
    if (!initialCommand || !initialPhone) return;
    const currentRequestId = ++request.current;
    getCommand(initialCommand, initialPhone)
      .then((result) => {
        if (currentRequestId !== request.current) return;
        setCommand(result);
        if (!result) setError(missing);
      })
      .catch(() => {
        if (currentRequestId === request.current) {
          setError("Le suivi est momentanément indisponible. Veuillez réessayer.");
        }
      })
      .finally(() => {
        if (currentRequestId === request.current) setLoading(false);
      });
  }, [initialCommand, initialPhone]);

  const search = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!number.trim() || !phone.trim() || loading) return;
    const currentRequestId = ++request.current;
    setLoading(true);
    setError(null);
    try {
      const result = await getCommand(number.trim(), phone.trim());
      if (currentRequestId !== request.current) return;
      setCommand(result);
      if (!result) setError(missing);
    } catch {
      if (currentRequestId === request.current) {
        setError("Le suivi est momentanément indisponible. Veuillez réessayer.");
      }
    } finally {
      if (currentRequestId === request.current) setLoading(false);
    }
  };

  if (command) {
    return (
      <CommandDetail
        command={command}
        onBack={() => {
          setCommand(null);
          setError(null);
        }}
      />
    );
  }

  return (
    <section className="relative overflow-hidden py-12 md:py-20">
      {/* Ambient background glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-10 size-[600px] -translate-x-1/2 rounded-full bg-brand-green/6 blur-[140px]"
      />

      <div className="page-container relative z-10">
        <div className="grid overflow-hidden rounded-3xl border border-[#dfe5df] bg-white shadow-[0_24px_64px_-16px_rgba(23,44,37,0.15)] lg:grid-cols-2">
          {/* Left Hero Panel */}
          <div className="relative overflow-hidden bg-secondary p-8 text-white sm:p-12 lg:p-14">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-10 -right-10 size-60 rounded-full bg-brand-green/20 blur-2xl"
            />

            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-bold tracking-wider text-[#a2d4b0]">
              <span className="size-2 rounded-full bg-[#a2d4b0] animate-pulse" />
              ESPACE CLIENT SÉCURISÉ
            </div>

            <h1 className="page-title mt-6 text-white">
              Votre véhicule.<br />
              <span className="text-[#a2d4b0]">Son parcours.</span>
            </h1>

            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/70">
              De la validation de votre dossier au débarquement au port algérien, suivez la progression de votre importation étape par étape.
            </p>

            <div className="mt-10 space-y-5">
              {[
                { icon: ClipboardCheck, text: "Validation du dossier et acompte" },
                { icon: Ship, text: "Chargement en conteneur et navigation maritime" },
                { icon: MapPin, text: "Arrivée au port et remise des documents" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-3.5 text-sm font-medium text-white/90">
                  <span className="glass-badge flex size-8 items-center justify-center rounded-full border-white/10 bg-white/5 text-[#a2d4b0] shadow-none">
                    <Icon size={16} strokeWidth={1.75} />
                  </span>
                  <span>{text}</span>
                </div>
              ))}
            </div>

            <div className="mt-12 border-t border-white/15 pt-6 text-xs text-white/60">
              Une question sur votre dossier ?{" "}
              <Link href="/contact" className="ml-1 inline-flex items-center gap-1 font-semibold text-white hover:text-[#a2d4b0] transition-colors">
                Contactez notre équipe <ArrowUpRight size={13} />
              </Link>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-14">
            <span className="mb-6 flex size-12 items-center justify-center rounded-2xl border border-brand-green/20 bg-brand-green/5 text-brand-green">
              <Search size={22} strokeWidth={1.75} />
            </span>

            <h2 className="text-2xl font-bold tracking-tight text-secondary">
              Où en est ma commande ?
            </h2>
            <p className="body-copy mt-2 text-sm">
              Saisissez votre référence de commande et votre numéro de téléphone pour afficher vos informations.
            </p>

            <form onSubmit={search} className="mt-8 space-y-5">
              <div>
                <label htmlFor="tracking-command" className="form-label">
                  Numéro de commande
                </label>
                <input
                  id="tracking-command"
                  className="form-control"
                  autoCapitalize="characters"
                  spellCheck={false}
                  value={number}
                  onChange={(event) => setNumber(event.target.value)}
                  placeholder="Ex. CMD-20261026-001"
                  required
                />
              </div>

              <div>
                <label htmlFor="tracking-phone" className="form-label">
                  Numéro de téléphone
                </label>
                <input
                  id="tracking-phone"
                  type="tel"
                  autoComplete="tel"
                  className="form-control"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="05 / 06 / 07..."
                  required
                  aria-describedby="tracking-phone-help"
                />
                <p id="tracking-phone-help" className="mt-1.5 text-xs text-muted-foreground">
                  Le numéro renseigné lors du dépôt de votre commande.
                </p>
              </div>

              {error && (
                <div role="alert" className="error-message">
                  {error}
                </div>
              )}

              <button
                className="action-primary w-full shadow-md shadow-primary/20 text-sm font-semibold"
                disabled={loading}
                type="submit"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={17} className="animate-spin" />
                    Recherche en cours…
                  </>
                ) : (
                  <>
                    Consulter ma commande <ArrowRight size={16} />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground pt-1">
                <ShieldCheck size={15} className="text-brand-green" />
                <span>Accès réservé au titulaire de la commande.</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
