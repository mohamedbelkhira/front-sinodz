"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import * as Dialog from "@radix-ui/react-dialog";
import { useState } from "react";
import { Menu, X, ArrowUpRight, Phone, Ship } from "lucide-react";
import { Logo } from "@/components/layout/Logo";

const links = [{ label: "Accueil", href: "/" }, { label: "Nos véhicules", href: "/cars" }, { label: "Suivre ma commande", href: "/track" }, { label: "Contact", href: "/contact" }];

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const active = (href: string) => href === "/" ? pathname === href : pathname.startsWith(href);
  return (
    <>
      <div className="bg-secondary text-white/90">
        <div className="page-container flex min-h-9 items-center justify-between gap-3 py-2 text-xs font-medium tracking-wide">
          <span className="flex items-center gap-2"><Ship size={14} aria-hidden="true" /> De la Chine à l’Algérie, à vos côtés.</span>
          <a href="tel:+213552114854" className="flex items-center gap-2 hover:text-white transition-colors"><Phone size={13} aria-hidden="true" /><span>+213 552 11 48 54</span></a>
        </div>
      </div>
      <header className="sticky top-0 z-40 border-b border-white/60 bg-white/80 shadow-[0_4px_24px_-4px_rgba(23,44,37,0.04)] backdrop-blur-xl">
        <nav aria-label="Navigation principale" className="page-container flex h-[84px] items-center justify-between gap-6">
          <Link href="/" aria-label="SinoDz — Accueil"><Logo /></Link>
          <div className="hidden items-center gap-7 md:flex">
            {links.map(link => <Link key={link.href} href={link.href} className="nav-link" aria-current={active(link.href) ? "page" : undefined}>{link.label}</Link>)}
          </div>
          <Link href="/contact" className="action-dark hidden min-h-10 px-5 text-sm md:inline-flex">Nous contacter <ArrowUpRight size={15} /></Link>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger asChild><button className="flex size-11 items-center justify-center rounded-md border md:hidden" aria-label="Ouvrir le menu"><Menu size={21} /></button></Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-secondary/40 backdrop-blur-sm" />
              <Dialog.Content className="fixed inset-y-0 right-0 z-50 w-[min(90vw,360px)] bg-background p-6 shadow-2xl" aria-describedby={undefined}>
                <Dialog.Title className="sr-only">Menu de navigation</Dialog.Title>
                <div className="flex items-center justify-between"><Logo /><Dialog.Close asChild><button aria-label="Fermer le menu" className="flex size-11 items-center justify-center rounded-md border"><X size={20} /></button></Dialog.Close></div>
                <div className="mt-10 flex flex-col gap-2">
                  {links.map(link => <Link key={link.href} href={link.href} aria-current={active(link.href) ? "page" : undefined} onClick={() => setOpen(false)} className="nav-link py-4 text-base">{link.label}</Link>)}
                  <Link href="/cars/stock" onClick={() => setOpen(false)} className="py-3 text-sm text-muted-foreground">Véhicules en Algérie</Link>
                  <Link href="/cars/import" onClick={() => setOpen(false)} className="py-3 text-sm text-muted-foreground">Véhicules à importer</Link>
                  <Link href="/contact" onClick={() => setOpen(false)} className="action-primary mt-6">Nous contacter <ArrowUpRight size={16} /></Link>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </nav>
      </header>
    </>
  );
}
