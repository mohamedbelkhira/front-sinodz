import Link from "next/link";
import { ArrowUpRight, Phone, Mail, MapPin } from "lucide-react";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-secondary text-white">
      <div className="page-container grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.1fr]">
        <div><Link href="/" aria-label="SinoDz — Accueil"><Logo inverse /></Link><p className="mt-5 max-w-[260px] text-sm leading-7 text-white/70">Votre prochain véhicule, de la sélection à l’arrivée en Algérie. Une commande suivie en toute confiance.</p><div className="mt-5 flex items-center gap-2 text-xs font-medium text-white/80"><span className="size-2 rounded-full bg-[#60b681]" /> Chine <span className="mx-2 h-px w-8 bg-white/25" /> Algérie</div></div>
        <div><h2 className="mb-5 text-xs font-bold tracking-wider text-white">EXPLORER</h2><div className="flex flex-col gap-3 text-sm text-white/75"><Link className="hover:text-white transition-colors" href="/cars">Tous les véhicules</Link><Link className="hover:text-white transition-colors" href="/cars/import">À importer</Link><Link className="hover:text-white transition-colors" href="/cars/stock">En stock en Algérie</Link><Link className="hover:text-white transition-colors" href="/track">Suivre ma commande</Link></div></div>
        <div><h2 className="mb-5 text-xs font-bold tracking-wider text-white">À VOTRE ÉCOUTE</h2><div className="flex flex-col gap-3 text-sm text-white/75"><a className="flex items-center gap-2 hover:text-white transition-colors" href="tel:+213552114854"><Phone size={14} /> +213 552 11 48 54</a><a className="flex items-center gap-2 break-all hover:text-white transition-colors" href="mailto:Contact@axisconnect.com"><Mail size={14} className="shrink-0" /> Contact@axisconnect.com</a><span className="flex items-center gap-2"><MapPin size={14} /> Alger, Algérie</span></div></div>
        <div><h2 className="mb-5 text-xs font-bold tracking-wider text-white">COMMANDEZ VOTRE VÉHICULE</h2><p className="text-sm leading-6 text-white/75">Choix du modèle, tarif ou formalités d’importation : notre équipe est à votre disposition.</p><Link href="/contact" className="text-link mt-5 text-sm font-semibold text-white hover:text-white/80">Contacter l’équipe <ArrowUpRight size={16} /></Link></div>
      </div>
      <div className="border-t border-white/10"><div className="page-container flex flex-wrap justify-between gap-3 py-5 text-xs text-white/60"><span>© {new Date().getFullYear()} SinoDz Import / Export. Tous droits réservés.</span><span>Votre commande automobile en toute sérénité.</span></div></div>
    </footer>
  );
}
